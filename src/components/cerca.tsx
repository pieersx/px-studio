"use client";

import { useEffect, useRef, useState } from "react";

// Monta su contenido solo cuando está cerca de la pantalla. Sirve para que las imágenes
// de más abajo no compitan con la imagen principal al cargar la página (LCP).
export function Cerca({ children, className, margen = "300px" }: { children: React.ReactNode; className?: string; margen?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: margen },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margen]);

  return (
    <div ref={ref} className={className}>
      {visible ? children : null}
    </div>
  );
}
