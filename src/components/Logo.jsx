// Logo de ArgentMovies: un sol de dieciséis rayos (largos y cortos, como el Sol de Mayo) con un botón de
// play calado en el centro. "Argent" pesa más; "Movies" va en celeste.
const RAYOS = Array.from({ length: 16 }, (_, i) => i);

export function LogoSol({ className = "size-8", girando = false }) {
    return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
            <g className={girando ? "origin-center animate-[spin_24s_linear_infinite]" : undefined} fill="var(--sol)">
                {RAYOS.map((i) => {
                    const largo = i % 2 === 0;
                    return <rect key={i} x={largo ? 22.6 : 23.1} y={largo ? 1.5 : 5} width={largo ? 2.8 : 1.8} height={largo ? 9 : 6} rx="1.2" transform={`rotate(${i * 22.5} 24 24)`} />;
                })}
            </g>
            <circle cx="24" cy="24" r="10.5" fill="var(--sol)" />
            <path d="M21 18.6v10.8a.8.8 0 0 0 1.2.7l8.6-5.4a.8.8 0 0 0 0-1.4l-8.6-5.4a.8.8 0 0 0-1.2.7Z" fill="var(--background)" />
        </svg>
    );
}

export default function Logo({ className = "" }) {
    return (
        <span className={`inline-flex items-center gap-2 ${className}`}>
            <LogoSol />
            <span className="font-display text-xl leading-none tracking-tight">
                <span className="font-extrabold text-foreground">Argent</span>
                <span className="font-medium text-primary">Movies</span>
            </span>
        </span>
    );
}
