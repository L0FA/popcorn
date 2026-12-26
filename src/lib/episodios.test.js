// Prueba de queSigue / etiquetaDe. Correr con: node src/lib/episodios.test.js
import assert from "node:assert/strict";
import { etiquetaDe, queSigue } from "./episodios.js";

const serie = { temporadas: [{ numero: 2, episodios: 3 }, { numero: 1, episodios: 2 }], ultimo: { temporada: 2, episodio: 2 }, proximo: { temporada: 2, episodio: 3, fecha: "2027-01-12" } };

// Sin ver nada: arranca por T1 E1 aunque las temporadas vengan desordenadas
assert.deepEqual(queSigue(serie, new Set()), { tipo: "siguiente", temporada: 1, episodio: 1 });
// Salteó un episodio: le toca el primero que le falta
assert.deepEqual(queSigue(serie, new Set(["1-1", "2-1"])), { tipo: "siguiente", temporada: 1, episodio: 2 });
// Vio todo lo emitido: el próximo episodio todavía no salió
assert.deepEqual(queSigue(serie, new Set(["1-1", "1-2", "2-1", "2-2"])), { tipo: "estreno", temporada: 2, episodio: 3, fecha: "2027-01-12" });
// Terminada y sin nada anunciado
assert.deepEqual(queSigue({ ...serie, ultimo: { temporada: 2, episodio: 3 }, proximo: null }, new Set(["1-1", "1-2", "2-1", "2-2", "2-3"])), { tipo: "al-dia" });
// Serie sin estrenar
assert.deepEqual(queSigue({ temporadas: [{ numero: 1, episodios: 8 }], ultimo: null, proximo: null }, new Set()), { tipo: "al-dia" });

assert.equal(etiquetaDe({ tipo: "siguiente", temporada: 2, episodio: 4 }), "Te toca T2 · E4");
assert.equal(etiquetaDe({ tipo: "estreno", temporada: 3, episodio: 1, fecha: "2027-03-05" }), "Temporada 3 el 5 de marzo");
assert.equal(etiquetaDe({ tipo: "estreno", temporada: 2, episodio: 3, fecha: "2027-01-12" }), "Nuevo episodio el 12 de enero");

console.log("episodios: ok");
