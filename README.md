# 🎬 ArgentMovies

Películas y series con el tráiler en movimiento apenas pasás el cursor, la sinopsis completa y **dónde verlas en Argentina**.
Antes se llamaba Popcorn y era una copia de IMDb; esta es su versión con identidad propia.

> Estado: **maqueta** en la rama `argentmovies`. Diseño, navegación y datos reales de TMDB; sin cuentas ni reproducción propia todavía.

## Qué tiene

- **Cartelera viva**: el inicio abre con los títulos en tendencia del día; cada uno pasa de su imagen a su tráiler sin sonido (con botón para escucharlo) y usa el logo oficial del título cuando existe.
- **Vista previa al pasar el cursor**: una línea del sol se llena mientras decidís y la tarjeta florece en un panel con un clip en movimiento, puntaje, géneros, “Ver tráiler”, “Mi lista” y “Ficha”. En celular, tocar la tarjeta abre la ficha.
- **Ficha**: tráiler de fondo, sinopsis, **dónde verla en Argentina** (suscripción, gratis, alquiler y compra, vía JustWatch), videos por tipo, reparto, temporadas y recomendaciones.
- **Cine argentino** con fila propia, estrenos **en cines de Argentina** y catálogo de películas y series con filtros por género y orden (quedan en la URL).
- **Buscador rápido** con `Ctrl/Cmd + K` y **Mi lista** guardada en el navegador.

## Diseño

- **Paleta**: noche azul (#0a0d16) en lugar de negro, **celeste** (#7cc0f5) para la interfaz y el **dorado del sol** (#f6b93b) para lo que importa (puntajes, ver tráiler).
- **Tipografía**: Bricolage Grotesque para títulos y marca; Onest para leer.
- **Logo**: un sol de dieciséis rayos, largos y cortos como el Sol de Mayo, con un botón de play en el centro.
- **Componentes**: shadcn/ui (Dialog, Command, Tabs, Tooltip, Skeleton) con los tokens de la marca; la ventana del tráiler toma la estructura de “Hero Video Dialog” (Magic UI, 21st.dev).

## Stack

React 19, Vite 8, Tailwind CSS 4, shadcn/ui (Radix), Motion, React Router 7 y la API de TMDB.

## Desarrollo

```bash
npm install
cp .env.example .env   # y completá VITE_TMDB_API_KEY (clave v3 de themoviedb.org)
npm run dev
npm run lint
npm run build
```

La app es estática: la clave de TMDB viaja al navegador. Usá una clave propia y no la subas al repo (`.env` está en `.gitignore`).

## Atribución

Datos e imágenes de [TMDB](https://www.themoviedb.org). Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB. Disponibilidad por plataforma provista por [JustWatch](https://www.justwatch.com/ar). Los tráileres se reproducen con el reproductor de YouTube.