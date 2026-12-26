import Fila from "@/components/Fila";
import { filas } from "@/lib/tmdb";

// Cartelera de Argentina: lo que está en salas y lo que se estrena en las próximas semanas
export default function Cines() {
    return (
        <div className="pt-24 md:pt-28">
            <header className="mb-10 max-w-2xl px-5 sm:px-10 lg:px-14">
                <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">En cines</h1>
                <p className="mt-3 text-lg text-muted-foreground">Las películas que están hoy en las salas de Argentina y las que llegan pronto. Los horarios y las entradas están en la web de cada cine.</p>
            </header>
            <div className="flex flex-col gap-10 sm:gap-12">
                <Fila titulo="En cartelera" cargar={filas.enCines} clave="en-cines" variante="paisaje" />
                <Fila titulo="Próximos estrenos" bajada="Con la fecha en que llegan a las salas" cargar={filas.proximosEstrenos} clave="proximos-estrenos" variante="paisaje" />
            </div>
        </div>
    );
}
