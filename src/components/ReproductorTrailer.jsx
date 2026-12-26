import { motion } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Film, X } from "lucide-react";
import { cerrarTrailer, useTrailer } from "@/hooks/trailer";

// Ventana del tráiler (estructura tomada de "Hero Video Dialog" de Magic UI, 21st.dev): crece desde el centro
// con un resorte sobre un fondo desenfocado. Radix resuelve Escape, foco y lectores de pantalla.
export default function ReproductorTrailer() {
    const trailer = useTrailer();

    return (
        <DialogPrimitive.Root open={Boolean(trailer)} onOpenChange={(abierto) => !abierto && cerrarTrailer()}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-background/70 backdrop-blur-md data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 outline-none sm:p-10"
                    onClick={(e) => e.target === e.currentTarget && cerrarTrailer()}
                    aria-describedby={undefined}
                >
                    <DialogPrimitive.Title className="sr-only">Tráiler de {trailer?.titulo}</DialogPrimitive.Title>
                    <motion.div
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", damping: 28, stiffness: 280 }}
                        className="relative w-full max-w-6xl"
                    >
                        <div className="mb-3 flex items-center justify-between gap-4">
                            <p className="truncate font-display text-lg font-semibold">{trailer?.titulo}</p>
                            <DialogPrimitive.Close className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-accent" aria-label="Cerrar tráiler">
                                <X className="size-5" />
                            </DialogPrimitive.Close>
                        </div>
                        <div className="relative aspect-video overflow-hidden rounded-xl bg-card ring-1 ring-border shadow-2xl shadow-black/60">
                            {trailer?.key && (
                                <iframe
                                    src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                                    title={`Tráiler de ${trailer.titulo}`}
                                    className="size-full"
                                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                                    allowFullScreen
                                />
                            )}
                            {trailer?.cargando && (
                                <div className="flex size-full items-center justify-center" role="status">
                                    <span className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                                    <span className="sr-only">Buscando el tráiler…</span>
                                </div>
                            )}
                            {trailer?.vacio && (
                                <div className="flex size-full flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                                    <Film className="size-10" aria-hidden="true" />
                                    <p className="font-medium text-foreground">Este título todavía no tiene tráiler disponible.</p>
                                    <p className="text-sm">Probá desde su ficha: a veces hay avances o clips.</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
