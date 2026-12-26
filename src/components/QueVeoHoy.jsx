import { useState } from "react";
import { useNavigate } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { Info, Play, Shuffle, Star } from "lucide-react";
import { filtroAcceso, imagen, nombreGenero, normalizar, tmdb, videos } from "@/lib/tmdb";
import { useMisPlataformas } from "@/hooks/useMisPlataformas";
import { useDatos } from "@/hooks/useDatos";
import { abrirTrailer } from "@/hooks/trailer";
import VideoFondo from "@/components/VideoFondo";
import TarjetaTitulo, { rutaDe } from "@/components/TarjetaTitulo";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, RESORTE } from "@/lib/utils";

// "¿Qué veo hoy?": elegís cómo estás y cuánto tiempo tenés; sale una película elegida (con su tráiler
// corriendo) y dos alternativas. "Otra opción" vuelve a sortear dentro de lo mismo.
const ANIMOS = [
    ["reir", "Reírme", "35"],
    ["intenso", "Algo intenso", "53|28"],
    ["llorar", "Llorar un poco", "18|10749"],
    ["cabeza", "Que me vuele la cabeza", "878|9648"],
    ["familia", "Ver en familia", "16|10751"],
    ["miedo", "Pasar miedo", "27"],
];
const TIEMPOS = [
    ["corto", "Menos de 1 h 40", "100"],
    ["normal", "Hasta 2 h", "120"],
    ["libre", "Lo que dure", ""],
];

// Pide una página al azar de buenas películas que cumplan (y estén en mis plataformas, si corresponde), y mezcla
async function sortear(generos, minutos, semilla, acceso) {
    const pedir = (pagina) =>
        tmdb("/discover/movie", {
            with_genres: generos,
            "with_runtime.lte": minutos,
            "with_runtime.gte": "70",
            "vote_average.gte": "6.6",
            "vote_count.gte": "400",
            sort_by: "popularity.desc",
            page: String(pagina),
            ...acceso,
        });
    // Con filtros angostos puede haber menos de 5 páginas: si la sorteada viene vacía, se usa la primera
    let d = await pedir(1 + (semilla % 5));
    if (d.results.length === 0 && d.total_pages > 0) d = await pedir(1);
    const lista = d.results.filter((r) => r.backdrop_path).map((r) => normalizar(r, "movie"));
    // Mezcla estable por semilla, así "Otra opción" siempre cambia
    const mezclada = lista.map((x, i) => ({ x, k: Math.sin(semilla * 97 + i * 13) })).sort((a, b) => a.k - b.k).map((o) => o.x);
    const [elegida, ...resto] = mezclada;
    if (!elegida) return null;
    const clips = await videos("movie", elegida.id).catch(() => []);
    return { elegida, clip: clips[0], alternativas: resto.slice(0, 2) };
}

export default function QueVeoHoy() {
    const [animo, setAnimo] = useState(ANIMOS[0]);
    const [tiempo, setTiempo] = useState(TIEMPOS[1]);
    const [semilla, setSemilla] = useState(() => Math.floor(Math.random() * 1000));
    const { ids, activo } = useMisPlataformas();
    const acceso = activo ? filtroAcceso("mias", ids) : {};
    const { datos, cargando } = useDatos(() => sortear(animo[2], tiempo[2], semilla, acceso), `${animo[0]}-${tiempo[0]}-${semilla}-${activo ? ids.join(".") : "todo"}`);

    return (
        <section aria-labelledby="que-veo" className="px-5 sm:px-10 lg:px-14">
            <div className="overflow-hidden rounded-3xl bg-card ring-1 ring-border">
                <div className="flex flex-col gap-5 p-6 sm:p-8">
                    <div>
                        <h2 id="que-veo" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">¿Qué veo hoy?</h2>
                        <p className="mt-1 text-muted-foreground">Decinos cómo estás y cuánto tiempo tenés. Del resto nos encargamos.</p>
                    </div>
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-2" role="group" aria-label="Cómo estás">
                            {ANIMOS.map((a) => (
                                <button
                                    key={a[0]}
                                    type="button"
                                    onClick={() => setAnimo(a)}
                                    aria-pressed={a[0] === animo[0]}
                                    className={cn(
                                        "relative h-10 rounded-full px-4 text-sm font-semibold ring-1 transition-colors",
                                        a[0] === animo[0] ? "text-sol-foreground ring-sol" : "bg-secondary text-foreground/85 ring-border hover:ring-foreground/40",
                                    )}
                                >
                                    {a[0] === animo[0] && <motion.span layoutId="animo-activo" className="absolute inset-0 rounded-full bg-sol" transition={RESORTE} />}
                                    <span className="relative">{a[1]}</span>
                                </button>
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Cuánto tiempo tenés">
                            <span className="mr-1 text-sm text-muted-foreground">Tengo</span>
                            {TIEMPOS.map((t) => (
                                <button
                                    key={t[0]}
                                    type="button"
                                    onClick={() => setTiempo(t)}
                                    aria-pressed={t[0] === tiempo[0]}
                                    className={cn(
                                        "relative h-9 rounded-full px-3.5 text-sm font-medium ring-1 transition-colors",
                                        t[0] === tiempo[0] ? "text-primary-foreground ring-primary" : "text-muted-foreground ring-border hover:text-foreground",
                                    )}
                                >
                                    {t[0] === tiempo[0] && <motion.span layoutId="tiempo-activo" className="absolute inset-0 rounded-full bg-primary" transition={RESORTE} />}
                                    <span className="relative">{t[1]}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid gap-5 border-t border-border p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto]">
                    {cargando ? (
                        <>
                            <Skeleton className="aspect-video w-full rounded-2xl lg:aspect-[21/9]" />
                            <div className="flex gap-4 lg:flex-col">
                                <Skeleton className="aspect-video w-[clamp(15rem,24vw,21rem)] rounded-lg" />
                                <Skeleton className="aspect-video w-[clamp(15rem,24vw,21rem)] rounded-lg" />
                            </div>
                        </>
                    ) : datos ? (
                        <>
                            <AnimatePresence mode="wait">
                                <Elegida key={datos.elegida.id} {...datos} onOtra={() => setSemilla((s) => s + 1)} />
                            </AnimatePresence>
                            {datos.alternativas.length > 0 && (
                                <div className="flex flex-col gap-3">
                                    <p className="text-sm font-medium text-muted-foreground">O también</p>
                                    <div className="fila-scroll flex gap-4 overflow-x-auto lg:flex-col">
                                        {datos.alternativas.map((a) => (
                                            <TarjetaTitulo key={a.id} item={a} variante="paisaje" />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="py-10 text-center text-muted-foreground lg:col-span-2">No encontramos nada con esa combinación. Probá con otro ánimo o con más tiempo.</p>
                    )}
                </div>
            </div>
        </section>
    );
}

function Elegida({ elegida, clip, onOtra }) {
    const navegar = useNavigate();
    const generos = elegida.generos.map(nombreGenero).filter(Boolean).slice(0, 3);
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.35 }}
            className="relative isolate flex aspect-video items-end overflow-hidden rounded-2xl bg-background lg:aspect-[21/9]"
        >
            <img src={imagen(elegida.fondo, "w1280")} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
            {clip && <VideoFondo key={clip.key} videoKey={clip.key} inicio={10} demora={3200} className="-z-10" />}
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/40 to-transparent" />
            <div className="flex w-full flex-col gap-3 p-5 sm:p-7">
                <p className="text-sm font-medium text-sol">La elegida para hoy</p>
                <p className="font-display text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">{elegida.titulo}</p>
                <p className="flex flex-wrap items-center gap-x-3 text-sm text-foreground/85">
                    {elegida.puntaje && (
                        <span className="flex items-center gap-1 font-semibold text-sol">
                            <Star className="size-4 fill-current" aria-hidden="true" /> {elegida.puntaje}
                        </span>
                    )}
                    {elegida.anio && <span>{elegida.anio}</span>}
                    {generos.length > 0 && <span>{generos.join(", ")}</span>}
                </p>
                <div className="mt-1 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => abrirTrailer({ key: clip?.key, titulo: elegida.titulo, tipo: "movie", id: elegida.id })}
                        className="flex h-11 items-center gap-2 rounded-full bg-sol px-5 font-semibold text-sol-foreground transition-transform hover:scale-[1.03] active:scale-95"
                    >
                        <Play className="size-4 fill-current" aria-hidden="true" /> Ver tráiler
                    </button>
                    <button
                        type="button"
                        onClick={() => navegar(rutaDe(elegida))}
                        className="flex h-11 items-center gap-2 rounded-full bg-foreground/10 px-5 font-semibold ring-1 ring-foreground/20 backdrop-blur-md transition-colors hover:bg-foreground/20"
                    >
                        <Info className="size-4" aria-hidden="true" /> Ficha y dónde verla
                    </button>
                    <button
                        type="button"
                        onClick={onOtra}
                        className="flex h-11 items-center gap-2 rounded-full px-4 font-semibold text-foreground/85 ring-1 ring-foreground/20 transition-colors hover:text-foreground hover:ring-foreground/50"
                    >
                        <Shuffle className="size-4" aria-hidden="true" /> Otra opción
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
