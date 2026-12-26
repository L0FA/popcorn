import { useSyncExternalStore } from "react";
import { almacenes, setAlCambiar } from "@/lib/almacen";
import { combinar } from "@/lib/combinar";
// Se importan para que sus almacenes existan aunque la página que los usa todavía no se haya cargado
import "@/hooks/useMiLista";
import "@/hooks/useMisPlataformas";
import "@/hooks/useSeguimiento";
import "@/hooks/useVistas";

// Estado de la sesión: { listo, email } (email null = sin sesión)
let estado = { listo: false, email: null };
const oyentes = new Set();
const fijar = (nuevo) => {
    estado = nuevo;
    oyentes.forEach((o) => o());
};
export const useCuenta = () => useSyncExternalStore((o) => (oyentes.add(o), () => oyentes.delete(o)), () => estado);

async function pedir(ruta, { metodo = "GET", cuerpo, keepalive } = {}) {
    const r = await fetch(`/api/cuenta${ruta}`, {
        method: metodo,
        headers: cuerpo ? { "Content-Type": "application/json" } : undefined,
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
        credentials: "same-origin",
        keepalive,
    });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(datos.error || "No pudimos conectar. Probá de nuevo."), { estado: r.status });
    return datos;
}

// ---------- Subidas ----------
// Cada cambio se manda un momento después (varios clics seguidos viajan como uno). Si falla, queda pendiente.
const pendientes = new Map();
let temporizador = null;

async function subirPendientes(keepalive = false) {
    clearTimeout(temporizador);
    for (const [clave, valor] of [...pendientes]) {
        try {
            await pedir(`/datos/${encodeURIComponent(clave)}`, { metodo: "PUT", cuerpo: { valor }, keepalive });
            if (pendientes.get(clave) === valor) pendientes.delete(clave);
        } catch (e) {
            if (e.estado === 401) return cerrarLocal(); // la sesión venció en el servidor
            if (e.estado === 400) pendientes.delete(clave); // el servidor no lo acepta: reintentar no sirve
        }
    }
}

function programar(clave, valor) {
    pendientes.set(clave, valor);
    clearTimeout(temporizador);
    temporizador = setTimeout(subirPendientes, 800);
}

window.addEventListener("online", () => pendientes.size && subirPendientes());
// Al cerrar o esconder la pestaña se manda lo que falte
window.addEventListener("pagehide", () => pendientes.size && subirPendientes(true));

// ---------- Sesión ----------
// Junta lo de este dispositivo con lo de la cuenta y deja todo igual en los dos lados
async function sincronizar(email) {
    const remoto = await pedir("/datos");
    for (const [clave, almacen] of almacenes) {
        const local = almacen.guardado() ? almacen.get() : undefined;
        const final = combinar(clave, local, remoto[clave]);
        if (final === undefined) continue;
        almacen.setRemoto(final);
        if (JSON.stringify(final) !== JSON.stringify(remoto[clave])) pendientes.set(clave, final);
    }
    // shortcut: solo la pestaña que inició sesión sube cambios; otras pestañas abiertas los ven pero no los mandan hasta recargar
    setAlCambiar(programar);
    fijar({ listo: true, email });
    if (pendientes.size) await subirPendientes();
}

function cerrarLocal() {
    setAlCambiar(null);
    pendientes.clear();
    fijar({ listo: true, email: null });
}

export async function iniciar() {
    try {
        const { email } = await pedir("/yo");
        await sincronizar(email);
    } catch {
        cerrarLocal();
    }
}

// modo: "ingreso" | "registro"
export async function entrar(modo, email, password) {
    const { email: confirmado } = await pedir(`/${modo}`, { metodo: "POST", cuerpo: { email, password } });
    await sincronizar(confirmado);
}

// Los datos quedan en este dispositivo; solo se deja de sincronizar
export async function salir() {
    await subirPendientes();
    await pedir("/salida", { metodo: "POST", cuerpo: {} }).catch(() => {});
    cerrarLocal();
}
