// Filtros avanzados del catálogo: de los valores de la URL a los parámetros de /discover de TMDB.

export const DECADAS = [
    ["2020", "2020 en adelante"],
    ["2010", "Años 2010"],
    ["2000", "Años 2000"],
    ["1990", "Años 90"],
    ["1980", "Años 80"],
    ["antes", "Antes de 1980"],
];

export const PUNTAJES = [
    ["6", "6 o más"],
    ["7", "7 o más"],
    ["8", "8 o más"],
];

// En series la duración es la de cada episodio
export const DURACIONES = {
    movie: [
        ["corta", "Menos de 90 min"],
        ["media", "De 90 a 120 min"],
        ["larga", "Más de 2 horas"],
    ],
    tv: [
        ["corta", "Episodios de menos de 30 min"],
        ["media", "Episodios de 30 a 60 min"],
        ["larga", "Episodios de más de 1 hora"],
    ],
};
const MINUTOS = { movie: { corta: [0, 89], media: [90, 120], larga: [121, 0] }, tv: { corta: [0, 29], media: [30, 60], larga: [61, 0] } };

export const IDIOMAS_ORIGINALES = [
    ["es", "Español"],
    ["en", "Inglés"],
    ["ja", "Japonés"],
    ["ko", "Coreano"],
    ["fr", "Francés"],
    ["it", "Italiano"],
    ["pt", "Portugués"],
    ["de", "Alemán"],
];

export const CLAVES_AVANZADAS = ["decada", "puntaje", "duracion", "idioma"];

export function filtrosAvanzados({ decada, puntaje, duracion, idioma }, tipo) {
    const fecha = tipo === "tv" ? "first_air_date" : "primary_release_date";
    const p = {};
    if (decada === "antes") p[`${fecha}.lte`] = "1979-12-31";
    else if (/^\d{4}$/.test(decada ?? "")) {
        p[`${fecha}.gte`] = `${decada}-01-01`;
        if (decada !== "2020") p[`${fecha}.lte`] = `${Number(decada) + 9}-12-31`;
    }
    if (PUNTAJES.some(([v]) => v === puntaje)) p["vote_average.gte"] = puntaje;
    const minutos = MINUTOS[tipo]?.[duracion];
    if (minutos) {
        if (minutos[0]) p["with_runtime.gte"] = String(minutos[0]);
        if (minutos[1]) p["with_runtime.lte"] = String(minutos[1]);
    }
    if (IDIOMAS_ORIGINALES.some(([v]) => v === idioma)) p.with_original_language = idioma;
    return p;
}
