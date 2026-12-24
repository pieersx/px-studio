import Image from "next/image";

// Marco de celular con la captura real de una Demo. Es lo que se ve antes del 3D y donde no hay 3D.
export function Celular({ src, prioridad, className = "" }: { src: string; prioridad?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-[390/844] rounded-[14%/6.5%] bg-[#0b0b0b] p-[2.6%] ring-1 ring-white/25 ${className}`}>
      <div className="relative size-full overflow-hidden rounded-[12%/5.6%]">
        <Image
          src={src}
          alt=""
          fill
          loading="eager"
          fetchPriority={prioridad ? "high" : "auto"}
          sizes="(min-width: 1024px) 330px, 45vw"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}
