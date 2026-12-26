import { useRef, useState } from "react";
import { Link } from "react-router";
import { Bookmark, CalendarDays, Download, Eye, Star, Upload } from "lucide-react";
import { useMiLista } from "@/hooks/useMiLista";
import { useVistas } from "@/hooks/useVistas";
import { exportar, importar, validar } from "@/lib/respaldo";
import { useCuenta } from "@/lib/cuenta";
import TarjetaTitulo from "@/components/TarjetaTitulo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const GRILLA = "grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-4 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]";

export default function MiLista() {
    const { items } = useMiLista();
    const { lista: vistas } = useVistas();
    const { email } = useCuenta();

    return (
        <div className="px-5 pt-24 sm:px-10 md:pt-28 lg:px-14">
            <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Mi lista</h1>
                    <p className="mt-2 text-muted-foreground">
                        {email ? `Se guarda en tu cuenta (${email}) y la ves en todos tus dispositivos.` : "Se guarda en este dispositivo. Iniciá sesión para tenerla en todos lados."}
                    </p>
                </div>
                <Link to="/calendario" className="flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium ring-1 ring-border transition-colors hover:ring-primary/60">
                    <CalendarDays className="size-4 text-primary" aria-hidden="true" /> Ver el calendario
                </Link>
            </header>

            <Tabs defaultValue="para-ver">
                <TabsList>
                    <TabsTrigger value="para-ver">
                        Para ver <span className="text-muted-foreground">{items.length}</span>
                    </TabsTrigger>
                    <TabsTrigger value="vistas">
                        Ya vistas <span className="text-muted-foreground">{vistas.length}</span>
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="para-ver" className="mt-6">
                    {items.length === 0 ? (
                        <Vacio icono={Bookmark} texto="Pasá el cursor por cualquier película o serie y tocá el botón + para guardarla." />
                    ) : (
                        <ul className={GRILLA}>
                            {items.map((item) => (
                                <li key={`${item.tipo}-${item.id}`}>
                                    <TarjetaTitulo item={item} className="w-full" />
                                </li>
                            ))}
                        </ul>
                    )}
                </TabsContent>
                <TabsContent value="vistas" className="mt-6">
                    {vistas.length === 0 ? (
                        <Vacio icono={Eye} texto="En la ficha de una película, tocá “Ya la vi” y ponele tu puntaje. Tu historial aparece acá." />
                    ) : (
                        <ul className={GRILLA}>
                            {vistas.map((item) => (
                                <li key={`${item.tipo}-${item.id}`}>
                                    <TarjetaTitulo item={item} className="w-full" />
                                    <p className="mt-2 flex items-center gap-0.5 text-sol" aria-label={item.mio ? `Tu puntaje: ${item.mio} de 5` : "Sin puntaje"}>
                                        {item.mio ? (
                                            Array.from({ length: item.mio }, (_, i) => <Star key={i} className="size-3.5 fill-current" aria-hidden="true" />)
                                        ) : (
                                            <span className="text-xs text-muted-foreground">Sin puntaje</span>
                                        )}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    )}
                </TabsContent>
            </Tabs>

            <Respaldo />
        </div>
    );
}

function Vacio({ icono: Icono, texto }) {
    return (
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center ring-1 ring-border">
            <Icono className="size-10 text-sol" aria-hidden="true" />
            <p className="max-w-sm text-foreground/85">{texto}</p>
            <Link to="/" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">Explorar el inicio</Link>
        </div>
    );
}

// Exportar e importar todo lo guardado (Mi lista, vistas, plataformas y series) en un archivo
function Respaldo() {
    const entrada = useRef(null);
    const [aviso, setAviso] = useState(null);

    const descargar = () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(exportar(), null, 2)], { type: "application/json" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: `argenpelis-${new Date().toLocaleDateString("sv")}.json` });
        a.click();
        URL.revokeObjectURL(url);
        setAviso({ ok: true, texto: "Listo: se descargó el archivo. Abrilo desde ArgenPelis en el otro dispositivo." });
    };

    const subir = async (e) => {
        const archivo = e.target.files?.[0];
        e.target.value = "";
        if (!archivo) return;
        try {
            if (archivo.size > 5_000_000) throw new Error("El archivo es demasiado grande para ser un respaldo.");
            importar(validar(JSON.parse(await archivo.text())));
            // Los almacenes leen localStorage al arrancar: recargar es la forma simple de que todo tome los datos nuevos
            window.location.reload();
        } catch (error) {
            setAviso({ ok: false, texto: error instanceof SyntaxError ? "El archivo no es un respaldo válido." : error.message });
        }
    };

    return (
        <section aria-labelledby="respaldo" className="mt-16 rounded-2xl bg-card p-6 ring-1 ring-border">
            <h2 id="respaldo" className="font-display text-xl font-bold">Pasar tus datos a otro dispositivo</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Descargá un archivo con tu lista, lo que viste, tus plataformas y tus series. En el otro dispositivo, importalo: reemplaza lo que haya ahí.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={descargar} className="flex h-10 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">
                    <Download className="size-4" aria-hidden="true" /> Exportar mis datos
                </button>
                <button type="button" onClick={() => entrada.current?.click()} className="flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-semibold ring-1 ring-border hover:ring-primary/60">
                    <Upload className="size-4" aria-hidden="true" /> Importar un respaldo
                </button>
                <input ref={entrada} type="file" accept="application/json,.json" onChange={subir} className="hidden" aria-label="Archivo de respaldo" />
            </div>
            {aviso && (
                <p role="status" className={aviso.ok ? "mt-3 text-sm text-primary" : "mt-3 text-sm text-destructive"}>
                    {aviso.texto}
                </p>
            )}
        </section>
    );
}
