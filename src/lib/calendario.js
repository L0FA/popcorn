// Fecha de hoy en formato YYYY-MM-DD, en el huso horario de quien mira
export const hoyISO = () => new Date().toLocaleDateString("sv");

// Agrupa eventos { fecha: "YYYY-MM-DD", ... } por día, de hoy en adelante y en orden
export function agruparPorDia(eventos, hoy = hoyISO()) {
    const dias = new Map();
    eventos
        .filter((e) => e.fecha && e.fecha >= hoy)
        .sort((a, b) => a.fecha.localeCompare(b.fecha))
        .forEach((e) => dias.set(e.fecha, [...(dias.get(e.fecha) ?? []), e]));
    return [...dias].map(([fecha, lista]) => ({ fecha, eventos: lista }));
}
