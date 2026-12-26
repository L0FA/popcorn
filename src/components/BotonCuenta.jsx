import { useState } from "react";
import { CircleUser, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { entrar, salir, useCuenta } from "@/lib/cuenta";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn, RESORTE } from "@/lib/utils";

const MODOS = [
    ["ingreso", "Iniciar sesión"],
    ["registro", "Crear cuenta"],
];
const BOTON = "flex size-10 items-center justify-center rounded-full ring-1 transition-colors";

// Cuenta: sin sesión abre el formulario; con sesión, un menú con el email y "Cerrar sesión"
export default function BotonCuenta() {
    const { listo, email } = useCuenta();
    const [abierto, setAbierto] = useState(false);

    if (email)
        return (
            <DropdownMenu>
                <DropdownMenuTrigger aria-label={`Tu cuenta, ${email}`} className={cn(BOTON, "bg-primary text-primary-foreground ring-primary")}>
                    <span className="font-display text-sm font-bold uppercase">{email[0]}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                    <DropdownMenuLabel className="font-normal">
                        <span className="block truncate font-medium">{email}</span>
                        <span className="text-xs text-muted-foreground">Tu lista, tus vistas, plataformas y series se guardan en tu cuenta.</span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => salir()}>
                        <LogOut className="size-4" aria-hidden="true" /> Cerrar sesión
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );

    return (
        <>
            <button type="button" onClick={() => setAbierto(true)} disabled={!listo} aria-label="Iniciar sesión" className={cn(BOTON, "bg-foreground/5 ring-foreground/10 hover:ring-foreground/25 disabled:opacity-50")}>
                <CircleUser className="size-4" aria-hidden="true" />
            </button>
            <Dialog open={abierto} onOpenChange={setAbierto}>
                <DialogContent className="sm:max-w-md">
                    <Formulario onListo={() => setAbierto(false)} />
                </DialogContent>
            </Dialog>
        </>
    );
}

function Formulario({ onListo }) {
    const [modo, setModo] = useState("ingreso");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);
    const registro = modo === "registro";

    const enviar = async (e) => {
        e.preventDefault();
        const datos = new FormData(e.currentTarget);
        setError("");
        setEnviando(true);
        try {
            await entrar(modo, datos.get("email"), datos.get("password"));
            onListo();
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <>
            <DialogHeader>
                <DialogTitle className="font-display text-2xl">{registro ? "Creá tu cuenta" : "Iniciá sesión"}</DialogTitle>
                <DialogDescription>Así tu lista, lo que viste, tus plataformas y tus series te siguen en cualquier dispositivo. Lo que ya guardaste acá se suma a la cuenta.</DialogDescription>
            </DialogHeader>
            <div className="flex gap-1 rounded-full bg-secondary p-1 ring-1 ring-border" role="group" aria-label="Elegí una opción">
                {MODOS.map(([v, t]) => (
                    <button
                        key={v}
                        type="button"
                        onClick={() => {
                            setModo(v);
                            setError("");
                        }}
                        aria-pressed={v === modo}
                        className={cn("relative h-9 flex-1 rounded-full text-sm font-medium transition-colors", v === modo ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                    >
                        {v === modo && <motion.span layoutId="modo-cuenta" className="absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border" transition={RESORTE} />}
                        <span className="relative">{t}</span>
                    </button>
                ))}
            </div>
            <form onSubmit={enviar} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                    Email
                    <input name="email" type="email" required autoComplete="email" maxLength={254} className="h-11 rounded-xl bg-secondary px-4 text-base font-normal ring-1 ring-border outline-none focus:ring-2 focus:ring-primary" />
                </label>
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                    Contraseña
                    <input
                        name="password"
                        type="password"
                        required
                        minLength={registro ? 8 : undefined}
                        maxLength={200}
                        autoComplete={registro ? "new-password" : "current-password"}
                        aria-describedby={registro ? "ayuda-password" : undefined}
                        className="h-11 rounded-xl bg-secondary px-4 text-base font-normal ring-1 ring-border outline-none focus:ring-2 focus:ring-primary"
                    />
                    {registro && <span id="ayuda-password" className="text-xs font-normal text-muted-foreground">Al menos 8 caracteres.</span>}
                </label>
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
                <button type="submit" disabled={enviando} className="h-11 rounded-full bg-primary font-semibold text-primary-foreground transition-opacity disabled:opacity-60">
                    {enviando ? "Un momento…" : registro ? "Crear cuenta" : "Iniciar sesión"}
                </button>
            </form>
        </>
    );
}
