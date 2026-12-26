import { Link } from "react-router";
import { CalendarDays } from "lucide-react";
import { calendario, imagen } from "@/lib/tmdb";
import { agruparPorDia, hoyISO } from "@/lib/calendario";
import { useDatos } from "@/hooks/useDatos";
import { useMiLista } from "@/hooks/useMiLista";
import { useSeguimiento } from "@/hooks/useSeguimiento";
import { rutaDe } from "@/components/TarjetaTitulo";
import { Skeleton } from "@/components/ui/skeleton";

const DIA = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" });
const mayuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function nombreDelDia(fecha, hoy) {
    const manana = new Date(`${hoy}T12:00:00`);
    manana.setDate(manana.getDate() + 1);
    if (fecha === hoy) return "Hoy";
    if (fecha === manana.toLocaleDateString("sv")) return "Mañana";
    return mayuscula(DIA.format(new Date(`${fecha}T12:00:00`)));
}

// Próximos episodios de las series que seguís o guardaste, y estrenos de las películas de Mi lista
export default function Calendario() {
    const { items } = useMiLista();
    const { todo: seguidas } = useSeguimiento();
    const clave = `cal-${Object.keys(seguidas).join(".")}-${items.map((x) => `${x.tipo}${x.id}`).join(".")}`;
    const vacio = items.length === 0 && Object.keys(seguidas).length === 0;
    const { datos, error } = useDatos(() => (vacio ? Promise.resolve([]) : calendario(seguidas, items)), clave);
    const hoy = hoyISO();
    const dias = datos ? agruparPorDia(datos, hoy) : null;

    return (
        <div className="mx-auto max-w-4xl px-5 pt-24 sm:px-10 md:pt-28">
            <header className="mb-10">
                <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Calendario</h1>
                <p className="mt-3 text-lg text-muted-foreground">Lo que se viene de tus series y de las películas que guardaste, día por día.</p>
            </header>

            {error && <p className="py-10 text-center text-muted-foreground">No pudimos armar el calendario. Revisá tu conexión y probá de nuevo.</p>}
            {!dias && !error && (
                <div className="flex flex-col gap-4">
                    {Array.from({ length: 4 }, (_, i) => (
                        <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                    ))}
                </div>
            )}
            {dias?.length === 0 && (
                <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center ring-1 ring-border">
                    <CalendarDays className="size-10 text-sol" aria-hidden="true" />
                    <p className="max-w-md text-foreground/85">
                        {vacio
                            ? "Guardá series y películas en Mi lista, o marcá episodios de una serie, y acá vas a ver cuándo sale lo próximo."
                            : "Por ahora no hay fechas anunciadas para lo que guardaste. Cuando se confirme un estreno, aparece acá."}
                    </p>
                    <Link to="/series" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Explorar series</Link>
                </div>
            )}
            {dias?.length > 0 && (
                <ol className="flex flex-col gap-8">
                    {dias.map(({ fecha, eventos }) => (
                        <li key={fecha} className="grid gap-3 sm:grid-cols-[10rem_1fr] sm:gap-6">
                            <h2 className="font-display text-lg font-bold sm:pt-3">
                                <time dateTime={fecha} className={fecha === hoy ? "text-primary" : undefined}>{nombreDelDia(fecha, hoy)}</time>
                            </h2>
                            <ul className="flex flex-col gap-3">
                                {eventos.map((e) => (
                                    <li key={`${e.item.tipo}-${e.item.id}-${e.detalle}`}>
                                        <Link to={rutaDe(e.item)} className="flex items-center gap-4 rounded-2xl bg-card p-3 ring-1 ring-border transition-colors hover:ring-primary/60">
                                            {e.item.fondo || e.item.poster ? (
                                                <img src={imagen(e.item.fondo || e.item.poster, "w300")} alt="" loading="lazy" className="aspect-video w-28 shrink-0 rounded-lg object-cover sm:w-36" />
                                            ) : (
                                                <span className="aspect-video w-28 shrink-0 rounded-lg bg-secondary sm:w-36" />
                                            )}
                                            <span className="min-w-0">
                                                <span className="block truncate font-display font-semibold">{e.item.titulo}</span>
                                                <span className="block truncate text-sm text-muted-foreground">{e.detalle}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
