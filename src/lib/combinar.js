// Al iniciar sesión se juntan los datos de este dispositivo con los de la cuenta, sin perder nada de ninguno.

const claveTitulo = (x) => `${x.tipo}-${x.id}`;

const REGLAS = {
    // Lo guardado solo en este dispositivo va primero (es lo más reciente), después lo de la cuenta
    "argentmovies:mi-lista": (local, remoto) => {
        const enRemoto = new Set(remoto.map(claveTitulo));
        return [...local.filter((x) => !enRemoto.has(claveTitulo(x))), ...remoto];
    },
    // Si la misma película está en los dos, gana la marcada más tarde
    "argentmovies:vistas": (local, remoto) => {
        const r = { ...remoto };
        for (const [k, v] of Object.entries(local)) if (!r[k] || (v.fecha ?? 0) > (r[k].fecha ?? 0)) r[k] = v;
        return r;
    },
    // Por serie se suman los episodios vistos en cualquiera de los dos
    "argentmovies:seguimiento": (local, remoto) => {
        const r = { ...remoto };
        for (const [id, s] of Object.entries(local)) {
            const o = r[id];
            r[id] = o
                ? { ...(s.actualizado > o.actualizado ? s : o), vistos: [...new Set([...o.vistos, ...s.vistos])], actualizado: Math.max(s.actualizado ?? 0, o.actualizado ?? 0) }
                : s;
        }
        return r;
    },
    "argentmovies:plataformas": (local, remoto) => ({ ids: [...new Set([...remoto.ids, ...local.ids])], solo: remoto.ids.length ? remoto.solo : local.solo }),
};

// local/remoto pueden faltar (undefined); devuelve undefined si no hay nada en ninguno
export function combinar(clave, local, remoto) {
    if (remoto === undefined) return local;
    if (local === undefined) return remoto;
    return (REGLAS[clave] ?? ((_, r) => r))(local, remoto);
}
