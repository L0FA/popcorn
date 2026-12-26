import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router";
import { Bookmark, Menu, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import SelectorTema from "@/components/SelectorTema";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import Logo from "@/components/Logo";
import Buscador from "@/components/Buscador";
import BotonCuenta from "@/components/BotonCuenta";
import { useMiLista } from "@/hooks/useMiLista";
import { cn, RESORTE } from "@/lib/utils";

const LINKS = [
    ["/", "Inicio"],
    ["/peliculas", "Películas"],
    ["/series", "Series"],
    ["/cines", "En cines"],
    ["/gratis", "Gratis"],
    ["/plataformas", "Mis plataformas"],
];

// Barra superior: transparente sobre el hero y con fondo desenfocado al bajar.
export default function Navbar() {
    const [bajo, setBajo] = useState(false);
    const [buscando, setBuscando] = useState(false);
    const [menu, setMenu] = useState(false);
    const { items } = useMiLista();

    useEffect(() => {
        const medir = () => setBajo(window.scrollY > 24);
        medir();
        window.addEventListener("scroll", medir, { passive: true });
        return () => window.removeEventListener("scroll", medir);
    }, []);

    const esMac = /Mac|iPhone|iPad/.test(navigator.platform);

    return (
        <>
            <header
                className={cn(
                    "fixed inset-x-0 top-0 z-30 transition-[background-color,box-shadow,backdrop-filter] duration-300",
                    bajo ? "bg-background/80 shadow-lg shadow-black/10 backdrop-blur-xl dark:shadow-black/40" : "bg-gradient-to-b from-background/80 to-transparent",
                )}
            >
                <nav className="flex h-16 items-center gap-6 px-5 sm:px-10 lg:px-14" aria-label="Principal">
                    <Link to="/" aria-label="ArgenPelis, inicio" className="shrink-0">
                        <Logo />
                    </Link>
                    <ul className="hidden items-center gap-1 lg:flex">
                        {LINKS.map(([to, texto]) => (
                            <li key={to}>
                                <NavLink
                                    to={to}
                                    end={to === "/"}
                                    className={({ isActive }) =>
                                        cn("relative block rounded-full px-3.5 py-2 text-sm font-medium transition-colors", isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground")
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            {isActive && (
                                                <motion.span layoutId="seccion-activa" className="absolute inset-0 rounded-full bg-foreground/10" transition={RESORTE} />
                                            )}
                                            <span className="relative">{texto}</span>
                                        </>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                    <div className="ml-auto flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setBuscando(true)}
                            className="flex h-10 items-center gap-2 rounded-full bg-foreground/5 pr-2 pl-3.5 text-sm text-muted-foreground ring-1 ring-foreground/10 transition-colors hover:text-foreground hover:ring-foreground/25"
                        >
                            <Search className="size-4" aria-hidden="true" />
                            <span className="hidden sm:inline">Buscar</span>
                            <kbd className="hidden rounded-md bg-foreground/10 px-1.5 py-0.5 font-sans text-[11px] sm:inline">{esMac ? "⌘" : "Ctrl"} K</kbd>
                        </button>
                        <NavLink
                            to="/mi-lista"
                            aria-label={`Mi lista, ${items.length} títulos`}
                            className={({ isActive }) =>
                                cn(
                                    "relative flex size-10 items-center justify-center rounded-full ring-1 transition-colors",
                                    isActive ? "bg-primary text-primary-foreground ring-primary" : "bg-foreground/5 ring-foreground/10 hover:ring-foreground/25",
                                )
                            }
                        >
                            <Bookmark className="size-4" aria-hidden="true" />
                            <AnimatePresence>
                                {items.length > 0 && (
                                    // La clave cambia con el número: cada vez que se agrega o se quita un título, el contador rebota
                                    <motion.span
                                        key={items.length}
                                        initial={{ scale: 0.4 }}
                                        animate={{ scale: 1 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        transition={{ type: "spring", bounce: 0.55, duration: 0.4 }}
                                        className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-sol px-1 text-[11px] font-bold text-sol-foreground"
                                    >
                                        {items.length}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </NavLink>
                        <SelectorTema />
                        <BotonCuenta />
                        <Sheet open={menu} onOpenChange={setMenu}>
                            <SheetTrigger
                                aria-label="Abrir menú"
                                className="flex size-10 items-center justify-center rounded-full bg-foreground/5 ring-1 ring-foreground/10 lg:hidden"
                            >
                                <Menu className="size-4" aria-hidden="true" />
                            </SheetTrigger>
                            <SheetContent side="right" className="w-72">
                                <SheetHeader>
                                    <SheetTitle><Logo /></SheetTitle>
                                    <SheetDescription>Películas y series, y dónde verlas en Argentina.</SheetDescription>
                                </SheetHeader>
                                <Separator />
                                <ul className="flex flex-col gap-1 px-4">
                                    {[...LINKS, ["/mi-lista", "Mi lista"], ["/calendario", "Calendario"]].map(([to, texto]) => (
                                        <li key={to}>
                                            <NavLink
                                                to={to}
                                                end={to === "/"}
                                                onClick={() => setMenu(false)}
                                                className={({ isActive }) => cn("block rounded-lg px-3 py-2.5 font-medium", isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}
                                            >
                                                {texto}
                                            </NavLink>
                                        </li>
                                    ))}
                                </ul>
                            </SheetContent>
                        </Sheet>
                    </div>
                </nav>
            </header>
            <Buscador abierto={buscando} setAbierto={setBuscando} />
        </>
    );
}
