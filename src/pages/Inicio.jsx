import { Link } from "react-router";
import { MonitorPlay } from "lucide-react";
import Hero from "@/components/Hero";
import Fila from "@/components/Fila";
import QueVeoHoy from "@/components/QueVeoHoy";
import { filas, filtroAcceso, seguirViendo } from "@/lib/tmdb";
import { useMisPlataformas } from "@/hooks/useMisPlataformas";
import { useSeguimiento } from "@/hooks/useSeguimiento";
import { useMiLista } from "@/hooks/useMiLista";

export default function Inicio() {
    const { ids, activo } = useMisPlataformas();
    // Con "solo lo que puedo ver" activo, las filas por género se limitan a las plataformas elegidas
    const acceso = activo ? filtroAcceso("mias", ids) : {};
    const sufijo = activo ? `-mias-${ids.join(".")}` : "";
    const { todo: seguidas } = useSeguimiento();
    // La clave cambia con cada episodio marcado, así la fila se recalcula
    const claveSeguidas = Object.entries(seguidas).map(([id, s]) => `${id}:${s.actualizado}`).join(",");
    // Recomendaciones: a partir de lo último que guardó y de la serie que miró más recientemente
    const { items: miLista, esta } = useMiLista();
    const [idSerie, serie] = Object.entries(seguidas).sort(([, a], [, b]) => b.actualizado - a.actualizado)[0] ?? [];
    const bases = [
        miLista[0] && { item: miLista[0], titulo: `Porque guardaste ${miLista[0].titulo}` },
        serie && !(miLista[0]?.tipo === "tv" && String(miLista[0].id) === idSerie) && { item: { id: Number(idSerie), tipo: "tv" }, titulo: `Porque estás viendo ${serie.titulo}` },
    ].filter(Boolean);
    const sinLoGuardado = (lista) => lista.filter((x) => !esta(x));

    return (
        <>
            <Hero />
            <div className="relative z-10 mt-4 flex flex-col gap-10 sm:gap-12">
                {claveSeguidas && <Fila titulo="Seguir viendo" bajada="El próximo episodio de las series que estás mirando" cargar={() => seguirViendo(seguidas)} clave={`seguir-${claveSeguidas}`} variante="paisaje" />}
                <Fila titulo="Tendencias de hoy" bajada="Lo que más se está viendo en este momento" cargar={filas.tendencias} clave="tendencias" />
                {ids.length > 0 ? (
                    <Fila titulo="En tus plataformas" bajada="Lo más visto que ya podés ver hoy" cargar={() => filas.enMisPlataformas(ids)} clave={`mis-plataformas-${ids.join(".")}`} verTodo="/peliculas?ver=mias" />
                ) : (
                    <InvitacionPlataformas />
                )}
                {bases.map(({ item, titulo }) => (
                    <Fila key={`${item.tipo}-${item.id}`} titulo={titulo} cargar={() => filas.porqueTeGusto(item).then(sinLoGuardado)} clave={`porque-${item.tipo}-${item.id}`} />
                ))}
                <QueVeoHoy />
                <Fila titulo="Gratis y legal" bajada="Sin suscripción, en plataformas oficiales" cargar={filas.gratisMezcla} clave="gratis-mezcla" verTodo="/gratis" />
                <Fila titulo="En cines de Argentina" cargar={filas.enCines} clave="en-cines" variante="paisaje" verTodo="/cines" />
                <Fila titulo="Series del momento" cargar={filas.seriesDelMomento} clave="series-momento" verTodo="/series" />
                <Fila titulo="Cine argentino" bajada="De Relatos salvajes para acá: lo más visto hecho en casa" cargar={() => filas.cineArgentino(acceso)} clave={`cine-argentino${sufijo}`} variante="paisaje" />
                <Fila titulo="Películas populares" cargar={filas.peliculasPopulares} clave="pelis-populares" verTodo="/peliculas" />
                <Fila titulo="Las mejor puntuadas" bajada="Clásicos que siguen arriba en la tabla" cargar={filas.mejorPuntuadas} clave="mejor-puntuadas" />
                <Fila titulo="Para reírse" cargar={() => filas.porGenero("movie", 35, acceso)} clave={`genero-movie-35${sufijo}`} />
                <Fila titulo="Para no dormir" cargar={() => filas.porGenero("movie", 27, acceso)} clave={`genero-movie-27${sufijo}`} />
                <Fila titulo="Animación" cargar={() => filas.porGenero("movie", 16, acceso)} clave={`genero-movie-16${sufijo}`} />
            </div>
        </>
    );
}

function InvitacionPlataformas() {
    return (
        <section className="px-5 sm:px-10 lg:px-14">
            <Link
                to="/plataformas"
                className="flex flex-col gap-4 rounded-3xl bg-card p-6 ring-1 ring-border transition-colors hover:ring-primary/60 sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
                <span className="flex items-start gap-4">
                    <MonitorPlay className="mt-1 size-7 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                        <span className="block font-display text-2xl font-bold">¿Qué plataformas tenés?</span>
                        <span className="mt-1 block text-muted-foreground">Marcalas y te mostramos solo lo que podés ver hoy.</span>
                    </span>
                </span>
                <span className="inline-flex h-11 shrink-0 items-center self-start rounded-full bg-primary px-5 font-semibold text-primary-foreground sm:self-auto">Elegir mis plataformas</span>
            </Link>
        </section>
    );
}
