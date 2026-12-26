import { lazy, StrictMode, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from "react-router";
import { MotionConfig, motion } from "motion/react";
import "./index.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReproductorTrailer from "@/components/ReproductorTrailer";
import Inicio from "@/pages/Inicio";
import { iniciar } from "@/lib/cuenta";
// El inicio va en el paquete principal; el resto se baja recién al entrar
const Catalogo = lazy(() => import("@/pages/Catalogo"));
const Ficha = lazy(() => import("@/pages/Ficha"));
const MiLista = lazy(() => import("@/pages/MiLista"));
const MisPlataformas = lazy(() => import("@/pages/MisPlataformas"));
const Gratis = lazy(() => import("@/pages/Gratis"));
const Persona = lazy(() => import("@/pages/Persona"));
const Cines = lazy(() => import("@/pages/Cines"));
const Calendario = lazy(() => import("@/pages/Calendario"));

function Estructura() {
    const { pathname } = useLocation();
    // Entre llaves: en Chrome nuevo scrollTo devuelve una promesa, y React la tomaría como limpieza del efecto
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        // reducedMotion="user": con "reducir movimiento" activado, Motion salta las animaciones de movimiento
        <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={300}>
            <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
                Saltar al contenido
            </a>
            <Navbar />
            <main id="contenido">
                <Suspense fallback={<div className="min-h-[80svh]" />}>
                    <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: "easeOut" }}>
                        <Outlet />
                    </motion.div>
                </Suspense>
            </main>
            <Footer />
            <ReproductorTrailer />
        </TooltipProvider>
        </MotionConfig>
    );
}

function NoEncontrado() {
    return (
        <div className="flex min-h-[70svh] flex-col items-center justify-center gap-4 px-5 pt-20 text-center">
            <p className="font-display text-7xl font-extrabold text-sol">404</p>
            <p className="font-display text-2xl font-bold">Esta página no está en cartelera.</p>
            <Link to="/" className="rounded-full bg-primary px-5 py-2.5 font-semibold text-primary-foreground">
                Volver al inicio
            </Link>
        </div>
    );
}

// Si hay sesión abierta, trae y sincroniza los datos de la cuenta
iniciar();

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>
                <Route element={<Estructura />}>
                    <Route index element={<Inicio />} />
                    <Route path="peliculas" element={<Catalogo key="movie" tipo="movie" />} />
                    <Route path="series" element={<Catalogo key="tv" tipo="tv" />} />
                    <Route path="persona/:id" element={<Persona />} />
                    <Route path=":tipoRuta/:id" element={<Ficha />} />
                    <Route path="cines" element={<Cines />} />
                    <Route path="calendario" element={<Calendario />} />
                    <Route path="mi-lista" element={<MiLista />} />
                    <Route path="plataformas" element={<MisPlataformas />} />
                    <Route path="gratis" element={<Gratis />} />
                    <Route path="*" element={<NoEncontrado />} />
                </Route>
            </Routes>
        </BrowserRouter>
    </StrictMode>,
);
