import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}
// Resorte compartido para los indicadores que se deslizan (sección activa, género, ánimo, miniatura del hero)
export const RESORTE = { type: "spring", bounce: 0.2, duration: 0.45 };
