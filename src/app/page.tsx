import { Nav } from "@/components/home/nav";
import { Hero } from "@/components/home/hero";
import { CaseStudy, Contact, Footer, Marquee, Process, Services, Stack, Work } from "@/components/home/sections";

export default function Home() {
  return (
    <div className="grain">
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <CaseStudy />
        <Services />
        <Process />
        <Stack />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
