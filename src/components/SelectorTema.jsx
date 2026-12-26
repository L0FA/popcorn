import { AnimatePresence, motion } from "motion/react";
import { Monitor, Moon, Sun } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTema } from "@/hooks/useTema";

export const TEMAS = [
    ["claro", "Claro", Sun],
    ["oscuro", "Oscuro", Moon],
    ["sistema", "Como el sistema", Monitor],
];

// Botón con el sol o la luna (gira al cambiar) y un menú para elegir el tema.
export default function SelectorTema() {
    const { tema, oscuro, setTema } = useTema();
    const Icono = oscuro ? Moon : Sun;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                aria-label="Cambiar tema"
                className="flex size-10 items-center justify-center overflow-hidden rounded-full bg-foreground/5 ring-1 ring-foreground/10 transition-colors outline-none hover:ring-foreground/25 focus-visible:ring-2 focus-visible:ring-ring"
            >
                <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                        key={oscuro ? "luna" : "sol"}
                        initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                        animate={{ rotate: 0, scale: 1, opacity: 1 }}
                        exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                        transition={{ type: "spring", bounce: 0.35, duration: 0.4 }}
                    >
                        <Icono className={oscuro ? "size-4" : "size-4 text-sol"} aria-hidden="true" />
                    </motion.span>
                </AnimatePresence>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Tema</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={tema} onValueChange={setTema}>
                    {TEMAS.map(([valor, texto, I]) => (
                        <DropdownMenuRadioItem key={valor} value={valor}>
                            <I className="size-4" aria-hidden="true" />
                            {texto}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
