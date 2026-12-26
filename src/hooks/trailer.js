import { useSyncExternalStore } from "react";
import { videos } from "@/lib/tmdb";

// Reproductor de tráiler único para toda la app: cualquier botón lo abre con abrirTrailer(...).
// Si no se conoce el video, se busca el mejor tráiler del título antes de abrir.
let actual = null; // { key, titulo } | { cargando: true, titulo } | { vacio: true, titulo }
const oyentes = new Set();
const emitir = (v) => {
    actual = v;
    oyentes.forEach((o) => o());
};

export async function abrirTrailer({ key, titulo, tipo, id }) {
    if (key) return emitir({ key, titulo });
    emitir({ cargando: true, titulo });
    try {
        const [mejor] = await videos(tipo, id);
        if (actual?.titulo !== titulo) return; // se cerró o se abrió otro mientras buscaba
        emitir(mejor ? { key: mejor.key, titulo } : { vacio: true, titulo });
    } catch {
        if (actual?.titulo === titulo) emitir({ vacio: true, titulo });
    }
}

export const cerrarTrailer = () => emitir(null);

export const useTrailer = () =>
    useSyncExternalStore(
        (o) => {
            oyentes.add(o);
            return () => oyentes.delete(o);
        },
        () => actual,
    );
