import { useSyncExternalStore } from "react";

// Un valor guardado en el navegador, compartido por todos los componentes y sincronizado entre pestañas.
// Lo usan Mi lista, Mis plataformas y el seguimiento de series.
export function crearAlmacen(clave, inicial) {
    const oyentes = new Set();
    const leer = () => {
        try {
            return JSON.parse(localStorage.getItem(clave)) ?? inicial;
        } catch {
            return inicial;
        }
    };
    let valor = leer();
    const avisar = () => oyentes.forEach((o) => o());

    window.addEventListener("storage", (e) => {
        if (e.key !== clave) return;
        valor = leer();
        avisar();
    });

    return {
        get: () => valor,
        set: (nuevo) => {
            valor = nuevo;
            localStorage.setItem(clave, JSON.stringify(nuevo));
            avisar();
        },
        suscribir: (o) => {
            oyentes.add(o);
            return () => oyentes.delete(o);
        },
    };
}

export const useAlmacen = (almacen) => useSyncExternalStore(almacen.suscribir, almacen.get);
