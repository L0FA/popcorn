import { useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "motion/react";
import { Check, Eye, ExternalLink, Play, Plus, Star, Tv, Volume2, VolumeX } from "lucide-react";
import { ficha, filas, imagen, tmdb } from "@/lib/tmdb";
import { useDatos } from "@/hooks/useDatos";
import { useMiLista } from "@/hooks/useMiLista";
import { useMisPlataformas } from "@/hooks/useMisPlataformas";
import { useVistas } from "@/hooks/useVistas";
import { abrirTrailer } from "@/hooks/trailer";
import VideoFondo from "@/components/VideoFondo";
import Fila from "@/components/Fila";
import Episodios from "@/components/Episodios";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const TIPOS = { pelicula: "movie", serie: "tv" };
const IDIOMAS = new Intl.DisplayNames(["es"], { type: "language" });
const mayuscula = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

const duracionTexto = (min) => (min ? (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ""}` : `${min} min`) : null);

export default function Ficha() {
    const { tipoRuta, id } = useParams();
    const tipo = TIPOS[tipoRuta];
    const { datos: t, error } = useDatos(
        () => Promise.all([ficha(tipo, id), tmdb(`/${tipo}/${id}/images`, { include_image_language: "es,en,null", language: "" }).catch(() => ({ logos: [] }))]).then(([f, img]) => ({
            ...f,
            logo: img.logos?.find((l) => l.iso_639_1 === "es") ?? img.logos?.[0],
        })),
        `${tipo}-${id}`,
    );

    if (!tipo) return <SinResultado texto="Esa sección no existe." />;
    if (error) return <SinResultado texto="No pudimos cargar este título. Revisá tu conexión y probá de nuevo." />;
    if (!t) return <FichaCargando />;

    return (
        <article key={`${tipo}-${id}`}>
            <Cabecera t={t} />
            <div className="relative z-10 mx-auto grid max-w-[90rem] grid-cols-[minmax(0,1fr)] gap-10 px-5 sm:px-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-14">
                <div className="flex flex-col gap-10">
                    <section aria-labelledby="sinopsis">
                        <h2 id="sinopsis" className="mb-3 font-display text-2xl font-bold">Sinopsis</h2>
                        <p className="max-w-[68ch] text-lg leading-relaxed text-foreground/85">{t.sinopsis || "Todavía no hay sinopsis en español para este título."}</p>
                        {(t.direccion.length > 0 || t.creadores.length > 0) && (
                            <p className="mt-4 text-sm text-muted-foreground">
                                {t.tipo === "tv" ? "Creada por " : "Dirigida por "}
                                {(t.tipo === "tv" ? t.creadores : t.direccion).map((p, i) => (
                                    <span key={p.id}>
                                        {i > 0 && ", "}
                                        <Link to={`/persona/${p.id}`} className="text-foreground underline-offset-4 hover:text-primary hover:underline">{p.nombre}</Link>
                                    </span>
                                ))}
                            </p>
                        )}
                    </section>
                    <DondeVer proveedores={t.proveedores} titulo={t.titulo} />
                    {t.videos.length > 0 && <Videos videos={t.videos} titulo={t.titulo} />}
                </div>
                <DatosLaterales t={t} />
            </div>

            {t.reparto.length > 0 && <Reparto reparto={t.reparto} />}
            {t.temporadasLista.length > 0 && <Episodios serie={t} />}
            {t.coleccion && (
                <div className="mt-14">
                    <Fila titulo={t.coleccion.nombre} bajada="Toda la saga, en el orden en que se estrenó" cargar={() => filas.saga(t.coleccion.id)} clave={`saga-${t.coleccion.id}`} />
                </div>
            )}
            {t.parecidos.length > 0 && (
                <div className="mt-14">
                    <Fila titulo="Si te gustó, mirá" cargar={() => Promise.resolve(t.parecidos)} clave={`parecidos-${t.tipo}-${t.id}`} />
                </div>
            )}
        </article>
    );
}

function Cabecera({ t }) {
    const { esta, alternar } = useMiLista();
    const video = useRef(null);
    const [sonido, setSonido] = useState(false);
    const [enMovimiento, setEnMovimiento] = useState(false);
    const clip = t.videos[0];
    const enLista = esta(t);
    const { de, alternar: alternarVista, puntuar } = useVistas();
    const vista = t.tipo === "movie" ? de(t) : null;
    const datos = [t.anio, duracionTexto(t.duracion), t.temporadas && `${t.temporadas} ${t.temporadas === 1 ? "temporada" : "temporadas"}`, t.clasificacion].filter(Boolean);

    return (
        <header className="relative flex min-h-[78svh] items-end overflow-hidden pt-28 pb-12">
            {t.fondo && <img src={imagen(t.fondo, "original")} alt="" className="absolute inset-0 size-full object-cover" />}
            {clip && <VideoFondo key={clip.key} ref={video} videoKey={clip.key} inicio={clip.type === "Trailer" ? 10 : 2} demora={3600} onListo={() => setEnMovimiento(true)} />}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/10" />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-background to-transparent" />

            <div className="relative z-10 mx-auto flex w-full max-w-[90rem] items-end gap-8 px-5 sm:px-10 lg:px-14">
                {t.poster && (
                    <motion.img
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        src={imagen(t.poster, "w500")}
                        alt={`Póster de ${t.titulo}`}
                        className="hidden aspect-[2/3] w-56 shrink-0 rounded-xl object-cover shadow-2xl shadow-black/60 ring-1 ring-foreground/10 md:block lg:w-64"
                    />
                )}
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="flex max-w-3xl flex-col gap-4">
                    <p className="flex items-center gap-2 text-sm font-medium text-primary">
                        {t.tipo === "tv" ? <Tv className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
                        {t.tipo === "tv" ? "Serie" : "Película"}
                    </p>
                    {t.logo ? (
                        <h1>
                            <img src={imagen(t.logo.file_path, "w500")} alt={t.titulo} className="max-h-36 w-auto max-w-[min(30rem,85vw)] object-contain object-left drop-shadow-[0_4px_24px_rgb(0_0_0/0.6)]" />
                        </h1>
                    ) : (
                        <h1 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-balance sm:text-6xl">{t.titulo}</h1>
                    )}
                    {t.lema && <p className="font-display text-lg text-foreground/75 italic">“{t.lema}”</p>}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-foreground/85">
                        {t.puntaje && (
                            <span className="flex items-center gap-1 font-semibold text-sol">
                                <Star className="size-4 fill-current" aria-hidden="true" /> {t.puntaje}
                                <span className="font-normal text-muted-foreground">/ 10</span>
                            </span>
                        )}
                        {datos.map((d) => (
                            <span key={d}>{d}</span>
                        ))}
                    </div>
                    {t.generos.length > 0 && (
                        <ul className="flex flex-wrap gap-2">
                            {t.generos.map((g) => (
                                <li key={g.id} className="rounded-full bg-foreground/10 px-3 py-1 text-xs font-medium ring-1 ring-foreground/15 backdrop-blur">
                                    {g.name}
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => abrirTrailer({ key: clip?.key, titulo: t.titulo, tipo: t.tipo, id: t.id })}
                            className="flex h-12 items-center gap-2 rounded-full bg-sol px-6 font-semibold text-sol-foreground shadow-lg shadow-sol/20 transition-transform hover:scale-[1.03] active:scale-95"
                        >
                            <Play className="size-5 fill-current" aria-hidden="true" /> Ver tráiler
                        </button>
                        <button
                            type="button"
                            onClick={() => alternar(t)}
                            aria-pressed={enLista}
                            className={cn(
                                "flex h-12 items-center gap-2 rounded-full px-5 font-semibold ring-1 backdrop-blur-md transition-colors",
                                enLista ? "bg-primary text-primary-foreground ring-primary" : "bg-foreground/10 ring-foreground/20 hover:bg-foreground/20",
                            )}
                        >
                            {enLista ? <Check className="size-5" aria-hidden="true" /> : <Plus className="size-5" aria-hidden="true" />}
                            {enLista ? "En Mi lista" : "Mi lista"}
                        </button>
                        {t.tipo === "movie" && (
                            <button
                                type="button"
                                onClick={() => alternarVista(t)}
                                aria-pressed={Boolean(vista)}
                                className={cn(
                                    "flex h-12 items-center gap-2 rounded-full px-5 font-semibold ring-1 backdrop-blur-md transition-colors",
                                    vista ? "bg-primary text-primary-foreground ring-primary" : "bg-foreground/10 ring-foreground/20 hover:bg-foreground/20",
                                )}
                            >
                                {vista ? <Check className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
                                {vista ? "La viste" : "Ya la vi"}
                            </button>
                        )}
                        {enMovimiento && (
                            <button
                                type="button"
                                onClick={() => {
                                    video.current?.alternarSonido(!sonido);
                                    setSonido(!sonido);
                                }}
                                aria-label={sonido ? "Silenciar el avance" : "Escuchar el avance"}
                                className="flex size-12 items-center justify-center rounded-full bg-foreground/10 ring-1 ring-foreground/20 backdrop-blur-md transition-colors hover:bg-foreground/20"
                            >
                                {sonido ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
                            </button>
                        )}
                    </div>
                    {vista && <Estrellas valor={vista.mio} onElegir={(n) => puntuar(t, n)} />}
                </motion.div>
            </div>
        </header>
    );
}

// Dónde verla: lo que informa JustWatch (vía TMDB) para Argentina, separado por forma de acceso
function DondeVer({ proveedores, titulo }) {
    const { ids } = useMisPlataformas();
    const mia = (p) => ids.includes(p.provider_id);
    const enLasMias = (proveedores?.flatrate ?? []).concat(proveedores?.free ?? [], proveedores?.ads ?? []).find(mia);
    const grupos = [
        ["flatrate", "Incluida en la suscripción"],
        ["free", "Gratis"],
        ["ads", "Gratis con anuncios"],
        ["rent", "Para alquilar"],
        ["buy", "Para comprar"],
    ].filter(([k]) => proveedores?.[k]?.length);

    return (
        <section aria-labelledby="donde-ver" className="rounded-2xl bg-card p-6 ring-1 ring-border">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                <h2 id="donde-ver" className="font-display text-2xl font-bold">Dónde verla en Argentina</h2>
                {proveedores?.link && (
                    <a href={proveedores.link} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                        Todas las opciones <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                )}
            </div>
            {enLasMias && (
                <p className="mb-5 flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-3 font-medium ring-1 ring-primary/40">
                    <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    La podés ver con tu {enLasMias.provider_name}.
                </p>
            )}
            {grupos.length === 0 ? (
                <p className="text-muted-foreground">Por ahora {titulo} no figura en plataformas de Argentina. Agregala a Mi lista y fijate más adelante.</p>
            ) : (
                <div className="flex flex-col gap-5">
                    {grupos.map(([k, etiqueta]) => (
                        <div key={k}>
                            <p className="mb-2.5 text-sm font-medium text-muted-foreground">{etiqueta}</p>
                            <ul className="flex flex-wrap gap-3">
                                {[...proveedores[k]].sort((a, b) => mia(b) - mia(a)).map((p) => (
                                    <li key={p.provider_id}>
                                        <a
                                            href={proveedores.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={cn(
                                                "flex items-center gap-2.5 rounded-xl py-1.5 pr-4 pl-1.5 text-sm font-medium ring-1 transition-colors hover:ring-primary/60",
                                                mia(p) ? "bg-primary/10 ring-2 ring-primary" : "bg-secondary ring-border",
                                            )}
                                        >
                                            <img src={imagen(p.logo_path, "w92")} alt="" className="size-9 rounded-lg" />
                                            {p.provider_name}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

function Videos({ videos, titulo }) {
    const grupos = [
        ["trailers", "Tráileres", videos.filter((v) => v.type === "Trailer")],
        ["avances", "Avances y clips", videos.filter((v) => ["Teaser", "Clip"].includes(v.type))],
        ["detras", "Detrás de escena", videos.filter((v) => ["Behind the Scenes", "Featurette", "Bloopers"].includes(v.type))],
    ].filter(([, , l]) => l.length);
    if (grupos.length === 0) return null;

    return (
        <section aria-labelledby="videos">
            <h2 id="videos" className="mb-4 font-display text-2xl font-bold">Videos</h2>
            <Tabs defaultValue={grupos[0][0]}>
                <TabsList className="fila-scroll max-w-full justify-start overflow-x-auto">
                    {grupos.map(([k, etiqueta, l]) => (
                        <TabsTrigger key={k} value={k}>
                            {etiqueta} <span className="text-muted-foreground">{l.length}</span>
                        </TabsTrigger>
                    ))}
                </TabsList>
                {grupos.map(([k, , l]) => (
                    <TabsContent key={k} value={k} className="mt-4">
                        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {l.slice(0, 9).map((v) => (
                                <li key={v.key}>
                                    <button type="button" onClick={() => abrirTrailer({ key: v.key, titulo: `${titulo} — ${v.name}` })} className="group block w-full text-left">
                                        <span className="relative block aspect-video overflow-hidden rounded-xl bg-card ring-1 ring-border">
                                            <img src={`https://i.ytimg.com/vi/${v.key}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                            <span className="absolute inset-0 flex items-center justify-center bg-background/20 transition-colors group-hover:bg-background/0">
                                                <span className="flex size-14 items-center justify-center rounded-full bg-sol text-sol-foreground shadow-lg transition-transform group-hover:scale-110">
                                                    <Play className="ml-0.5 size-6 fill-current" aria-hidden="true" />
                                                </span>
                                            </span>
                                        </span>
                                        <span className="mt-2 line-clamp-2 block text-sm font-medium">{v.name}</span>
                                        <span className="text-xs text-muted-foreground">{v.iso_639_1 === "es" ? "En español" : "En inglés"}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </TabsContent>
                ))}
            </Tabs>
        </section>
    );
}

function DatosLaterales({ t }) {
    const filas = [
        ["Título original", t.original !== t.titulo ? t.original : null],
        ["Idioma original", t.idiomaOriginal ? mayuscula(IDIOMAS.of(t.idiomaOriginal)) : null],
        ["País", t.paises.slice(0, 3).join(", ") || null],
        ["Estado", { Released: "Estrenada", "Returning Series": "En emisión", Ended: "Finalizada", Canceled: "Cancelada", "In Production": "En producción", "Post Production": "En posproducción" }[t.estado] ?? t.estado],
        ["Episodios", t.episodios],
    ].filter(([, v]) => v);

    return (
        <aside className="lg:pt-12">
            <dl className="flex flex-col divide-y divide-border rounded-2xl bg-card ring-1 ring-border">
                {filas.map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-4 px-5 py-3.5">
                        <dt className="text-sm text-muted-foreground">{k}</dt>
                        <dd className="text-right text-sm font-medium">{v}</dd>
                    </div>
                ))}
            </dl>
        </aside>
    );
}

function Reparto({ reparto }) {
    return (
        <section aria-labelledby="reparto" className="mt-14">
            <h2 id="reparto" className="mb-4 px-5 font-display text-2xl font-bold sm:px-10 lg:px-14">Reparto</h2>
            <ul className="fila-scroll flex gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 sm:scroll-px-10 sm:px-10 lg:scroll-px-14 lg:px-14">
                {reparto.map((p) => (
                    <li key={p.credit_id} className="w-32 shrink-0 snap-start">
                        <Link to={`/persona/${p.id}`} className="group block rounded-xl focus-visible:ring-2 focus-visible:ring-primary">
                        {p.profile_path ? (
                            <img src={imagen(p.profile_path, "w185")} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-xl object-cover ring-1 ring-border" />
                        ) : (
                            <span className="flex aspect-[3/4] w-full items-center justify-center rounded-xl bg-card font-display text-2xl font-bold text-muted-foreground ring-1 ring-border">
                                {p.name.split(" ").map((x) => x[0]).slice(0, 2).join("")}
                            </span>
                        )}
                        <p className="mt-2 text-sm leading-tight font-semibold group-hover:text-primary">{p.name}</p>
                        {p.character && <p className="mt-0.5 text-xs text-muted-foreground">{p.character}</p>}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

// Puntaje propio de 1 a 5 estrellas
function Estrellas({ valor, onElegir }) {
    return (
        <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground" id="tu-puntaje">Tu puntaje</span>
            <div className="flex" role="radiogroup" aria-labelledby="tu-puntaje">
                {[1, 2, 3, 4, 5].map((n) => (
                    <motion.button
                        key={n}
                        type="button"
                        role="radio"
                        aria-checked={valor === n}
                        aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
                        onClick={() => onElegir(n)}
                        whileTap={{ scale: 0.8 }}
                        className="p-1 text-sol"
                    >
                        <Star className={cn("size-6 transition-colors", valor >= n ? "fill-current" : "text-foreground/30")} aria-hidden="true" />
                    </motion.button>
                ))}
            </div>
        </div>
    );
}

function FichaCargando() {
    return (
        <div className="px-5 pt-28 sm:px-10 lg:px-14">
            <Skeleton className="h-[60svh] w-full rounded-2xl" />
            <Skeleton className="mt-8 h-6 w-1/3" />
            <Skeleton className="mt-3 h-24 w-2/3" />
        </div>
    );
}

function SinResultado({ texto }) {
    return (
        <div className="flex min-h-[70svh] flex-col items-center justify-center gap-4 px-5 pt-20 text-center">
            <p className="font-display text-2xl font-bold">{texto}</p>
            <Link to="/" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
                Volver al inicio
            </Link>
        </div>
    );
}
