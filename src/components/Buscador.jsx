import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Film, Star, Tv } from "lucide-react";
import { buscar, imagen } from "@/lib/tmdb";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { rutaDe } from "@/components/TarjetaTitulo";

// Buscador tipo paleta de comandos (Ctrl/Cmd + K): busca películas y series en TMDB mientras escribís.
// El filtro de cmdk va apagado porque los resultados ya llegan filtrados por TMDB.
export default function Buscador({ abierto, setAbierto }) {
    const navegar = useNavigate();
    const [texto, setTexto] = useState("");
    const [resultados, setResultados] = useState({ texto: "", items: [] });

    useEffect(() => {
        const atajo = (e) => {
            if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setAbierto((a) => !a);
            }
        };
        window.addEventListener("keydown", atajo);
        return () => window.removeEventListener("keydown", atajo);
    }, [setAbierto]);

    // Espera 280 ms sin teclear antes de pedir, así no hay un pedido por letra
    useEffect(() => {
        const q = texto.trim();
        if (q.length < 2) return;
        const t = setTimeout(() => buscar(q).then((items) => setResultados({ texto: q, items })).catch(() => {}), 280);
        return () => clearTimeout(t);
    }, [texto]);

    const q = texto.trim();
    const items = q.length >= 2 && resultados.texto === q ? resultados.items : [];
    const buscando = q.length >= 2 && resultados.texto !== q;

    const ir = (item) => {
        setAbierto(false);
        setTexto("");
        navegar(rutaDe(item));
    };

    return (
        <Dialog open={abierto} onOpenChange={setAbierto}>
            <DialogContent className="top-[12%] translate-y-0 overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
                <DialogTitle className="sr-only">Buscar películas y series</DialogTitle>
                <DialogDescription className="sr-only">Escribí un título y elegí un resultado para ver su ficha.</DialogDescription>
                <Command shouldFilter={false} className="[&_[cmdk-input-wrapper]]:h-14 [&_[cmdk-input]]:h-14 [&_[cmdk-input]]:text-base">
                    <CommandInput value={texto} onValueChange={setTexto} placeholder="Buscá una película o serie…" />
                    <CommandList className="max-h-[60vh]">
                        {q.length < 2 && <p className="px-4 py-6 text-center text-sm text-muted-foreground">Escribí al menos dos letras. Probá con “Relatos salvajes”.</p>}
                        {buscando && <p className="px-4 py-6 text-center text-sm text-muted-foreground">Buscando…</p>}
                        {!buscando && q.length >= 2 && <CommandEmpty>No encontramos nada con “{q}”. Probá con otro título.</CommandEmpty>}
                        {items.length > 0 && (
                            <CommandGroup heading="Resultados">
                                {items.map((item) => (
                                    <CommandItem key={`${item.tipo}-${item.id}`} value={`${item.tipo}-${item.id}`} onSelect={() => ir(item)} className="gap-3 py-2">
                                        {item.poster ? (
                                            <img src={imagen(item.poster, "w92")} alt="" className="h-14 w-10 shrink-0 rounded object-cover" />
                                        ) : (
                                            <span className="h-14 w-10 shrink-0 rounded bg-muted" />
                                        )}
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate font-medium">{item.titulo}</span>
                                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                                {item.tipo === "tv" ? <Tv className="!size-3.5" aria-hidden="true" /> : <Film className="!size-3.5" aria-hidden="true" />}
                                                {item.tipo === "tv" ? "Serie" : "Película"}
                                                {item.anio && <span>{item.anio}</span>}
                                                {item.puntaje && (
                                                    <span className="flex items-center gap-0.5 text-sol">
                                                        <Star className="!size-3 fill-current" aria-hidden="true" /> {item.puntaje}
                                                    </span>
                                                )}
                                            </span>
                                        </span>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}
                    </CommandList>
                </Command>
            </DialogContent>
        </Dialog>
    );
}
