import Hero from "@/components/Hero";
import Fila from "@/components/Fila";
import QueVeoHoy from "@/components/QueVeoHoy";
import { filas } from "@/lib/tmdb";

export default function Inicio() {
    return (
        <>
            <Hero />
            <div className="relative z-10 mt-4 flex flex-col gap-10 sm:gap-12">
                <Fila titulo="Tendencias de hoy" bajada="Lo que más se está viendo en este momento" cargar={filas.tendencias} clave="tendencias" />
                <QueVeoHoy />
                <Fila titulo="En cines de Argentina" cargar={filas.enCines} clave="en-cines" variante="paisaje" />
                <Fila titulo="Series del momento" cargar={filas.seriesDelMomento} clave="series-momento" verTodo="/series" />
                <Fila titulo="Cine argentino" bajada="De Relatos salvajes para acá: lo más visto hecho en casa" cargar={filas.cineArgentino} clave="cine-argentino" variante="paisaje" />
                <Fila titulo="Películas populares" cargar={filas.peliculasPopulares} clave="pelis-populares" verTodo="/peliculas" />
                <Fila titulo="Las mejor puntuadas" bajada="Clásicos que siguen arriba en la tabla" cargar={filas.mejorPuntuadas} clave="mejor-puntuadas" />
                <Fila titulo="Para reírse" cargar={() => filas.porGenero("movie", 35)} clave="genero-movie-35" />
                <Fila titulo="Para no dormir" cargar={() => filas.porGenero("movie", 27)} clave="genero-movie-27" />
                <Fila titulo="Animación" cargar={() => filas.porGenero("movie", 16)} clave="genero-movie-16" />
            </div>
        </>
    );
}
