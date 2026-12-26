import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useDatos } from "@/hooks/useDatos";
import TarjetaTitulo from "@/components/TarjetaTitulo";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Fila de títulos con scroll horizontal. Las flechas aparecen solo si hay más para ver de ese lado.
export default function Fila({ titulo, bajada, cargar, clave, variante = "poster", verTodo }) {
    const { datos, error, cargando } = useDatos(cargar, clave);
    const pista = useRef(null);
    const [lados, setLados] = useState({ izq: false, der: false });

    const medir = () => {
        const el = pista.current;
        if (!el) return;
        setLados({ izq: el.scrollLeft > 8, der: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 });
    };
    useEffect(medir, [datos]);

    const mover = (dir) => pista.current?.scrollBy({ left: dir * pista.current.clientWidth * 0.85, behavior: "smooth" });

    if (error || (datos && datos.length === 0)) return null;

    return (
        <section className="group/fila relative" aria-label={titulo}>
            <div className="mb-3 flex items-end justify-between gap-4 px-5 sm:px-10 lg:px-14">
                <div>
                    <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{titulo}</h2>
                    {bajada && <p className="mt-0.5 text-sm text-muted-foreground">{bajada}</p>}
                </div>
                {verTodo && (
                    <Link to={verTodo} className="shrink-0 text-sm font-medium text-primary hover:underline">
                        Ver todo
                    </Link>
                )}
            </div>

            <div className="relative">
                <div ref={pista} onScroll={medir} className="fila-scroll flex gap-3 overflow-x-auto scroll-px-5 px-5 pb-2 sm:scroll-px-10 sm:px-10 lg:scroll-px-14 lg:px-14">
                    {cargando
                        ? Array.from({ length: 8 }, (_, i) => (
                              <Skeleton key={i} className={cn("shrink-0 rounded-lg", variante === "paisaje" ? "aspect-video w-[clamp(15rem,24vw,21rem)]" : "aspect-[2/3] w-[clamp(8.5rem,13vw,11.5rem)]")} />
                          ))
                        : datos.map((item) => <TarjetaTitulo key={`${item.tipo}-${item.id}`} item={item} variante={variante} />)}
                </div>
                {[
                    ["izq", -1, ChevronLeft, "left-0 bg-gradient-to-r", "Anteriores"],
                    ["der", 1, ChevronRight, "right-0 bg-gradient-to-l", "Siguientes"],
                ].map(([lado, dir, Icono, pos, etiqueta]) =>
                    lados[lado] ? (
                        <button
                            key={lado}
                            type="button"
                            onClick={() => mover(dir)}
                            aria-label={`${etiqueta} de ${titulo}`}
                            className={cn(
                                "absolute top-0 bottom-2 hidden w-12 items-center justify-center from-background to-transparent opacity-0 transition-opacity group-hover/fila:opacity-100 focus-visible:opacity-100 sm:flex",
                                pos,
                            )}
                        >
                            <Icono className="size-7" />
                        </button>
                    ) : null,
                )}
            </div>
        </section>
    );
}
