import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { Check, Gift } from "lucide-react";
import { imagen, plataformas } from "@/lib/tmdb";
import { useDatos } from "@/hooks/useDatos";
import { useMisPlataformas } from "@/hooks/useMisPlataformas";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Elegís las plataformas que tenés y la app te muestra lo que podés ver hoy con ellas
export default function MisPlataformas() {
    const { datos } = useDatos(plataformas, "plataformas");
    const { ids, solo, alternar, setSolo } = useMisPlataformas();

    return (
        <div className="mx-auto max-w-5xl px-5 pt-24 sm:px-10 md:pt-28">
            <header className="mb-8 max-w-2xl">
                <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Mis plataformas</h1>
                <p className="mt-3 text-lg text-muted-foreground">Marcá las que tenés y te mostramos lo que podés ver hoy, sin entrar a cada una a buscar.</p>
            </header>

            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Plataformas">
                {datos
                    ? datos.map((p) => {
                          const elegida = ids.includes(p.id);
                          return (
                              <li key={p.id}>
                                  <motion.button
                                      type="button"
                                      onClick={() => alternar(p.id)}
                                      aria-pressed={elegida}
                                      whileTap={{ scale: 0.96 }}
                                      className={cn(
                                          "relative flex w-full items-center gap-3 rounded-2xl p-3 text-left ring-1 transition-colors",
                                          elegida ? "bg-primary/10 ring-2 ring-primary" : "bg-card ring-border hover:ring-foreground/30",
                                      )}
                                  >
                                      <img src={imagen(p.logo, "w92")} alt="" className="size-12 shrink-0 rounded-xl" />
                                      <span className="font-semibold">{p.nombre}</span>
                                      <AnimatePresence>
                                          {elegida && (
                                              <motion.span
                                                  initial={{ scale: 0 }}
                                                  animate={{ scale: 1 }}
                                                  exit={{ scale: 0 }}
                                                  transition={{ type: "spring", bounce: 0.5, duration: 0.35 }}
                                                  className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                                  aria-hidden="true"
                                              >
                                                  <Check className="size-3.5" strokeWidth={3} />
                                              </motion.span>
                                          )}
                                      </AnimatePresence>
                                  </motion.button>
                              </li>
                          );
                      })
                    : Array.from({ length: 12 }, (_, i) => (
                          <li key={i}>
                              <Skeleton className="h-[4.5rem] rounded-2xl" />
                          </li>
                      ))}
            </ul>

            <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border sm:flex-row sm:items-center sm:justify-between">
                <label htmlFor="solo-mias" className="flex flex-col gap-1">
                    <span className="font-semibold">Mostrar solo lo que puedo ver</span>
                    <span className="text-sm text-muted-foreground">
                        {ids.length === 0 ? "Elegí al menos una plataforma para activarlo." : "Se aplica al catálogo, a las filas por género y a “¿Qué veo hoy?”."}
                    </span>
                </label>
                <Switch id="solo-mias" checked={solo && ids.length > 0} disabled={ids.length === 0} onCheckedChange={setSolo} />
            </div>

            <Link to="/gratis" className="mt-4 flex items-center gap-3 rounded-2xl p-5 ring-1 ring-border transition-colors hover:bg-card">
                <Gift className="size-5 shrink-0 text-sol" aria-hidden="true" />
                <span>
                    <span className="font-semibold">¿No tenés ninguna?</span> <span className="text-muted-foreground">Mirá lo que está gratis y es legal en Argentina.</span>
                </span>
            </Link>
        </div>
    );
}
