import { crearAlmacen, useAlmacen } from "@/lib/almacen";

// Episodios vistos por serie: { [idSerie]: { vistos: ["1-3", ...], titulo, poster, fondo, actualizado } }.
// La clave de cada episodio es "temporada-episodio".
const almacen = crearAlmacen("argentmovies:seguimiento", {});

export const claveEpisodio = (temporada, episodio) => `${temporada}-${episodio}`;

export function useSeguimiento() {
    const todo = useAlmacen(almacen);

    // Reemplaza los vistos de una serie; si no queda ninguno, la serie deja de seguirse
    const guardar = (serie, vistos) => {
        const { [serie.id]: _anterior, ...resto } = todo;
        almacen.set(
            vistos.length
                ? { ...resto, [serie.id]: { vistos, titulo: serie.titulo, poster: serie.poster, fondo: serie.fondo, actualizado: Date.now() } }
                : resto,
        );
    };

    const vistosDe = (id) => new Set(todo[id]?.vistos ?? []);

    return {
        todo,
        vistosDe,
        alternar: (serie, temporada, episodio) => {
            const vistos = vistosDe(serie.id);
            const clave = claveEpisodio(temporada, episodio);
            if (vistos.has(clave)) vistos.delete(clave);
            else vistos.add(clave);
            guardar(serie, [...vistos]);
        },
        marcarTemporada: (serie, temporada, episodios, visto) => {
            const vistos = vistosDe(serie.id);
            episodios.forEach((e) => (visto ? vistos.add(claveEpisodio(temporada, e)) : vistos.delete(claveEpisodio(temporada, e))));
            guardar(serie, [...vistos]);
        },
    };
}
