// Prueba de filtros del catálogo, calendario y respaldo. Correr con: node src/lib/extras.test.js
import assert from "node:assert/strict";
import { filtrosAvanzados } from "./filtros.js";
import { agruparPorDia } from "./calendario.js";
import { exportar, importar, validar } from "./respaldo.js";

// Filtros
assert.deepEqual(filtrosAvanzados({}, "movie"), {});
assert.deepEqual(filtrosAvanzados({ decada: "1990", puntaje: "7", duracion: "corta", idioma: "es" }, "movie"), {
    "primary_release_date.gte": "1990-01-01",
    "primary_release_date.lte": "1999-12-31",
    "vote_average.gte": "7",
    "with_runtime.lte": "89",
    with_original_language: "es",
});
assert.deepEqual(filtrosAvanzados({ decada: "2020", duracion: "larga" }, "tv"), { "first_air_date.gte": "2020-01-01", "with_runtime.gte": "61" });
assert.deepEqual(filtrosAvanzados({ decada: "antes" }, "tv"), { "first_air_date.lte": "1979-12-31" });
// Valores que no son de la lista (URL editada a mano) se ignoran
assert.deepEqual(filtrosAvanzados({ decada: "x';", puntaje: "11", duracion: "eterna", idioma: "zz" }, "movie"), {});

// Calendario: descarta lo pasado, ordena y agrupa por día
const dias = agruparPorDia(
    [
        { fecha: "2027-01-03", t: "b" },
        { fecha: "2026-12-01", t: "viejo" },
        { fecha: "2027-01-01", t: "a" },
        { fecha: "2027-01-03", t: "c" },
        { fecha: null, t: "sin fecha" },
    ],
    "2026-12-26",
);
assert.deepEqual(dias.map((d) => [d.fecha, d.eventos.map((e) => e.t)]), [["2027-01-01", ["a"]], ["2027-01-03", ["b", "c"]]]);

// Respaldo: ida y vuelta, y rechazo de lo que no tiene la forma esperada
const memoria = (inicial = {}) => {
    const m = new Map(Object.entries(inicial));
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), m };
};
const origen = memoria({
    "argentmovies:mi-lista": JSON.stringify([{ id: 550, tipo: "movie", titulo: "El club de la pelea" }]),
    "argentmovies:plataformas": JSON.stringify({ ids: [8], solo: true }),
    "otra-app": "no se exporta",
});
const archivo = exportar(origen);
assert.deepEqual(Object.keys(archivo.datos), ["argentmovies:mi-lista", "argentmovies:plataformas"]);
const destino = memoria();
importar(validar(JSON.parse(JSON.stringify(archivo))), destino);
assert.equal(destino.getItem("argentmovies:plataformas"), '{"ids":[8],"solo":true}');
assert.throws(() => validar({ app: "otra" }), /no es un respaldo/);
assert.throws(() => validar({ app: "argenpelis", datos: { "argentmovies:mi-lista": [{ id: "x" }], "argentmovies:vistas": "rojo" } }), /no tiene datos/);
// Lo válido entra aunque otra parte venga rota
assert.deepEqual(Object.keys(validar({ app: "argenpelis", datos: { "argentmovies:plataformas": { ids: [8], solo: true }, "argentmovies:vistas": "roto" } })), ["argentmovies:plataformas"]);

console.log("extras: ok");
