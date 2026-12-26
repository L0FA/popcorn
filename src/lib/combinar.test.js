// Prueba de combinar (datos del dispositivo + datos de la cuenta). Correr con: node src/lib/combinar.test.js
import assert from "node:assert/strict";
import { combinar } from "./combinar.js";

const a = { id: 1, tipo: "movie" }, b = { id: 2, tipo: "tv" }, c = { id: 1, tipo: "tv" };
// Mi lista: lo solo local va adelante, sin duplicar; misma id con distinto tipo son títulos distintos
assert.deepEqual(combinar("argentmovies:mi-lista", [c, a], [a, b]), [c, a, b]);
// Falta un lado: queda el otro
assert.deepEqual(combinar("argentmovies:mi-lista", undefined, [a]), [a]);
assert.equal(combinar("argentmovies:vistas", undefined, undefined), undefined);
// Vistas: gana la marcada más tarde
assert.deepEqual(combinar("argentmovies:vistas", { "movie-1": { ...a, mio: 5, fecha: 20 } }, { "movie-1": { ...a, mio: 2, fecha: 10 }, "tv-2": { ...b, fecha: 5 } }), {
    "movie-1": { ...a, mio: 5, fecha: 20 },
    "tv-2": { ...b, fecha: 5 },
});
// Seguimiento: se suman los episodios
const s = combinar("argentmovies:seguimiento", { 9: { vistos: ["1-1", "1-2"], titulo: "X", actualizado: 5 } }, { 9: { vistos: ["1-2", "1-3"], titulo: "X", actualizado: 8 } });
assert.deepEqual(s[9].vistos.sort(), ["1-1", "1-2", "1-3"]);
assert.equal(s[9].actualizado, 8);
// Plataformas: unión; "solo" de la cuenta si allá había elegidas
assert.deepEqual(combinar("argentmovies:plataformas", { ids: [8, 337], solo: false }, { ids: [8], solo: true }), { ids: [8, 337], solo: true });
assert.deepEqual(combinar("argentmovies:plataformas", { ids: [8], solo: false }, { ids: [], solo: true }), { ids: [8], solo: false });

console.log("combinar: ok");
