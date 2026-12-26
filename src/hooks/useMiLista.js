import { useSyncExternalStore } from "react";

// "Mi lista": guardada en el navegador y compartida por todos los componentes (y entre pestañas).
const CLAVE = "argentmovies:mi-lista";
const oyentes = new Set();
let lista = leer();

function leer() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE)) ?? [];
    } catch {
        return [];
    }
}

function guardar(nueva) {
    lista = nueva;
    localStorage.setItem(CLAVE, JSON.stringify(nueva));
    oyentes.forEach((o) => o());
}

window.addEventListener("storage", (e) => {
    if (e.key !== CLAVE) return;
    lista = leer();
    oyentes.forEach((o) => o());
});

const suscribir = (o) => {
    oyentes.add(o);
    return () => oyentes.delete(o);
};

export function useMiLista() {
    const items = useSyncExternalStore(suscribir, () => lista);
    const esta = (item) => items.some((x) => x.id === item.id && x.tipo === item.tipo);
    const alternar = (item) => {
        if (esta(item)) guardar(items.filter((x) => !(x.id === item.id && x.tipo === item.tipo)));
        else guardar([{ id: item.id, tipo: item.tipo, titulo: item.titulo, poster: item.poster, fondo: item.fondo, anio: item.anio, puntaje: item.puntaje, generos: (item.generos ?? []).map((g) => g.id ?? g) }, ...items]);
    };
    return { items, esta, alternar };
}
