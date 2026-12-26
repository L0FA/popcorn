import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Video de YouTube de fondo: sin sonido, sin controles, en bucle y recortado para cubrir la caja.
// YouTube igual muestra su interfaz (botones, nombre del canal) los primeros segundos de reproducción, así que
// el video aparece con un fundido recién cuando el reproductor avisa que está reproduciendo y pasó `demora`.
// ref.alternarSonido(prender) prende o apaga el audio con la API de mensajes del reproductor.
const ORIGEN_YT = "https://www.youtube-nocookie.com";

const VideoFondo = forwardRef(function VideoFondo({ videoKey, inicio = 6, demora = 2200, className, onListo }, ref) {
    const iframe = useRef(null);
    const [visible, setVisible] = useState(false);

    const enviar = (func, args = []) => iframe.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), ORIGEN_YT);

    useImperativeHandle(ref, () => ({
        alternarSonido(prender) {
            enviar(prender ? "unMute" : "mute");
            if (prender) enviar("setVolume", [70]);
        },
    }));

    // Escucha el estado del reproductor: 1 = reproduciendo
    useEffect(() => {
        let espera = null;
        const alMensaje = (e) => {
            if (e.origin !== ORIGEN_YT || e.source !== iframe.current?.contentWindow) return;
            let datos;
            try {
                datos = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
            } catch {
                return;
            }
            const estado = datos?.event === "onStateChange" ? datos.info : datos?.info?.playerState;
            if (estado === 1 && !espera) espera = setTimeout(() => setVisible(true), demora);
            // Pausa, carga o fin del bucle: YouTube muestra sus controles, así que se vuelve a la imagen hasta que retome
            if (typeof estado === "number" && estado !== 1 && estado !== -1) {
                clearTimeout(espera);
                espera = null;
                setVisible(false);
            }
        };
        window.addEventListener("message", alMensaje);
        return () => {
            window.removeEventListener("message", alMensaje);
            clearTimeout(espera);
        };
    }, [demora]);

    useEffect(() => {
        if (visible) onListo?.();
    }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

    const params = new URLSearchParams({
        autoplay: "1",
        mute: "1",
        controls: "0",
        loop: "1",
        playlist: videoKey,
        playsinline: "1",
        rel: "0",
        modestbranding: "1",
        iv_load_policy: "3",
        disablekb: "1",
        fs: "0",
        start: String(inicio),
        enablejsapi: "1",
        origin: window.location.origin,
    });

    return (
        <div className={cn("pointer-events-none absolute inset-0 overflow-hidden [container-type:size]", className)} aria-hidden="true">
            <iframe
                ref={iframe}
                src={`${ORIGEN_YT}/embed/${videoKey}?${params}`}
                title=""
                tabIndex={-1}
                allow="autoplay; encrypted-media; picture-in-picture"
                // Pide al reproductor que avise sus cambios de estado
                onLoad={() => iframe.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: videoKey }), ORIGEN_YT)}
                className={cn(
                    // Cubre la caja con cualquier proporción y recorta los bordes, donde YouTube pone título y franjas negras
                    "absolute top-1/2 left-1/2 aspect-video w-[max(150cqw,calc(150cqh*16/9))] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000",
                    visible ? "opacity-100" : "opacity-0",
                )}
            />
        </div>
    );
});

export default VideoFondo;
