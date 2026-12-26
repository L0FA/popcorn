import Fila from "@/components/Fila";
import { filas, filtroAcceso, GRATUITAS } from "@/lib/tmdb";

// Gratis y legal: lo que se puede ver en Argentina sin pagar, en servicios gratuitos o con anuncios.
// Cada título lleva a su ficha, donde está el link directo a la plataforma.
export default function Gratis() {
    return (
        <div className="pt-24 md:pt-28">
            <header className="mb-10 max-w-2xl px-5 sm:px-10 lg:px-14">
                <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Gratis y legal</h1>
                <p className="mt-3 text-lg text-muted-foreground">
                    Películas y series que podés ver hoy en Argentina sin pagar, en plataformas oficiales. Algunas tienen anuncios; en la ficha de cada una está el link para verla.
                </p>
            </header>
            <div className="flex flex-col gap-10 sm:gap-12">
                <Fila titulo="Películas gratis" bajada="Las más vistas, sin suscripción" cargar={() => filas.gratis("movie")} clave="gratis-movie" />
                <Fila titulo="Series gratis" cargar={() => filas.gratis("tv")} clave="gratis-tv" />
                <Fila titulo="Cine argentino gratis" cargar={() => filas.cineArgentino(filtroAcceso("gratis"))} clave="gratis-cine-argentino" variante="paisaje" />
                {GRATUITAS.map(([id, nombre, bajada]) => (
                    <Fila key={id} titulo={`En ${nombre}`} bajada={bajada} cargar={() => filas.enServicio(id)} clave={`servicio-${id}`} />
                ))}
            </div>
        </div>
    );
}
