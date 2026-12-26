// Si el episodio t-e ya salió, según el último emitido que informa TMDB (null: la serie no se estrenó)
export const fueEmitido = (ultimo, t, e) => Boolean(ultimo) && (t < ultimo.temporada || (t === ultimo.temporada && e <= ultimo.episodio));

// Qué le toca ver a alguien de una serie, según lo que ya vio y lo que ya se emitió.
// serie: { temporadas: [{ numero, episodios }], ultimo: { temporada, episodio } | null, proximo: { temporada, episodio, fecha } | null }
// vistos: Set de claves "temporada-episodio"
// Devuelve { tipo: "siguiente", temporada, episodio } | { tipo: "estreno", temporada, episodio, fecha } | { tipo: "al-dia" }
export function queSigue(serie, vistos) {
    const { temporadas, ultimo, proximo } = serie;

    for (const { numero, episodios } of [...temporadas].sort((a, b) => a.numero - b.numero)) {
        for (let e = 1; e <= episodios; e++) {
            if (!fueEmitido(ultimo, numero, e)) break;
            if (!vistos.has(`${numero}-${e}`)) return { tipo: "siguiente", temporada: numero, episodio: e };
        }
    }
    if (proximo?.fecha) return { tipo: "estreno", ...proximo };
    return { tipo: "al-dia" };
}

const FECHA = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" });
// "2027-03-05" → "5 de marzo" (al mediodía, para que el huso horario no la corra un día)
export const diaYMes = (fecha) => FECHA.format(new Date(`${fecha}T12:00:00`));

// Texto corto para la tarjeta de "Seguir viendo"
export function etiquetaDe(sigue) {
    if (sigue.tipo === "siguiente") return `Te toca T${sigue.temporada} · E${sigue.episodio}`;
    if (sigue.tipo === "estreno") {
        // La fecha de TMDB es "AAAA-MM-DD"; al mediodía para que la zona horaria no la corra un día
        const fecha = FECHA.format(new Date(`${sigue.fecha}T12:00:00`));
        return sigue.episodio === 1 ? `Temporada ${sigue.temporada} el ${fecha}` : `Nuevo episodio el ${fecha}`;
    }
    return "Estás al día";
}
