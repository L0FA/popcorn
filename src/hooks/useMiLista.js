import { crearAlmacen, useAlmacen } from "@/lib/almacen";

// "Mi lista": guardada en el navegador y compartida por todos los componentes (y entre pestañas).
const almacen = crearAlmacen("argentmovies:mi-lista", []);

export function useMiLista() {
    const items = useAlmacen(almacen);
    const esta = (item) => items.some((x) => x.id === item.id && x.tipo === item.tipo);
    const alternar = (item) => {
        if (esta(item)) almacen.set(items.filter((x) => !(x.id === item.id && x.tipo === item.tipo)));
        else almacen.set([{ id: item.id, tipo: item.tipo, titulo: item.titulo, poster: item.poster, fondo: item.fondo, anio: item.anio, puntaje: item.puntaje, generos: (item.generos ?? []).map((g) => g.id ?? g) }, ...items]);
    };
    return { items, esta, alternar };
}
