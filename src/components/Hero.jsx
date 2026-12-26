import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { Check, Info, Play, Plus, Star, Volume2, VolumeX } from "lucide-react";
import { filas, imagen, nombreGenero, tmdb, videos } from "@/lib/tmdb";
import { useDatos } from "@/hooks/useDatos";
import { useMiLista } from "@/hooks/useMiLista";
import { abrirTrailer } from "@/hooks/trailer";
import VideoFondo from "@/components/VideoFondo";
import { rutaDe } from "@/components/TarjetaTitulo";
import { cn, RESORTE } from "@/lib/utils";

// Cartelera viva: los títulos en tendencia del día. Cada uno arranca con su imagen y, en un segundo y medio,
// pasa a su tráiler en movimiento. Se usa el logo oficial del título cuando TMDB lo tiene.
const ROTAR_MS = 28000;

const extras = (item) =>
    Promise.all([
        videos(item.tipo, item.id).catch(() => []),
        tmdb(`/${item.tipo}/${item.id}/images`, { include_image_language: "es,en,null", language: "" }).catch(() => ({ logos: [] })),
    ]).then(([v, img]) => ({ clip: v[0], logo: img.logos?.find((l) => l.iso_639_1 === "es") ?? img.logos?.[0] }));

export default function Hero() {
    const { datos } = useDatos(() => filas.tendencias().then((l) => l.filter((x) => x.fondo).slice(0, 6)), "hero");
    const [indice, setIndice] = useState(0);
    const [pausado, setPausado] = useState(false);

    // Avanza solo, salvo con el mouse encima o con la pestaña oculta
    useEffect(() => {
        if (!datos || pausado) return;
        const t = setTimeout(() => setIndice((i) => (i + 1) % datos.length), ROTAR_MS);
        return () => clearTimeout(t);
    }, [datos, indice, pausado]);

    if (!datos) return <div className="h-[88svh] min-h-[560px] animate-pulse bg-card" />;
    const item = datos[indice];

    return (
        <section
            className="relative h-[88svh] min-h-[560px] overflow-hidden"
            onMouseEnter={() => setPausado(true)}
            onMouseLeave={() => setPausado(false)}
            aria-roledescription="carrusel"
            aria-label="Destacados de hoy"
        >
            <AnimatePresence mode="sync">
                <Diapositiva key={`${item.tipo}-${item.id}`} item={item} />
            </AnimatePresence>

            {/* Próximos destacados, con la barra de tiempo del actual */}
            <div className="absolute right-5 bottom-10 z-10 hidden gap-2 sm:right-10 md:flex lg:right-14">
                {datos.map((d, i) => (
                    <button
                        key={d.id}
                        type="button"
                        onClick={() => setIndice(i)}
                        aria-label={`Ver ${d.titulo}`}
                        aria-current={i === indice}
                        className={cn(
                            "relative aspect-video w-28 rounded-md transition-opacity lg:w-32",
                            i === indice ? "" : "opacity-60 hover:opacity-100",
                        )}
                    >
                        <img src={imagen(d.fondo, "w300")} alt="" className="size-full rounded-md object-cover ring-1 ring-foreground/20" />
                        {/* El marco viaja de una miniatura a la otra en vez de aparecer y desaparecer */}
                        {i === indice && <motion.span layoutId="hero-activo" className="absolute -inset-1 rounded-lg ring-2 ring-sol" transition={RESORTE} />}
                        {i === indice && (
                            <span
                                key={`${indice}-${pausado}`}
                                className="absolute inset-x-0 bottom-0 h-0.5 origin-left rounded-b-md bg-sol"
                                style={{ animation: pausado ? "none" : `llenar ${ROTAR_MS}ms linear forwards` }}
                            />
                        )}
                    </button>
                ))}
            </div>
        </section>
    );
}

function Diapositiva({ item }) {
    const navegar = useNavigate();
    const { esta, alternar } = useMiLista();
    const { datos: extra } = useDatos(() => extras(item), `extra-${item.tipo}-${item.id}`);
    const video = useRef(null);
    const [sonido, setSonido] = useState(false);
    const [enMovimiento, setEnMovimiento] = useState(false);
    const enLista = esta(item);
    const generos = item.generos.map(nombreGenero).filter(Boolean).slice(0, 3);

    return (
        <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            <motion.img
                src={imagen(item.fondo, "original")}
                alt=""
                className="absolute inset-0 size-full object-cover"
                initial={{ scale: 1.08 }}
                animate={{ scale: 1 }}
                transition={{ duration: 8, ease: "easeOut" }}
            />
            {extra?.clip && <VideoFondo key={extra.clip.key} ref={video} videoKey={extra.clip.key} inicio={10} demora={3600} onListo={() => setEnMovimiento(true)} />}
            {/* Lectura: oscuro a la izquierda y abajo, donde va el texto */}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-background to-transparent" />

            <div className="relative z-10 flex h-full max-w-2xl flex-col justify-end gap-5 px-5 pb-24 sm:px-10 md:pb-28 lg:px-14">
                <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6 }} className="flex flex-col gap-4">
                    <p className="flex items-center gap-2 text-sm font-medium text-primary">
                        <span className="size-1.5 rounded-full bg-sol" aria-hidden="true" />
                        Tendencia hoy · {item.tipo === "tv" ? "Serie" : "Película"}
                    </p>
                    {extra?.logo ? (
                        <img
                            src={imagen(extra.logo.file_path, "w500")}
                            alt={item.titulo}
                            className="max-h-40 w-auto max-w-[min(28rem,80vw)] object-contain object-left drop-shadow-[0_4px_24px_rgb(0_0_0/0.6)]"
                        />
                    ) : (
                        <h1 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl">{item.titulo}</h1>
                    )}
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/85">
                        {item.puntaje && (
                            <span className="flex items-center gap-1 font-semibold text-sol">
                                <Star className="size-4 fill-current" aria-hidden="true" /> {item.puntaje}
                            </span>
                        )}
                        {item.anio && <span>{item.anio}</span>}
                        {generos.length > 0 && <span>{generos.join(", ")}</span>}
                    </p>
                    {item.sinopsis && <p className="line-clamp-3 max-w-xl text-base text-foreground/80 sm:text-lg">{item.sinopsis}</p>}
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.5 }} className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => abrirTrailer({ key: extra?.clip?.key, titulo: item.titulo, tipo: item.tipo, id: item.id })}
                        className="flex h-12 items-center gap-2 rounded-full bg-sol px-6 font-semibold text-sol-foreground shadow-lg shadow-sol/20 transition-transform hover:scale-[1.03] active:scale-95"
                    >
                        <Play className="size-5 fill-current" aria-hidden="true" /> Ver tráiler
                    </button>
                    <button
                        type="button"
                        onClick={() => navegar(rutaDe(item))}
                        className="flex h-12 items-center gap-2 rounded-full bg-foreground/10 px-6 font-semibold ring-1 ring-foreground/20 backdrop-blur-md transition-colors hover:bg-foreground/20"
                    >
                        <Info className="size-5" aria-hidden="true" /> Más info
                    </button>
                    <button
                        type="button"
                        onClick={() => alternar(item)}
                        aria-label={enLista ? "Quitar de Mi lista" : "Agregar a Mi lista"}
                        aria-pressed={enLista}
                        className={cn(
                            "flex size-12 items-center justify-center rounded-full ring-1 backdrop-blur-md transition-colors",
                            enLista ? "bg-primary text-primary-foreground ring-primary" : "bg-foreground/10 ring-foreground/20 hover:bg-foreground/20",
                        )}
                    >
                        {enLista ? <Check className="size-5" /> : <Plus className="size-5" />}
                    </button>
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
                </motion.div>
            </div>
        </motion.div>
    );
}
