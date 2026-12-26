import { Link } from "react-router";
import { Bookmark } from "lucide-react";
import { useMiLista } from "@/hooks/useMiLista";
import TarjetaTitulo from "@/components/TarjetaTitulo";

export default function MiLista() {
    const { items } = useMiLista();

    return (
        <div className="px-5 pt-32 sm:px-10 md:pt-28 lg:px-14">
            <header className="mb-8">
                <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Mi lista</h1>
                <p className="mt-2 text-muted-foreground">
                    {items.length ? `${items.length} ${items.length === 1 ? "título guardado" : "títulos guardados"} en este dispositivo.` : "Lo que guardes para ver después aparece acá."}
                </p>
            </header>
            {items.length === 0 ? (
                <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center ring-1 ring-border">
                    <Bookmark className="size-10 text-sol" aria-hidden="true" />
                    <p className="max-w-sm text-foreground/85">Pasá el cursor por cualquier película o serie y tocá el botón + para guardarla.</p>
                    <Link to="/" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
                        Explorar el inicio
                    </Link>
                </div>
            ) : (
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
                    {items.map((item) => (
                        <li key={`${item.tipo}-${item.id}`}>
                            <TarjetaTitulo item={item} className="w-full" />
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
