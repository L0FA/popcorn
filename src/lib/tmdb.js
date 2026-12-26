// ============================================
// 🎬 TMDB — datos de películas y series
// ============================================
// Textos en español latino (es-MX, el más cercano a cómo se habla acá) y región AR para estrenos y
// "dónde verla". Cada respuesta queda en memoria: volver a una fila o a una ficha no repite pedidos.

import { diaYMes, etiquetaDe, queSigue } from "./episodios.js";
import { hoyISO } from "./calendario.js";

const BASE = "https://api.themoviedb.org/3";
const CLAVE = import.meta.env.VITE_TMDB_API_KEY;
export const IDIOMA = "es-MX";
export const REGION = "AR";

const cache = new Map();
const PAISES = new Intl.DisplayNames(["es"], { type: "region" });

export async function tmdb(ruta, params = {}) {
    // Un parámetro vacío se omite (p. ej. language: "" para traer videos de todos los idiomas)
    const query = new URLSearchParams(Object.entries({ api_key: CLAVE, language: IDIOMA, ...params }).filter(([, v]) => v !== ""));
    const url = `${BASE}${ruta}?${query}`;
    if (!cache.has(url)) {
        cache.set(
            url,
            fetch(url).then(async (r) => {
                if (!r.ok) throw new Error(`TMDB ${r.status}`);
                return r.json();
            }).catch((e) => {
                cache.delete(url); // un error no queda guardado: el próximo intento vuelve a pedir
                throw e;
            }),
        );
    }
    return cache.get(url);
}

export const hayClave = Boolean(CLAVE);

// Imágenes: tamaños de TMDB (w342 póster en filas, w780 para vistas previas, original para el hero)
export const imagen = (ruta, tamaño = "w500") => (ruta ? `https://image.tmdb.org/t/p/${tamaño}${ruta}` : null);

// Normaliza película y serie a una forma común para las tarjetas
export function normalizar(item, tipoForzado) {
    const tipo = tipoForzado ?? item.media_type ?? (item.first_air_date !== undefined ? "tv" : "movie");
    const fecha = item.release_date || item.first_air_date || "";
    return {
        id: item.id,
        tipo,
        titulo: item.title || item.name || "",
        original: item.original_title || item.original_name || "",
        poster: item.poster_path,
        fondo: item.backdrop_path,
        sinopsis: item.overview,
        anio: fecha.slice(0, 4),
        puntaje: item.vote_average ? Math.round(item.vote_average * 10) / 10 : null,
        generos: item.genre_ids ?? item.genres?.map((g) => g.id) ?? [],
    };
}

const lista = (ruta, params, tipo) =>
    tmdb(ruta, params).then((d) => d.results.filter((r) => (r.poster_path || r.backdrop_path) && r.media_type !== "person").map((r) => normalizar(r, tipo)));

// ---------- Dónde verla en Argentina (datos de JustWatch vía TMDB) ----------

// Plataformas de suscripción más usadas en Argentina, en el orden en que se muestran
const PLATAFORMAS = [8, 119, 337, 1899, 531, 350, 167, 339, 467, 11, 283, 457];
// Servicios gratuitos y legales con catálogo grande en Argentina (TMDB llama "CINE" a Cine.Ar Play)
export const GRATUITAS = [
    [491, "Cine.Ar Play", "El catálogo de cine argentino del INCAA, gratis"],
    [300, "Pluto TV", "Gratis con anuncios"],
    [538, "Plex", "Gratis con anuncios"],
];

// Logos y nombres de las plataformas: se piden a TMDB una sola vez
export async function plataformas() {
    const [peliculas, series] = await Promise.all([tmdb("/watch/providers/movie", { watch_region: REGION }), tmdb("/watch/providers/tv", { watch_region: REGION })]);
    const porId = new Map([...peliculas.results, ...series.results].map((p) => [p.provider_id, p]));
    return PLATAFORMAS.map((id) => porId.get(id))
        .filter(Boolean)
        .map((p) => ({ id: p.provider_id, nombre: p.provider_name, logo: p.logo_path }));
}

// Parámetros de /discover según dónde se puede ver: en mis plataformas (suscripción o gratis) o gratis para todos
export function filtroAcceso(ver, mias = []) {
    if (ver === "gratis") return { watch_region: REGION, with_watch_monetization_types: "free|ads" };
    if (ver === "mias" && mias.length) return { watch_region: REGION, with_watch_providers: mias.join("|"), with_watch_monetization_types: "flatrate|free|ads" };
    return {};
}

const descubrir = (tipo, params) => lista(`/discover/${tipo}`, { sort_by: "popularity.desc", ...params }, tipo);

// Intercala películas y series en una sola fila
const mezclar = async (a, b) => {
    const [x, y] = await Promise.all([a, b]);
    return Array.from({ length: Math.max(x.length, y.length) }, (_, i) => [x[i], y[i]]).flat().filter(Boolean);
};

export const filas = {
    tendencias: () => lista("/trending/all/day"),
    peliculasPopulares: () => lista("/movie/popular", { region: REGION }, "movie"),
    enCines: () => lista("/movie/now_playing", { region: REGION }, "movie"),
    // Próximos estrenos en salas de Argentina, con la fecha en la tarjeta
    proximosEstrenos: () =>
        tmdb("/movie/upcoming", { region: REGION }).then((d) =>
            d.results
                .filter((r) => r.poster_path && r.release_date >= hoyISO())
                .sort((a, b) => a.release_date.localeCompare(b.release_date))
                .map((r) => ({ ...normalizar(r, "movie"), etiqueta: `Se estrena el ${diaYMes(r.release_date)}` })),
        ),
    // Recomendaciones a partir de un título que la persona guardó o está viendo
    porqueTeGusto: (item) => lista(`/${item.tipo}/${item.id}/recommendations`, {}, item.tipo),
    // Las películas de una saga, en el orden en que se estrenaron (las que no tienen fecha, al final)
    saga: (id) =>
        tmdb(`/collection/${id}`).then((d) =>
            (d.parts ?? [])
                .filter((p) => p.poster_path)
                .sort((a, b) => (a.release_date || "9999").localeCompare(b.release_date || "9999"))
                .map((p) => normalizar(p, "movie")),
        ),
    seriesDelMomento: () => lista("/trending/tv/week", {}, "tv"),
    mejorPuntuadas: () => lista("/movie/top_rated", {}, "movie"),
    cineArgentino: (acceso = {}) => descubrir("movie", { with_origin_country: "AR", "vote_count.gte": 30, ...acceso }),
    porGenero: (tipo, genero, acceso = {}) => descubrir(tipo, { with_genres: genero, "vote_count.gte": 100, ...acceso }),
    // Lo más visto que está en las plataformas que eligió la persona, películas y series juntas
    enMisPlataformas: (mias) => {
        const acceso = filtroAcceso("mias", mias);
        return mezclar(descubrir("movie", { "vote_count.gte": 50, ...acceso }), descubrir("tv", { "vote_count.gte": 50, ...acceso }));
    },
    gratis: (tipo) => descubrir(tipo, { "vote_count.gte": tipo === "tv" ? 50 : 150, ...filtroAcceso("gratis") }),
    gratisMezcla: () => mezclar(filas.gratis("movie"), filas.gratis("tv")),
    enServicio: (id) => mezclar(descubrir("movie", { watch_region: REGION, with_watch_providers: id }), descubrir("tv", { watch_region: REGION, with_watch_providers: id })),
};

export const GENEROS = {
    movie: [
        [28, "Acción"], [12, "Aventura"], [16, "Animación"], [35, "Comedia"], [80, "Crimen"], [99, "Documental"],
        [18, "Drama"], [14, "Fantasía"], [27, "Terror"], [9648, "Misterio"], [10749, "Romance"], [878, "Ciencia ficción"], [53, "Suspenso"],
    ],
    tv: [
        [10759, "Acción y aventura"], [16, "Animación"], [35, "Comedia"], [80, "Crimen"], [99, "Documental"], [18, "Drama"],
        [10765, "Ciencia ficción y fantasía"], [9648, "Misterio"], [10764, "Reality"], [10768, "Bélicas y políticas"],
    ],
};
const NOMBRE_GENERO = new Map([...GENEROS.movie, ...GENEROS.tv, [10751, "Familia"], [36, "Historia"], [10402, "Música"], [10752, "Bélica"], [37, "Western"], [10762, "Infantil"]]);
export const nombreGenero = (id) => NOMBRE_GENERO.get(id);

// Videos: primero tráileres oficiales en español, después en inglés; los clips y teasers sirven para la vista previa
export async function videos(tipo, id) {
    const d = await tmdb(`/${tipo}/${id}/videos`, { include_video_language: "es,en,null", language: "" });
    return ordenarVideos(d.results);
}

export function ordenarVideos(lista = []) {
    const peso = (v) => (v.type === "Trailer" ? 0 : v.type === "Teaser" ? 1 : v.type === "Clip" ? 2 : 3) + (v.iso_639_1 === "es" ? 0 : 0.5) - (v.official ? 0.25 : 0);
    return lista.filter((v) => v.site === "YouTube" && v.key).sort((a, b) => peso(a) - peso(b));
}

// Ficha completa en un solo pedido: videos, reparto, similares, proveedores y clasificación
export async function ficha(tipo, id) {
    const extra = tipo === "movie" ? "release_dates" : "content_ratings";
    const d = await tmdb(`/${tipo}/${id}`, {
        append_to_response: `videos,credits,similar,recommendations,watch/providers,${extra}`,
        include_video_language: "es,en,null",
    });
    const proveedores = d["watch/providers"]?.results?.[REGION] ?? null;
    const clasificacion =
        tipo === "movie"
            ? d.release_dates?.results?.find((r) => r.iso_3166_1 === REGION)?.release_dates?.find((x) => x.certification)?.certification
            : d.content_ratings?.results?.find((r) => r.iso_3166_1 === REGION)?.rating;
    const parecidos = [...(d.recommendations?.results ?? []), ...(d.similar?.results ?? [])]
        .filter((r, i, arr) => r.poster_path && arr.findIndex((x) => x.id === r.id) === i)
        .slice(0, 18)
        .map((r) => normalizar(r, tipo));
    return {
        ...normalizar(d, tipo),
        // TMDB no traduce algunos géneros de series ("Sci-Fi & Fantasy"): se usa el nombre propio cuando lo hay
        generos: (d.genres ?? []).map((g) => ({ id: g.id, name: nombreGenero(g.id) ?? g.name })),
        duracion: d.runtime ?? d.episode_run_time?.[0] ?? null,
        temporadas: d.number_of_seasons ?? null,
        episodios: d.number_of_episodes ?? null,
        temporadasLista: (d.seasons ?? []).filter((s) => s.season_number > 0),
        ...(tipo === "tv" && { emision: emisionDe(d) }),
        lema: d.tagline,
        estado: d.status,
        creadores: d.created_by?.map((c) => ({ id: c.id, nombre: c.name })) ?? [],
        direccion: d.credits?.crew?.filter((c) => c.job === "Director").map((c) => ({ id: c.id, nombre: c.name })) ?? [],
        coleccion: d.belongs_to_collection ? { id: d.belongs_to_collection.id, nombre: d.belongs_to_collection.name } : null,
        reparto: (d.credits?.cast ?? []).slice(0, 16),
        videos: ordenarVideos(d.videos?.results),
        proveedores,
        clasificacion: clasificacion || null,
        parecidos,
        idiomaOriginal: d.original_language,
        paises: (d.production_countries?.map((p) => p.iso_3166_1) ?? d.origin_country ?? []).map((c) => PAISES.of(c)),
    };
}

// ---------- Seguimiento de series ----------

// Lo que hace falta para saber qué episodio sigue: temporadas, último emitido y próximo anunciado
const episodioDe = (x) => (x ? { temporada: x.season_number, episodio: x.episode_number, fecha: x.air_date } : null);
const emisionDe = (d) => ({
    temporadas: (d.seasons ?? []).filter((s) => s.season_number > 0).map((s) => ({ numero: s.season_number, episodios: s.episode_count })),
    ultimo: episodioDe(d.last_episode_to_air),
    proximo: episodioDe(d.next_episode_to_air),
});

export const temporada = (id, numero) => tmdb(`/tv/${id}/season/${numero}`).then((d) => d.episodes ?? []);

// "Seguir viendo": las series que la persona sigue, con lo que le toca, de la más reciente a la más vieja.
// Las que ya terminó (sin nada anunciado) no aparecen.
export async function seguirViendo(seguidas) {
    const ordenadas = Object.entries(seguidas).sort(([, a], [, b]) => b.actualizado - a.actualizado);
    const filas = await Promise.all(
        ordenadas.map(async ([id, s]) => {
            const d = await tmdb(`/tv/${id}`).catch(() => null);
            if (!d) return null;
            const sigue = queSigue(emisionDe(d), new Set(s.vistos));
            return sigue.tipo === "al-dia" ? null : { ...normalizar(d, "tv"), etiqueta: etiquetaDe(sigue) };
        }),
    );
    return filas.filter(Boolean);
}

export const buscar = (texto) =>
    tmdb("/search/multi", { query: texto, include_adult: "false" }).then((d) =>
        d.results.filter((r) => (r.media_type === "movie" || r.media_type === "tv") && (r.poster_path || r.backdrop_path)).slice(0, 12).map((r) => normalizar(r)),
    );

// ---------- Personas ----------

// Datos y filmografía de un actor, directora o guionista. Si no hay biografía en español, se usa la de inglés.
export async function persona(id) {
    const d = await tmdb(`/person/${id}`, { append_to_response: "combined_credits" });
    const bio = d.biography || (await tmdb(`/person/${id}`, { language: "en-US" }).catch(() => ({}))).biography || "";
    const { cast = [], crew = [] } = d.combined_credits ?? {};
    const vistos = new Map();
    // Un mismo título puede aparecer como actuación y como dirección: se juntan los papeles
    for (const c of [...cast, ...crew.filter((c) => ["Director", "Screenplay", "Writer", "Creator"].includes(c.job))]) {
        if ((c.media_type !== "movie" && c.media_type !== "tv") || !(c.poster_path || c.backdrop_path)) continue;
        // En series, los "Self" de programas de entrevistas llenan la lista sin aportar
        if (c.media_type === "tv" && /^(self|himself|herself)$/i.test(c.character ?? "")) continue;
        const clave = `${c.media_type}-${c.id}`;
        const papel = c.character || { Director: "Dirección", Screenplay: "Guion", Writer: "Guion", Creator: "Creación" }[c.job];
        const previo = vistos.get(clave);
        if (previo) {
            if (papel && !previo.papeles.includes(papel)) previo.papeles.push(papel);
        } else vistos.set(clave, { ...normalizar(c, c.media_type), papeles: papel ? [papel] : [], popularidad: c.popularity ?? 0, votos: c.vote_count ?? 0, fecha: c.release_date || c.first_air_date || "" });
    }
    return {
        id: d.id,
        nombre: d.name,
        foto: d.profile_path,
        bio,
        oficio: { Acting: "Actuación", Directing: "Dirección", Writing: "Guion", Production: "Producción", Creator: "Creación" }[d.known_for_department] ?? d.known_for_department,
        nacimiento: d.birthday,
        lugar: d.place_of_birth,
        muerte: d.deathday,
        creditos: [...vistos.values()],
    };
}

// ---------- Calendario ----------

// Lo que viene de las series que la persona sigue o guardó, y de las películas de Mi lista que todavía no se estrenaron
export async function calendario(seguidas, miLista) {
    const hoy = hoyISO();
    const series = [...new Set([...Object.keys(seguidas).map(Number), ...miLista.filter((x) => x.tipo === "tv").map((x) => x.id)])];
    const peliculas = miLista.filter((x) => x.tipo === "movie");

    const deSeries = series.map(async (id) => {
        const d = await tmdb(`/tv/${id}`).catch(() => null);
        const proximo = d?.next_episode_to_air;
        if (!proximo) return [];
        const item = normalizar(d, "tv");
        // Toda la temporada que está en emisión, no solo el próximo episodio
        const episodios = await temporada(id, proximo.season_number).catch(() => [proximo]);
        return episodios
            .filter((e) => e.air_date >= hoy)
            .map((e) => ({ fecha: e.air_date, item, detalle: `T${e.season_number} · E${e.episode_number}${e.name && !/^Episod/i.test(e.name) ? ` · ${e.name}` : ""}` }));
    });

    const dePeliculas = peliculas.map(async ({ id }) => {
        const d = await tmdb(`/movie/${id}`, { append_to_response: "release_dates" }).catch(() => null);
        if (!d) return [];
        // Primero la fecha de estreno en Argentina; si no la hay, la general
        const local = d.release_dates?.results?.find((r) => r.iso_3166_1 === REGION)?.release_dates?.map((x) => x.release_date.slice(0, 10)).sort()[0];
        const fecha = local || d.release_date;
        return fecha >= hoy ? [{ fecha, item: normalizar(d, "movie"), detalle: local ? "Estreno en Argentina" : "Estreno" }] : [];
    });

    return (await Promise.all([...deSeries, ...dePeliculas])).flat();
}