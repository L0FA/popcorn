import { useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "motion/react";
import { imagen, persona } from "@/lib/tmdb";
import { diaYMes } from "@/lib/episodios";
import { useDatos } from "@/hooks/useDatos";
import TarjetaTitulo from "@/components/TarjetaTitulo";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, RESORTE } from "@/lib/utils";

const ORDENES = [
    ["conocidas", "Más conocidas"],
    ["nuevas", "Más nuevas"],
    ["viejas", "Más viejas"],
];
const TIPOS = [
    ["todo", "Todo"],
    ["movie", "Películas"],
    ["tv", "Series"],
];
const ORDENAR = {
    // Popularidad pesada por votos: así no ganan los programas de TV con una sola aparición
    conocidas: (a, b) => b.votos * 0.1 + b.popularidad - (a.votos * 0.1 + a.popularidad),
    nuevas: (a, b) => (b.fecha || "9999").localeCompare(a.fecha || "9999"),
    viejas: (a, b) => (a.fecha || "9999").localeCompare(b.fecha || "9999"),
};

const fechaCompleta = (f) => `${diaYMes(f)} de ${f.slice(0, 4)}`;

function edad(desde, hasta) {
    const [a, b] = [new Date(`${desde}T12:00:00`), hasta ? new Date(`${hasta}T12:00:00`) : new Date()];
    return b.getFullYear() - a.getFullYear() - (b < new Date(b.getFullYear(), a.getMonth(), a.getDate()) ? 1 : 0);
}

export default function Persona() {
    const { id } = useParams();
    const { datos: p, error } = useDatos(() => persona(id), `persona-${id}`);
    const [orden, setOrden] = useState("conocidas");
    const [tipo, setTipo] = useState("todo");
    const [bioCompleta, setBioCompleta] = useState(false);

    if (error)
        return (
            <div className="flex min-h-[70svh] flex-col items-center justify-center gap-4 px-5 pt-20 text-center">
                <p className="font-display text-2xl font-bold">No pudimos cargar esta persona. Revisá tu conexión y probá de nuevo.</p>
                <Link to="/" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Volver al inicio</Link>
            </div>
        );
    if (!p)
        return (
            <div className="flex gap-8 px-5 pt-28 sm:px-10 lg:px-14">
                <Skeleton className="aspect-[2/3] w-40 shrink-0 rounded-2xl sm:w-56" />
                <div className="flex flex-1 flex-col gap-3">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-32 w-full max-w-2xl" />
                </div>
            </div>
        );

    const creditos = p.creditos.filter((c) => tipo === "todo" || c.tipo === tipo).sort(ORDENAR[orden]);
    const datos = [
        p.oficio,
        p.nacimiento && `Nació el ${fechaCompleta(p.nacimiento)}${p.muerte ? "" : ` (${edad(p.nacimiento)} años)`}`,
        p.lugar && `en ${p.lugar}`,
        p.muerte && p.nacimiento && `Murió el ${fechaCompleta(p.muerte)}, a los ${edad(p.nacimiento, p.muerte)} años`,
    ].filter(Boolean);
    const bioLarga = p.bio.length > 600;

    return (
        <div className="px-5 pt-24 sm:px-10 md:pt-28 lg:px-14">
            <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-10">
                {p.foto ? (
                    <motion.img
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={RESORTE}
                        src={imagen(p.foto, "h632")}
                        alt={`Foto de ${p.nombre}`}
                        className="aspect-[2/3] w-40 shrink-0 rounded-2xl object-cover shadow-xl ring-1 ring-border sm:w-56"
                    />
                ) : (
                    <span className="flex aspect-[2/3] w-40 shrink-0 items-center justify-center rounded-2xl bg-card font-display text-5xl font-bold text-muted-foreground ring-1 ring-border sm:w-56">
                        {p.nombre.split(" ").map((x) => x[0]).slice(0, 2).join("")}
                    </span>
                )}
                <div className="max-w-3xl">
                    <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{p.nombre}</h1>
                    {datos.length > 0 && <p className="mt-3 text-muted-foreground">{datos.join(" · ")}</p>}
                    {p.bio ? (
                        <>
                            <p className={cn("mt-5 leading-relaxed whitespace-pre-line text-foreground/85", bioLarga && !bioCompleta && "line-clamp-6")}>{p.bio}</p>
                            {bioLarga && (
                                <button type="button" onClick={() => setBioCompleta(!bioCompleta)} className="mt-2 text-sm font-medium text-primary hover:underline">
                                    {bioCompleta ? "Leer menos" : "Leer más"}
                                </button>
                            )}
                        </>
                    ) : (
                        <p className="mt-5 text-muted-foreground">Todavía no hay biografía para {p.nombre}.</p>
                    )}
                </div>
            </header>

            <section aria-labelledby="filmografia" className="mt-14">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <h2 id="filmografia" className="font-display text-2xl font-bold">
                        Filmografía <span className="font-normal text-muted-foreground">{creditos.length}</span>
                    </h2>
                    <div className="flex flex-wrap gap-3">
                        <Segmentos opciones={TIPOS} valor={tipo} onCambiar={setTipo} id="tipo-persona" etiqueta="Tipo" />
                        <Segmentos opciones={ORDENES} valor={orden} onCambiar={setOrden} id="orden-persona" etiqueta="Orden" />
                    </div>
                </div>
                {creditos.length === 0 ? (
                    <p className="py-10 text-center text-muted-foreground">No hay {tipo === "tv" ? "series" : "películas"} para mostrar.</p>
                ) : (
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
                        {creditos.map((c) => (
                            <li key={`${c.tipo}-${c.id}`}>
                                <TarjetaTitulo item={c} className="w-full" />
                                <p className="mt-2 line-clamp-1 text-sm font-medium">{c.titulo}</p>
                                <p className="line-clamp-1 text-xs text-muted-foreground">{[c.anio, c.papeles.join(", ")].filter(Boolean).join(" · ")}</p>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}

function Segmentos({ opciones, valor, onCambiar, id, etiqueta }) {
    return (
        <div className="flex gap-1 rounded-full bg-secondary p-1 ring-1 ring-border" role="group" aria-label={etiqueta}>
            {opciones.map(([v, t]) => (
                <button
                    key={v}
                    type="button"
                    onClick={() => onCambiar(v)}
                    aria-pressed={v === valor}
                    className={cn("relative h-8 rounded-full px-3.5 text-sm font-medium transition-colors", v === valor ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                    {v === valor && <motion.span layoutId={id} className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border" transition={RESORTE} />}
                    <span className="relative">{t}</span>
                </button>
            ))}
        </div>
    );
}
