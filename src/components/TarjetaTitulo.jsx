import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Check, Info, Play, Plus, Star, Volume2, VolumeX } from "lucide-react";
import { imagen, nombreGenero, videos } from "@/lib/tmdb";
import { useDatos } from "@/hooks/useDatos";
import { useMiLista } from "@/hooks/useMiLista";
import { abrirTrailer } from "@/hooks/trailer";
import VideoFondo from "@/components/VideoFondo";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// Tarjeta de un título. Con mouse: al quedarse encima, una línea del sol se llena (la vista previa está por
// llegar) y la tarjeta florece en un panel con un clip en movimiento. Sin mouse (celular): lleva a la ficha.
const ESPERA_MS = 650;
const puedeHover = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export const rutaDe = (item) => `/${item.tipo === "tv" ? "serie" : "pelicula"}/${item.id}`;

export default function TarjetaTitulo({ item, variante = "poster", className }) {
    const ref = useRef(null);
    const espera = useRef(null);
    const [preparando, setPreparando] = useState(false);
    const [abierta, setAbierta] = useState(null); // rect de la tarjeta cuando la vista previa está abierta

    useEffect(() => () => clearTimeout(espera.current), []);

    const entrar = () => {
        if (!puedeHover()) return;
        setPreparando(true);
        espera.current = setTimeout(() => {
            setPreparando(false);
            if (ref.current) setAbierta(ref.current.getBoundingClientRect()); // la tarjeta pudo desmontarse en la espera
        }, ESPERA_MS);
    };
    const salir = () => {
        clearTimeout(espera.current);
        setPreparando(false);
    };

    const paisaje = variante === "paisaje";
    const img = paisaje ? imagen(item.fondo || item.poster, "w780") : imagen(item.poster || item.fondo, "w342");

    return (
        <>
            <Link
                ref={ref}
                to={rutaDe(item)}
                onMouseEnter={entrar}
                onMouseLeave={salir}
                className={cn(
                    "group relative block shrink-0 snap-start overflow-hidden rounded-lg bg-card ring-1 ring-border/60 transition-[box-shadow,transform] duration-300 focus-visible:ring-2 focus-visible:ring-primary",
                    paisaje ? "aspect-video w-[clamp(15rem,24vw,21rem)]" : "aspect-[2/3] w-[clamp(8.5rem,13vw,11.5rem)]",
                    className,
                )}
                aria-label={`${item.titulo}${item.anio ? ` (${item.anio})` : ""}`}
            >
                {img ? (
                    <img src={img} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                ) : (
                    <span className="flex size-full items-end p-3 font-display text-sm font-semibold">{item.titulo}</span>
                )}
                {paisaje && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/70 to-transparent p-3 pt-10">
                        <span className="block truncate font-display text-base font-semibold">{item.titulo}</span>
                        {/* En "Seguir viendo" la etiqueta dice qué episodio toca; si no, va el año */}
                        {item.etiqueta ? <span className="text-xs font-semibold text-primary">{item.etiqueta}</span> : item.anio && <span className="text-xs text-muted-foreground">{item.anio}</span>}
                    </span>
                )}
                {preparando && (
                    <span
                        className="absolute inset-x-0 bottom-0 h-1 origin-left bg-sol"
                        style={{ animation: `llenar ${ESPERA_MS}ms linear forwards` }}
                        aria-hidden="true"
                    />
                )}
            </Link>
            {abierta && createPortal(<VistaPrevia item={item} rect={abierta} onCerrar={() => setAbierta(null)} />, document.body)}
        </>
    );
}

function VistaPrevia({ item, rect, onCerrar }) {
    const navegar = useNavigate();
    const { esta, alternar } = useMiLista();
    const { datos: clips } = useDatos(() => videos(item.tipo, item.id), `${item.tipo}-${item.id}`);
    const clip = clips?.[0];
    const video = useRef(null);
    const [sonido, setSonido] = useState(false);
    const enLista = esta(item);

    // Tamaño y posición: más grande que la tarjeta, centrada sobre ella y siempre dentro de la pantalla
    const ancho = Math.min(Math.max(rect.width * 2.05, 340), window.innerWidth - 32);
    const alto = (ancho * 9) / 16 + 200;
    const left = Math.min(Math.max(rect.left + rect.width / 2 - ancho / 2, 16), window.innerWidth - ancho - 16);
    const top = Math.min(Math.max(rect.top + rect.height / 2 - alto / 2, 76), window.innerHeight - alto - 16);
    const origen = `${rect.left + rect.width / 2 - left}px ${rect.top + rect.height / 2 - top}px`;

    // Se cierra al hacer scroll (la tarjeta se movió) o con Escape
    useEffect(() => {
        const cerrar = () => onCerrar();
        const esc = (e) => e.key === "Escape" && onCerrar();
        window.addEventListener("scroll", cerrar, { capture: true, passive: true });
        window.addEventListener("keydown", esc);
        return () => {
            window.removeEventListener("scroll", cerrar, { capture: true });
            window.removeEventListener("keydown", esc);
        };
    }, [onCerrar]);

    const generos = item.generos.map(nombreGenero).filter(Boolean).slice(0, 3);

    return (
        <motion.div
            role="dialog"
            aria-label={`Vista previa de ${item.titulo}`}
            onMouseLeave={onCerrar}
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            style={{ left, top, width: ancho, transformOrigin: origen }}
            className="fixed z-40 overflow-hidden rounded-xl bg-popover shadow-2xl shadow-black/70 ring-1 ring-border"
        >
            <div className="relative aspect-video bg-card">
                {item.fondo && <img src={imagen(item.fondo, "w780")} alt="" className="absolute inset-0 size-full object-cover" />}
                {clip && <VideoFondo key={clip.key} ref={video} videoKey={clip.key} inicio={clip.type === "Trailer" ? 8 : 2} demora={3000} />}
                <div className="absolute inset-0 bg-gradient-to-t from-popover via-transparent to-transparent" />
                {clip && (
                    <button
                        type="button"
                        onClick={() => {
                            video.current?.alternarSonido(!sonido);
                            setSonido(!sonido);
                        }}
                        aria-label={sonido ? "Silenciar" : "Activar sonido"}
                        className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-background/60 ring-1 ring-foreground/20 backdrop-blur transition-colors hover:bg-background/80"
                    >
                        {sonido ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
                    </button>
                )}
            </div>

            <div className="flex flex-col gap-3 p-4">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => abrirTrailer({ key: clip?.key, titulo: item.titulo, tipo: item.tipo, id: item.id })}
                        className="flex h-10 items-center gap-2 rounded-full bg-sol px-4 text-sm font-semibold text-sol-foreground transition-transform hover:scale-[1.03] active:scale-95"
                    >
                        <Play className="size-4 fill-current" aria-hidden="true" /> Ver tráiler
                    </button>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={() => alternar(item)}
                                aria-label={enLista ? "Quitar de Mi lista" : "Agregar a Mi lista"}
                                aria-pressed={enLista}
                                className={cn(
                                    "flex size-10 items-center justify-center rounded-full ring-1 transition-colors",
                                    enLista ? "bg-primary text-primary-foreground ring-primary" : "ring-foreground/30 hover:ring-foreground",
                                )}
                            >
                                {enLista ? <Check className="size-4" /> : <Plus className="size-4" />}
                            </button>
                        </TooltipTrigger>
                        <TooltipContent>{enLista ? "Quitar de Mi lista" : "Agregar a Mi lista"}</TooltipContent>
                    </Tooltip>
                    <button
                        type="button"
                        onClick={() => {
                            onCerrar();
                            navegar(rutaDe(item));
                        }}
                        className="ml-auto flex h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-muted-foreground ring-1 ring-foreground/20 transition-colors hover:text-foreground hover:ring-foreground/60"
                    >
                        <Info className="size-4" aria-hidden="true" /> Ficha
                    </button>
                </div>

                <div>
                    <p className="font-display text-lg leading-tight font-bold">{item.titulo}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        {item.puntaje && (
                            <span className="flex items-center gap-1 font-semibold text-sol">
                                <Star className="size-3.5 fill-current" aria-hidden="true" /> {item.puntaje}
                            </span>
                        )}
                        {item.anio && <span>{item.anio}</span>}
                        <span>{item.tipo === "tv" ? "Serie" : "Película"}</span>
                    </p>
                </div>
                {generos.length > 0 && <p className="text-sm text-foreground/80">{generos.join("  ·  ")}</p>}
                {item.sinopsis && <p className="line-clamp-2 text-sm text-muted-foreground">{item.sinopsis}</p>}
            </div>
        </motion.div>
    );
}
