import Image from "next/image";

// Marco de celular para mostrar capturas reales de las Demos.
export function Phone({
  src,
  alt,
  eager,
  high,
  className = "",
}: {
  src: string;
  alt: string;
  eager?: boolean;
  high?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative aspect-[390/844] rounded-[2.4rem] bg-[#141310] p-[7px] shadow-[0_40px_80px_-30px_rgba(20,19,16,0.55)] ${className}`}
    >
      <div className="relative size-full overflow-hidden rounded-[2rem]">
        <Image
          src={src}
          alt={alt}
          fill
          loading={eager ? "eager" : "lazy"}
          fetchPriority={high ? "high" : "auto"}
          sizes="(min-width: 1024px) 260px, 45vw"
          className="object-cover object-top"
        />
        <span className="absolute top-2 left-1/2 h-[18px] w-[72px] -translate-x-1/2 rounded-full bg-[#141310]" aria-hidden />
      </div>
    </div>
  );
}

export function Browser({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_30px_60px_-30px_rgba(20,19,16,0.45)] ${className}`}
    >
      <div className="flex h-7 items-center gap-1.5 bg-[#ece7dc] px-3" aria-hidden>
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
      </div>
      <div className="relative aspect-[1280/800]">
        <Image src={src} alt={alt} fill sizes="(min-width: 1024px) 560px, 90vw" className="object-cover object-top" />
      </div>
    </div>
  );
}
