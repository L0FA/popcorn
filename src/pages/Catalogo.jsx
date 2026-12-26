import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { GENEROS, normalizar, tmdb } from "@/lib/tmdb";
import TarjetaTitulo from "@/components/TarjetaTitulo";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const ORDENES = [
    ["popularity.desc", "Más vistas"],
    ["vote_average.desc", "Mejor puntuadas"],
    ["primary_release_date.desc", "Más nuevas"],
];

// Catálogo de películas o series: género y orden quedan en la URL (se pueden compartir y volver atrás)
export default function Catalogo({ tipo }) {
    const [params, setParams] = useSearchParams();
    const genero = params.get("genero") ?? "";
    const orden = params.get("orden") ?? ORDENES[0][0];
    const [paginas, setPaginas] = useState({ clave: "", items: [], pagina: 0, total: 1, cargando: false });
    const clave = `${tipo}|${genero}|${orden}`;

    // El estado se actualiza solo cuando llega la respuesta; "cargando" lo prende el botón de "Ver más"
    const cargar = (pagina) => {
        const ordenReal = tipo === "tv" ? orden.replace("primary_release_date", "first_air_date") : orden;
        tmdb(`/discover/${tipo}`, { sort_by: ordenReal, with_genres: genero, page: String(pagina), "vote_count.gte": orden.startsWith("vote") ? "300" : "20" })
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
        cargar(1);
    }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps

    const cambiar = (k, v) => {
        const nuevos = new URLSearchParams(params);
        if (v) nuevos.set(k, v);
        else nuevos.delete(k);
        setParams(nuevos, { replace: true });
    };

    const items = paginas.clave === clave ? paginas.items : [];
    const titulo = tipo === "tv" ? "Series" : "Películas";

    return (
        <div className="px-5 pt-32 sm:px-10 md:pt-28 lg:px-14">
            <header className="mb-8 flex flex-col gap-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{titulo}</h1>
                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                        Ordenar por
                        <select
                            value={orden}
                            onChange={(e) => cambiar("orden", e.target.value)}
                            className="h-10 rounded-full bg-secondary px-4 text-sm font-medium text-foreground ring-1 ring-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        >
                            {ORDENES.map(([v, t]) => (
                                <option key={v} value={v}>{t}</option>
                            ))}
                        </select>
                    </label>
                </div>
                <div className="fila-scroll -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Géneros">
                    {[["", "Todos"], ...GENEROS[tipo]].map(([id, nombre]) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => cambiar("genero", String(id))}
                            aria-pressed={String(id) === genero}
                            className={cn(
                                "h-9 shrink-0 rounded-full px-4 text-sm font-medium ring-1 transition-colors",
                                String(id) === genero ? "bg-foreground text-background ring-foreground" : "bg-secondary text-muted-foreground ring-border hover:text-foreground",
                            )}
                        >
                            {nombre}
                        </button>
                    ))}
                </div>
            </header>

            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
                {items.map((item) => (
                    <li key={`${item.tipo}-${item.id}`}>
                        <TarjetaTitulo item={item} className="w-full" />
                    </li>
                ))}
                {items.length === 0 &&
                    Array.from({ length: 18 }, (_, i) => (
                        <li key={i}>
                            <Skeleton className="aspect-[2/3] w-full rounded-lg" />
                        </li>
                    ))}
            </ul>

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
