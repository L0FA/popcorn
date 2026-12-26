// Exportar e importar los datos guardados en el navegador, para pasarlos de un dispositivo a otro.
// shortcut: archivo manual, reemplazarlo por la sincronización cuando existan las cuentas.

const esObjeto = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const esTitulo = (x) => esObjeto(x) && Number.isInteger(x.id) && (x.tipo === "movie" || x.tipo === "tv");

// Qué forma tiene que tener cada dato para aceptarlo
const FORMAS = {
    "argentmovies:mi-lista": (v) => Array.isArray(v) && v.every(esTitulo),
    "argentmovies:plataformas": (v) => esObjeto(v) && Array.isArray(v.ids) && v.ids.every(Number.isInteger) && typeof v.solo === "boolean",
    "argentmovies:seguimiento": (v) => esObjeto(v) && Object.values(v).every((s) => esObjeto(s) && Array.isArray(s.vistos) && s.vistos.every((k) => /^\d+-\d+$/.test(k))),
    "argentmovies:vistas": (v) => esObjeto(v) && Object.values(v).every(esTitulo),
    "argentmovies:tema": (v) => ["claro", "oscuro", "sistema"].includes(v),
};

export function exportar(almacenamiento = localStorage) {
    const datos = {};
    for (const clave of Object.keys(FORMAS)) {
        const crudo = almacenamiento.getItem(clave);
        if (crudo !== null) {
            try {
                datos[clave] = JSON.parse(crudo);
            } catch {
                // un valor roto no se exporta
            }
        }
    }
    return { app: "argenpelis", version: 1, exportado: new Date().toISOString(), datos };
}

// Devuelve los datos válidos del archivo; si no es un respaldo de ArgenPelis, tira un error con el motivo
export function validar(archivo) {
    if (!esObjeto(archivo) || archivo.app !== "argenpelis" || !esObjeto(archivo.datos)) throw new Error("El archivo no es un respaldo de ArgenPelis.");
    const validos = Object.fromEntries(Object.entries(archivo.datos).filter(([clave, valor]) => FORMAS[clave]?.(valor)));
    if (Object.keys(validos).length === 0) throw new Error("El respaldo no tiene datos que se puedan importar.");
    return validos;
}

export function importar(validos, almacenamiento = localStorage) {
    for (const [clave, valor] of Object.entries(validos)) almacenamiento.setItem(clave, JSON.stringify(valor));
}
