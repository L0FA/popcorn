import { crearAlmacen, useAlmacen } from "@/lib/almacen";

// Las plataformas que tiene la persona (ids de TMDB) y si quiere ver solo lo que está en ellas.
const almacen = crearAlmacen("argentmovies:plataformas", { ids: [], solo: true });

export function useMisPlataformas() {
    const { ids, solo } = useAlmacen(almacen);
    return {
        ids,
        solo,
        // El filtro se aplica solo si eligió al menos una plataforma
        activo: solo && ids.length > 0,
        alternar: (id) => almacen.set({ ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id], solo }),
        setSolo: (valor) => almacen.set({ ids, solo: valor }),
    };
}
