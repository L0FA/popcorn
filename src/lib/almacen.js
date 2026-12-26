import { useSyncExternalStore } from "react";

// Todos los almacenes creados, por clave: la sincronización con la cuenta los recorre
export const almacenes = new Map();
// Lo llama la sincronización con la cuenta cada vez que un dato cambia en este dispositivo
let alCambiar = null;
export const setAlCambiar = (fn) => (alCambiar = fn);

// Un valor guardado en el navegador, compartido por todos los componentes y sincronizado entre pestañas.
// Lo usan Mi lista, Mis plataformas, las vistas y el seguimiento de series.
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

    // remoto: el valor llegó de la cuenta, no hay que volver a mandarlo
    const guardar = (nuevo, remoto = false) => {
        valor = nuevo;
        localStorage.setItem(clave, JSON.stringify(nuevo));
        avisar();
        if (!remoto) alCambiar?.(clave, nuevo);
    };

    const almacen = {
        // Si nunca se guardó nada, para la sincronización no hay dato local
        guardado: () => localStorage.getItem(clave) !== null,
        get: () => valor,
        set: (nuevo) => guardar(nuevo),
        setRemoto: (nuevo) => guardar(nuevo, true),
        suscribir: (o) => {
            oyentes.add(o);
            return () => oyentes.delete(o);
        },
    };
    almacenes.set(clave, almacen);
    return almacen;
}

export const useAlmacen = (almacen) => useSyncExternalStore(almacen.suscribir, almacen.get);
