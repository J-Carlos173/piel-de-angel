"use client";

import { useEffect, useRef } from "react";

/**
 * Video corto de un resultado real: sin sonido y en bucle. Se descarga recién cuando aparece en
 * pantalla (para no hacer lenta la carga) y se pausa al salir. Quien pide menos movimiento en su
 * teléfono ve la imagen fija y lo reproduce con el botón si quiere.
 */
export default function VideoResultado({ src, poster, etiqueta }: { src: string; poster: string; etiqueta: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.src = src;
      v.controls = true;
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.getAttribute("src")) v.src = src;
          v.play().catch(() => { v.controls = true; });
        } else {
          v.pause();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      className="lp-video"
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={etiqueta}
      width={720}
      height={880}
    />
  );
}
