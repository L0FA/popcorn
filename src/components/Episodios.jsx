import { useState } from "react";
import { motion } from "motion/react";
import { Check, CheckCheck } from "lucide-react";
import { imagen, temporada } from "@/lib/tmdb";
import { fueEmitido, queSigue } from "@/lib/episodios";
import { useDatos } from "@/hooks/useDatos";
import { claveEpisodio, useSeguimiento } from "@/hooks/useSeguimiento";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, RESORTE } from "@/lib/utils";

const FECHA = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" });
const fecha = (f) => (f ? FECHA.format(new Date(`${f}T12:00:00`)) : null);

// Temporadas de una serie con sus episodios: se marcan los vistos y se ve cuánto falta
export default function Episodios({ serie }) {
    const { temporadasLista: temporadas, emision } = serie;
    const { vistosDe } = useSeguimiento();
    const vistos = vistosDe(serie.id);
    // Abre en la temporada del episodio que le toca ver
    const [actual, setActual] = useState(() => {
        const sigue = queSigue(emision, vistos);
        return sigue.tipo === "al-dia" ? temporadas[0].season_number : sigue.temporada;
    });

    const { ultimo } = emision;
    const emitido = (t, e) => fueEmitido(ultimo, t, e);
    const totalEmitidos = emision.temporadas.reduce((n, s) => n + Array.from({ length: s.episodios }, (_, i) => emitido(s.numero, i + 1)).filter(Boolean).length, 0);
    const vistosEmitidos = [...vistos].filter((k) => emitido(...k.split("-").map(Number))).length;

    return (
        <section aria-labelledby="temporadas" className="mt-14">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 px-5 sm:px-10 lg:px-14">
                <h2 id="temporadas" className="font-display text-2xl font-bold">Temporadas y episodios</h2>
                {totalEmitidos > 0 && (
                    <div className="flex min-w-56 flex-col gap-1.5">
                        <p className="text-sm text-muted-foreground">
                            {vistosEmitidos === 0 ? "Marcá los episodios que ya viste" : `Viste ${vistosEmitidos} de ${totalEmitidos} episodios`}
                        </p>
                        <div className="h-1.5 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={0} aria-valuemax={totalEmitidos} aria-valuenow={vistosEmitidos} aria-label="Progreso de la serie">
                            <motion.div className="h-full rounded-full bg-primary" initial={false} animate={{ width: `${(vistosEmitidos / totalEmitidos) * 100}%` }} transition={RESORTE} />
                        </div>
                    </div>
                )}
            </div>

            <ul className="fila-scroll flex gap-4 overflow-x-auto scroll-px-5 px-5 pt-1 pb-2 sm:scroll-px-10 sm:px-10 lg:scroll-px-14 lg:px-14" aria-label="Temporadas">
                {temporadas.map((s) => (
                    <li key={s.id} className="w-32 shrink-0 snap-start sm:w-36">
                        <button type="button" onClick={() => setActual(s.season_number)} aria-pressed={actual === s.season_number} className="group w-full text-left">
                            <span className="relative block">
                                {s.poster_path ? (
                                    <img src={imagen(s.poster_path, "w185")} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-xl object-cover ring-1 ring-border" />
                                ) : (
                                    <span className="flex aspect-[2/3] w-full items-center justify-center rounded-xl bg-card font-display text-3xl font-bold text-muted-foreground ring-1 ring-border">{s.season_number}</span>
                                )}
                                {actual === s.season_number && <motion.span layoutId="temporada-activa" className="absolute -inset-1 rounded-[0.9rem] ring-2 ring-primary" transition={RESORTE} />}
                            </span>
                            <span className={cn("mt-2 block text-sm font-semibold", actual !== s.season_number && "text-muted-foreground group-hover:text-foreground")}>{s.name}</span>
                            <span className="block text-xs text-muted-foreground">
                                {s.episode_count} episodios{s.air_date ? ` · ${s.air_date.slice(0, 4)}` : ""}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <ListaEpisodios key={actual} serie={serie} numero={actual} vistos={vistos} emitido={emitido} />
        </section>
    );
}

function ListaEpisodios({ serie, numero, vistos, emitido }) {
    const { alternar, marcarTemporada } = useSeguimiento();
    const { datos: episodios, error } = useDatos(() => temporada(serie.id, numero), `temporada-${serie.id}-${numero}`);

    if (error) return <p className="mt-6 px-5 text-muted-foreground sm:px-10 lg:px-14">No pudimos cargar los episodios. Probá de nuevo en un rato.</p>;

    const emitidos = (episodios ?? []).filter((e) => emitido(numero, e.episode_number)).map((e) => e.episode_number);
    const completa = emitidos.length > 0 && emitidos.every((e) => vistos.has(claveEpisodio(numero, e)));

    return (
        <div className="mt-6 px-5 sm:px-10 lg:px-14">
            {emitidos.length > 0 && (
                <button
                    type="button"
                    onClick={() => marcarTemporada(serie, numero, emitidos, !completa)}
                    className="mb-4 flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-semibold ring-1 ring-border transition-colors hover:ring-primary/60"
                >
                    <CheckCheck className="size-4" aria-hidden="true" />
                    {completa ? "Desmarcar la temporada" : "Marcar la temporada como vista"}
                </button>
            )}
            <ul className="grid gap-3 lg:grid-cols-2">
                {episodios
                    ? episodios.map((e) => {
                          const visto = vistos.has(claveEpisodio(numero, e.episode_number));
                          const salio = emitido(numero, e.episode_number);
                          return (
                              <li key={e.id} className={cn("flex gap-4 rounded-xl p-2.5 ring-1 transition-colors", visto ? "bg-primary/5 ring-primary/30" : "bg-card ring-border")}>
                                  <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-secondary sm:w-40">
                                      {e.still_path && <img src={imagen(e.still_path, "w300")} alt="" loading="lazy" className={cn("size-full object-cover transition-opacity", visto && "opacity-50")} />}
                                  </span>
                                  <span className="flex min-w-0 flex-1 flex-col gap-1 py-0.5">
                                      <span className="font-semibold">
                                          <span className="text-muted-foreground">E{e.episode_number}</span> {e.name}
                                      </span>
                                      <span className="text-xs text-muted-foreground">
                                          {salio ? [fecha(e.air_date), e.runtime && `${e.runtime} min`].filter(Boolean).join(" · ") : e.air_date ? `Se estrena el ${fecha(e.air_date)}` : "Sin fecha de estreno"}
                                      </span>
                                      {e.overview && <span className="line-clamp-2 text-sm text-foreground/75">{e.overview}</span>}
                                  </span>
                                  {salio && (
                                      <motion.button
                                          type="button"
                                          onClick={() => alternar(serie, numero, e.episode_number)}
                                          aria-pressed={visto}
                                          aria-label={`${visto ? "Desmarcar" : "Marcar"} E${e.episode_number} como visto`}
                                          whileTap={{ scale: 0.85 }}
                                          className={cn(
                                              "flex size-9 shrink-0 items-center justify-center self-center rounded-full ring-1 transition-colors",
                                              visto ? "bg-primary text-primary-foreground ring-primary" : "text-muted-foreground ring-border hover:text-foreground hover:ring-foreground/40",
                                          )}
                                      >
                                          <Check className="size-4" strokeWidth={visto ? 3 : 2} aria-hidden="true" />
                                      </motion.button>
                                  )}
                              </li>
                          );
                      })
                    : Array.from({ length: 6 }, (_, i) => (
                          <li key={i}>
                              <Skeleton className="h-[6.5rem] rounded-xl" />
                          </li>
                      ))}
            </ul>
        </div>
    );
}
