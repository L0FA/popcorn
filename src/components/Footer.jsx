import { Link } from "react-router";
import Logo from "@/components/Logo";

// Atribuciones obligatorias: TMDB (datos e imágenes) y JustWatch (dónde ver), según sus condiciones de uso.
export default function Footer() {
    return (
        <footer className="mt-20 border-t border-border px-5 py-10 text-sm text-muted-foreground sm:px-10 lg:px-14">
            <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
                <div className="flex max-w-sm flex-col gap-3">
                    <Logo />
                    <p>Películas y series con tráiler al pasar el cursor, sinopsis y dónde verlas en Argentina.</p>
                </div>
                <nav aria-label="Secciones" className="flex gap-10">
                    <ul className="flex flex-col gap-2">
                        <li><Link to="/" className="hover:text-foreground">Inicio</Link></li>
                        <li><Link to="/peliculas" className="hover:text-foreground">Películas</Link></li>
                        <li><Link to="/series" className="hover:text-foreground">Series</Link></li>
                        <li><Link to="/mi-lista" className="hover:text-foreground">Mi lista</Link></li>
                    </ul>
                </nav>
            </div>
            <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs">
                <p>
                    Datos e imágenes de{" "}
                    <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="text-foreground/80 underline-offset-2 hover:underline">
                        The Movie Database (TMDB)
                    </a>
                    . Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB. Información de dónde ver provista por{" "}
                    <a href="https://www.justwatch.com/ar" target="_blank" rel="noreferrer" className="text-foreground/80 underline-offset-2 hover:underline">
                        JustWatch
                    </a>
                    .
                </p>
                <p>© {new Date().getFullYear()} ArgentMovies. Hecho por LOFA.</p>
            </div>
        </footer>
    );
}
