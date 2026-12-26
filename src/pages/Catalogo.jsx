import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { filtroAcceso, GENEROS, normalizar, tmdb } from "@/lib/tmdb";
import { useMisPlataformas } from "@/hooks/useMisPlataformas";
import TarjetaTitulo from "@/components/TarjetaTitulo";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "motion/react";
import { cn, RESORTE } from "@/lib/utils";
import { CLAVES_AVANZADAS, DECADAS, DURACIONES, filtrosAvanzados, IDIOMAS_ORIGINALES, PUNTAJES } from "@/lib/filtros";

const CUALQUIERA = "cualquiera";

const ORDENES = [
    ["popularity.desc", "Más vistas"],
    ["vote_average.desc", "Mejor puntuadas"],
    ["primary_release_date.desc", "Más nuevas"],
];

const ACCESOS = [
    ["todo", "Todo"],
    ["mias", "En mis plataformas"],
    ["gratis", "Gratis"],
];

// Catálogo de películas o series: género y orden quedan en la URL (se pueden compartir y volver atrás)
export default function Catalogo({ tipo }) {
    const [params, setParams] = useSearchParams();
    const genero = params.get("genero") ?? "";
    const orden = params.get("orden") ?? ORDENES[0][0];
    const { ids, activo } = useMisPlataformas();
    // Sin elección en la URL, se respeta "solo lo que puedo ver" de Mis plataformas
    const ver = params.get("ver") ?? (activo ? "mias" : "todo");
    const [paginas, setPaginas] = useState({ clave: "", items: [], pagina: 0, total: 1, cargando: false });
    const avanzados = Object.fromEntries(CLAVES_AVANZADAS.map((k) => [k, params.get(k) ?? ""]));
    const hayAvanzados = Object.values(avanzados).some(Boolean);
    const clave = `${tipo}|${genero}|${orden}|${ver}|${ver === "mias" ? ids.join(".") : ""}|${Object.values(avanzados).join("|")}`;
    const faltanPlataformas = ver === "mias" && ids.length === 0;

    // El estado se actualiza solo cuando llega la respuesta; "cargando" lo prende el botón de "Ver más"
    const cargar = (pagina) => {
        const ordenReal = tipo === "tv" ? orden.replace("primary_release_date", "first_air_date") : orden;
        tmdb(`/discover/${tipo}`, { sort_by: ordenReal, with_genres: genero, page: String(pagina), "vote_count.gte": orden.startsWith("vote") ? "300" : avanzados.puntaje ? "100" : "20", ...filtroAcceso(ver, ids), ...filtrosAvanzados(avanzados, tipo) })
            .then((d) =>
                setPaginas((p) => ({
                    clave,
                    // TMDB a veces repite un título entre páginas: se agrega solo lo que no estaba
                    items: [...(p.clave === clave ? p.items : []), ...d.results.filter((r) => r.poster_path).map((r) => normalizar(r, tipo))].filter(
                        (x, i, todos) => todos.findIndex((y) => y.id === x.id) === i,
                    ),
                    pagina,
                    total: d.total_pages,
                    cargando: false,
                })),
            )
            .catch(() => setPaginas((p) => ({ ...p, cargando: false })));
    };

    useEffect(() => {
        if (!faltanPlataformas) cargar(1);
    }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps

    const cambiar = (k, v) => {
        const nuevos = new URLSearchParams(params);
        if (v) nuevos.set(k, v);
        else nuevos.delete(k);
        setParams(nuevos, { replace: true });
    };

    const items = paginas.clave === clave ? paginas.items : [];
    const sinResultados = paginas.clave === clave && items.length === 0;
    const titulo = tipo === "tv" ? "Series" : "Películas";

    return (
        <div className="px-5 pt-24 sm:px-10 md:pt-28 lg:px-14">
            <header className="mb-8 flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{titulo}</h1>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span id="ordenar">Ordenar por</span>
                        <Select value={orden} onValueChange={(v) => cambiar("orden", v)}>
                            <SelectTrigger aria-labelledby="ordenar" className="h-10 min-w-40 rounded-full bg-secondary px-4 font-medium text-foreground">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent position="popper" align="end">
                                {ORDENES.map(([v, t]) => (
                                    <SelectItem key={v} value={v}>{t}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="flex w-fit gap-1 rounded-full bg-secondary p-1 ring-1 ring-border" role="group" aria-label="Dónde verlas">
                    {ACCESOS.map(([v, t]) => (
                        <button
                            key={v}
                            type="button"
                            onClick={() => cambiar("ver", v)}
                            aria-pressed={v === ver}
                            className={cn("relative h-8 rounded-full px-3.5 text-sm font-medium transition-colors", v === ver ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                        >
                            {v === ver && <motion.span layoutId="acceso-activo" className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border" transition={RESORTE} />}
                            <span className="relative">{t}</span>
                        </button>
                    ))}
                </div>
                <div className="fila-scroll -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Géneros">
                    {[["", "Todos"], ...GENEROS[tipo]].map(([id, nombre]) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => cambiar("genero", String(id))}
                            aria-pressed={String(id) === genero}
                            className={cn(
                                "relative h-9 shrink-0 rounded-full px-4 text-sm font-medium ring-1 transition-colors",
                                String(id) === genero ? "text-primary-foreground ring-primary" : "bg-secondary text-muted-foreground ring-border hover:text-foreground",
                            )}
                        >
                            {String(id) === genero && (
                                <motion.span layoutId="genero-activo" className="absolute inset-0 rounded-full bg-primary" transition={RESORTE} />
                            )}
                            <span className="relative">{nombre}</span>
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Más filtros">
                    {[
                        ["decada", "Año", DECADAS],
                        ["puntaje", "Puntaje", PUNTAJES],
                        ["duracion", "Duración", DURACIONES[tipo]],
                        ["idioma", "Idioma original", IDIOMAS_ORIGINALES],
                    ].map(([k, etiqueta, opciones]) => (
                        <Select key={k} value={avanzados[k] || CUALQUIERA} onValueChange={(v) => cambiar(k, v === CUALQUIERA ? "" : v)}>
                            <SelectTrigger
                                aria-label={etiqueta}
                                className={cn("h-9 rounded-full px-4 text-sm font-medium", avanzados[k] ? "bg-primary/10 text-foreground ring-1 ring-primary" : "bg-secondary text-muted-foreground")}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent position="popper">
                                <SelectItem value={CUALQUIERA}>{etiqueta}: cualquiera</SelectItem>
                                {opciones.map(([v, t]) => (
                                    <SelectItem key={v} value={v}>{t}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    ))}
                    {hayAvanzados && (
                        <button
                            type="button"
                            onClick={() => {
                                const nuevos = new URLSearchParams(params);
                                CLAVES_AVANZADAS.forEach((k) => nuevos.delete(k));
                                setParams(nuevos, { replace: true });
                            }}
                            className="h-9 rounded-full px-3 text-sm font-medium text-primary hover:underline"
                        >
                            Limpiar filtros
                        </button>
                    )}
                </div>
            </header>

            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
                {items.map((item) => (
                    <li key={`${item.tipo}-${item.id}`}>
                        <TarjetaTitulo item={item} className="w-full" />
                    </li>
                ))}
                {items.length === 0 &&
                    !sinResultados &&
                    !faltanPlataformas &&
                    Array.from({ length: 18 }, (_, i) => (
                        <li key={i}>
                            <Skeleton className="aspect-[2/3] w-full rounded-lg" />
                        </li>
                    ))}
            </ul>

            {faltanPlataformas && (
                <p className="py-16 text-center text-muted-foreground">
                    Todavía no elegiste plataformas.{" "}
                    <Link to="/plataformas" className="font-medium text-primary hover:underline">
                        Elegir mis plataformas
                    </Link>
                </p>
            )}
            {sinResultados && !faltanPlataformas && <p className="py-16 text-center text-muted-foreground">No hay {titulo.toLowerCase()} con estos filtros. Probá con otro género, con “Todo” o limpiando los filtros.</p>}

            {items.length > 0 && paginas.pagina < Math.min(paginas.total, 20) && (
                <div className="mt-10 flex justify-center">
                    <button
                        type="button"
                        onClick={() => {
                            setPaginas((p) => ({ ...p, cargando: true }));
                            cargar(paginas.pagina + 1);
                        }}
                        disabled={paginas.cargando}
                        className="h-12 rounded-full bg-secondary px-8 font-semibold ring-1 ring-border transition-colors hover:ring-primary/60 disabled:opacity-60"
                    >
                        {paginas.cargando ? "Cargando…" : `Ver más ${titulo.toLowerCase()}`}
                    </button>
                </div>
            )}
        </div>
    );
}
