import { useSyncExternalStore } from "react";

// Tema claro / oscuro / del sistema. index.html aplica la clase antes de pintar para que no parpadee.
const CLAVE = "argentmovies:tema";
const oscuroDelSistema = window.matchMedia("(prefers-color-scheme: dark)");
const avisos = new Set();

const leer = () => localStorage.getItem(CLAVE) ?? "sistema";

function aplicar() {
    const oscuro = leer() === "oscuro" || (leer() === "sistema" && oscuroDelSistema.matches);
    document.documentElement.classList.toggle("dark", oscuro);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", oscuro ? "#050505" : "#ffffff");
    avisos.forEach((f) => f());
}

oscuroDelSistema.addEventListener("change", aplicar);
window.addEventListener("storage", (e) => e.key === CLAVE && aplicar());

export function useTema() {
    const tema = useSyncExternalStore((f) => (avisos.add(f), () => avisos.delete(f)), leer);
    const oscuro = useSyncExternalStore((f) => (avisos.add(f), () => avisos.delete(f)), () => document.documentElement.classList.contains("dark"));
    const setTema = (t) => {
        localStorage.setItem(CLAVE, t);
        aplicar();
    };
    return { tema, oscuro, setTema };
}
