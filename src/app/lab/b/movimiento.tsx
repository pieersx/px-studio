"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

// Scroll suave y la foto que se abre al bajar. Se carga después del primer pintado.
export default function Movimiento() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const foto = document.querySelector(".foto");
      if (!foto) return;
      gsap.fromTo(
        ".marco",
        { clipPath: "inset(14% 12% 14% 12% round 40px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: foto, start: "top 85%", end: "center center", scrub: true } },
      );
      gsap.fromTo(".foto-img", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: foto, start: "top bottom", end: "bottom top", scrub: true } });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
