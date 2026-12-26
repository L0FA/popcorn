// ============================================
// ArgenPelis — servidor: sirve la página, hace de intermediario con TMDB (la clave no llega al navegador)
// y guarda las cuentas con sus datos sincronizados.
// ============================================
import process from "node:process";
import { fileURLToPath } from "node:url";
import express from "express";
import { crearTablas, db, hayBase } from "./db.js";
import { anotarFallo, bloqueado, crearSesion, DIAS_SESION, emailValido, hashDeRelleno, hashear, limpiarFallos, passwordValida, revocarSesion, usuarioDeSesion, verificar } from "./cuentas.js";
import { FORMAS } from "../src/lib/respaldo.js";

const PUERTO = process.env.PORT || 3001;
const CLAVE_TMDB = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY;
const COOKIE = "argenpelis_sesion";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Hostinger está detrás de un proxy: req.ip es la IP real
app.use(express.json({ limit: "2mb" }));

// ---------- TMDB ----------
// Solo rutas de lectura que usa la app. Las respuestas quedan 10 minutos en memoria.
const RUTAS_TMDB = /^\/(movie|tv|person|collection|trending|discover|search|watch)(\/[\w-]+)*$/;
const cache = new Map();
const VIDA_CACHE = 10 * 60e3;

app.get(/^\/api\/tmdb(\/.*)$/, async (req, res) => {
    const ruta = req.params[0];
    if (!RUTAS_TMDB.test(ruta)) return res.status(404).json({ error: "Ruta no permitida" });
    if (!CLAVE_TMDB) return res.status(503).json({ error: "Falta TMDB_API_KEY en el servidor" });
    const query = new URLSearchParams(Object.entries(req.query).filter(([k, v]) => k !== "api_key" && typeof v === "string"));
    const clave = `${ruta}?${query}`;
    const guardado = cache.get(clave);
    if (guardado && Date.now() - guardado.cuando < VIDA_CACHE) return res.set("Cache-Control", "public, max-age=600").type("json").send(guardado.cuerpo);
    try {
        query.set("api_key", CLAVE_TMDB);
        const r = await fetch(`https://api.themoviedb.org/3${ruta}?${query}`);
        const cuerpo = await r.text();
        if (!r.ok) return res.status(r.status === 404 ? 404 : 502).json({ error: `TMDB ${r.status}` });
        if (cache.size > 3000) cache.delete(cache.keys().next().value); // tope de memoria: sale el más viejo
        cache.set(clave, { cuerpo, cuando: Date.now() });
        res.set("Cache-Control", "public, max-age=600").type("json").send(cuerpo);
    } catch {
        res.status(502).json({ error: "No se pudo contactar a TMDB" });
    }
});

// ---------- Cuentas ----------
const leerCookie = (req) => Object.fromEntries((req.headers.cookie ?? "").split(";").map((c) => c.trim().split("=").map(decodeURIComponent)))[COOKIE];
// secure: con HTTPS detrás del proxy de Hostinger (trust proxy); en localhost va por http
const ponerCookie = (res, token) =>
    res.cookie(COOKIE, token, { httpOnly: true, secure: res.req.secure, sameSite: "lax", maxAge: DIAS_SESION * 864e5, path: "/" });

const api = express.Router();
api.use((req, res, next) => {
    if (!hayBase) return res.status(503).json({ error: "Las cuentas no están disponibles en este momento." });
    // Contra CSRF: además de SameSite=Lax, todo lo que cambia datos tiene que venir como JSON (un formulario de otro sitio no puede)
    if (req.method !== "GET" && !req.is("application/json")) return res.status(415).json({ error: "Se espera JSON" });
    next();
});
const conUsuario = async (req, res, next) => {
    try {
        req.usuario = await usuarioDeSesion(leerCookie(req));
        if (!req.usuario) return res.status(401).json({ error: "Tenés que iniciar sesión." });
        next();
    } catch (e) {
        next(e);
    }
};

api.post("/registro", async (req, res, next) => {
    try {
        const { email, password } = req.body ?? {};
        if (!emailValido(email)) return res.status(400).json({ error: "Revisá el email." });
        if (!passwordValida(password)) return res.status(400).json({ error: "La contraseña tiene que tener al menos 8 caracteres." });
        const freno = `registro:${req.ip}`;
        if (bloqueado(freno)) return res.status(429).json({ error: "Creaste varias cuentas seguidas. Probá de nuevo en unos minutos." });
        anotarFallo(freno);
        const correo = email.trim().toLowerCase();
        const [r] = await db.execute("INSERT IGNORE INTO usuarios (email, hash, creado) VALUES (?, ?, ?)", [correo, await hashear(password), Date.now()]);
        if (!r.affectedRows) return res.status(409).json({ error: "Ya hay una cuenta con ese email. Probá iniciar sesión." });
        ponerCookie(res, await crearSesion(r.insertId));
        res.status(201).json({ email: correo });
    } catch (e) {
        next(e);
    }
});

api.post("/ingreso", async (req, res, next) => {
    try {
        const { email, password } = req.body ?? {};
        if (!emailValido(email) || typeof password !== "string") return res.status(400).json({ error: "Completá email y contraseña." });
        const correo = email.trim().toLowerCase();
        const freno = `${req.ip}|${correo}`;
        if (bloqueado(freno)) return res.status(429).json({ error: "Demasiados intentos. Probá de nuevo en 10 minutos." });
        const [rows] = await db.execute("SELECT id, hash FROM usuarios WHERE email = ?", [correo]);
        const ok = await verificar(password.slice(0, 200), rows[0]?.hash ?? (await hashDeRelleno()));
        if (!rows.length || !ok) {
            anotarFallo(freno);
            return res.status(401).json({ error: "El email o la contraseña no coinciden." });
        }
        limpiarFallos(freno);
        ponerCookie(res, await crearSesion(rows[0].id));
        res.json({ email: correo });
    } catch (e) {
        next(e);
    }
});

api.post("/salida", async (req, res, next) => {
    try {
        await revocarSesion(leerCookie(req));
        res.clearCookie(COOKIE, { path: "/" }).json({ ok: true });
    } catch (e) {
        next(e);
    }
});

api.get("/yo", conUsuario, (req, res) => res.json({ email: req.usuario.email }));

// Borrar la cuenta: pide la contraseña otra vez. Sesiones y datos se van por ON DELETE CASCADE.
api.delete("/yo", conUsuario, async (req, res, next) => {
    try {
        const freno = `${req.ip}|${req.usuario.email}`;
        if (bloqueado(freno)) return res.status(429).json({ error: "Demasiados intentos. Probá de nuevo en 10 minutos." });
        const [rows] = await db.execute("SELECT hash FROM usuarios WHERE id = ?", [req.usuario.id]);
        if (!(await verificar(String(req.body?.password ?? "").slice(0, 200), rows[0].hash))) {
            anotarFallo(freno);
            return res.status(401).json({ error: "La contraseña no coincide." });
        }
        await db.execute("DELETE FROM usuarios WHERE id = ?", [req.usuario.id]);
        res.clearCookie(COOKIE, { path: "/" }).json({ ok: true });
    } catch (e) {
        next(e);
    }
});

// Datos sincronizados: un valor por clave (Mi lista, vistas, plataformas, seguimiento, tema)
api.get("/datos", conUsuario, async (req, res, next) => {
    try {
        const [rows] = await db.execute("SELECT clave, valor FROM datos WHERE usuario_id = ?", [req.usuario.id]);
        res.json(Object.fromEntries(rows.map((r) => [r.clave, JSON.parse(r.valor)])));
    } catch (e) {
        next(e);
    }
});

api.put("/datos/:clave", conUsuario, async (req, res, next) => {
    try {
        const { clave } = req.params;
        const valor = req.body?.valor;
        if (!FORMAS[clave]) return res.status(404).json({ error: "Dato desconocido" });
        if (!FORMAS[clave](valor)) return res.status(400).json({ error: "El dato no tiene la forma esperada" });
        await db.execute(
            "INSERT INTO datos (usuario_id, clave, valor, actualizado) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE valor = VALUES(valor), actualizado = VALUES(actualizado)",
            [req.usuario.id, clave, JSON.stringify(valor), Date.now()],
        );
        res.json({ ok: true });
    } catch (e) {
        next(e);
    }
});

app.use("/api/cuenta", api);
app.use("/api", (req, res) => res.status(404).json({ error: "No existe" }));

// ---------- Página ----------
const dist = fileURLToPath(new URL("../dist", import.meta.url));
app.use(express.static(dist, { index: false, maxAge: "1y", immutable: true, setHeaders: (res, ruta) => ruta.endsWith(".html") && res.set("Cache-Control", "no-cache") }));
app.get(/.*/, (req, res) => res.set("Cache-Control", "no-cache").sendFile("index.html", { root: dist }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Algo falló en el servidor. Probá de nuevo." });
});

crearTablas()
    .catch((e) => console.error("No se pudieron crear las tablas:", e.message))
    .finally(() => app.listen(PUERTO, () => console.log(`ArgenPelis en http://localhost:${PUERTO}${hayBase ? "" : " (sin base: cuentas desactivadas)"}`)));
