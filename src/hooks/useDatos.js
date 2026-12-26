import { useEffect, useState } from "react";

// Pide datos con una función async y descarta la respuesta si el componente cambió de clave antes de que llegue.
// `clave` identifica el pedido (p. ej. "movie-550"): cuando cambia, vuelve a pedir.
export function useDatos(cargar, clave) {
    const [estado, setEstado] = useState({ clave: null, datos: null, error: null });

    useEffect(() => {
        let vigente = true;
        cargar()
            .then((datos) => vigente && setEstado({ clave, datos, error: null }))
            .catch((error) => vigente && setEstado({ clave, datos: null, error }));
        return () => {
            vigente = false;
        };
    }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps

    const listo = estado.clave === clave;
    return { datos: listo ? estado.datos : null, error: listo ? estado.error : null, cargando: !listo };
}
