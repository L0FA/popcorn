import { crearAlmacen, useAlmacen } from "@/lib/almacen";

// Películas que la persona ya vio, con su puntaje propio (1 a 5, o null):
// { "movie-550": { id, tipo, titulo, poster, fondo, anio, puntaje, generos, mio, fecha } }
const almacen = crearAlmacen("argentmovies:vistas", {});
const claveDe = (item) => `${item.tipo}-${item.id}`;

export function useVistas() {
    const todo = useAlmacen(almacen);
    const de = (item) => todo[claveDe(item)] ?? null;

    return {
        // De la última vista a la primera
        lista: Object.values(todo).sort((a, b) => b.fecha - a.fecha),
        de,
        alternar: (item) => {
            const { [claveDe(item)]: previa, ...resto } = todo;
            almacen.set(
                previa
                    ? resto
                    : {
                          ...todo,
                          [claveDe(item)]: { id: item.id, tipo: item.tipo, titulo: item.titulo, poster: item.poster, fondo: item.fondo, anio: item.anio, puntaje: item.puntaje, generos: (item.generos ?? []).map((g) => g.id ?? g), mio: null, fecha: Date.now() },
                      },
            );
        },
        // Tocar la misma estrella otra vez borra el puntaje
        puntuar: (item, mio) => {
            const previa = de(item);
            if (previa) almacen.set({ ...todo, [claveDe(item)]: { ...previa, mio: previa.mio === mio ? null : mio } });
        },
    };
}
