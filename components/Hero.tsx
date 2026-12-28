import Link from "next/link";
import Image from "next/image";
import CountUp from "./CountUp";
import { whatsappUrl } from "@/lib/whatsapp";

// Mejores renders, uno por proyecto. `src` son versiones livianas (1600px)
// generadas en /public/hero exclusivamente para el canvas WebGL.
// Bacar abre el carrusel: es el render más oscuro y da mejor contraste al titular.
export const heroSlides = [
  { slug: "bacar", src: "/hero/bacar.webp", alt: "Taller Bacar — diseño industrial contemporáneo" },
  { slug: "alma-paz", src: "/hero/alma-paz.webp", alt: "Alma Paz — local comercial en Urca, Córdoba" },
  { slug: "la-dolfina", src: "/hero/la-dolfina.webp", alt: "La Dolfina — retail de alta gama en Córdoba Shopping" },
  { slug: "crocco", src: "/hero/crocco.webp", alt: "Crocco — espacio comercial en Valle Escondido" },
  { slug: "zhoue", src: "/hero/zhoue.webp", alt: "Zhoue — local de indumentaria en Nuevocentro Shopping" },
  { slug: "arka", src: "/hero/arka.webp", alt: "Arka — remodelación de local en Nuevocentro Shopping" },
  { slug: "rustico-urca", src: "/hero/rustico.webp", alt: "Rústico — espacio gastronómico en Urca" },
];

/**
 * Titular, llamados a la acción y datos de confianza. Lo usan la portada animada y la estática.
 * En pantallas bajas se compacta: la portada animada mide una pantalla exacta y no puede crecer.
 */
export function HeroContent() {
  return (
    <div className="hero-rise max-w-5xl">
      <span className="block text-xs md:text-sm font-light uppercase tracking-[0.5em] text-arena mb-8 max-sm:mb-5 [@media(max-height:760px)]:hidden">
        Arquitectura &amp; Diseño
      </span>

      <h1 className="text-4xl max-sm:[@media(max-height:760px)]:text-3xl md:text-6xl lg:text-[4.5rem] font-medium text-crudo mb-8 max-sm:mb-5 [@media(max-height:760px)]:mb-5 leading-[1.1] text-balance">
        Arquitectura comercial y diseño de locales{" "}
        <span className="text-arena">que venden</span>
      </h1>

      <p className="text-base md:text-xl text-crudo/80 font-light mb-12 max-sm:mb-8 [@media(max-height:760px)]:mb-7 max-w-2xl mx-auto text-balance leading-relaxed">
        Especialistas en diseño comercial, retail y remodelación de locales en Córdoba, Argentina.
        Transformamos espacios físicos en experiencias memorables de marca.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <a
          href={whatsappUrl("Hola, quiero consultar por el diseño de mi local comercial.")}
          target="_blank"
          rel="noopener noreferrer"
          className="px-10 max-sm:px-4 py-4 bg-crudo text-noche font-normal text-sm uppercase tracking-[0.25em] hover:bg-arena transition-colors w-full sm:w-auto"
        >
          Consultar por mi local
        </a>
        <Link
          href="#portfolio"
          className="px-10 py-4 bg-transparent border border-crudo/40 text-crudo font-normal text-sm uppercase tracking-[0.25em] hover:border-crudo hover:bg-crudo/10 transition-all w-full sm:w-auto"
        >
          Ver proyectos
        </Link>
      </div>

      {/* Indicadores de credibilidad */}
      <div className="hero-rise [animation-delay:0.4s] mt-12 max-sm:mt-8 [@media(max-height:760px)]:mt-7 flex flex-col items-center gap-6 max-sm:gap-4">
        <div className="flex items-center justify-center divide-x divide-crudo/20">
          <div className="px-3 sm:px-6 text-center">
            <CountUp value={10} prefix="+" className="block text-2xl md:text-3xl font-medium text-crudo" />
            <span className="text-[10px] md:text-xs text-arena-suave uppercase tracking-[0.2em]">Años de experiencia</span>
          </div>
          <div className="px-3 sm:px-6 text-center">
            <CountUp value={50} prefix="+" className="block text-2xl md:text-3xl font-medium text-crudo" />
            <span className="text-[10px] md:text-xs text-arena-suave uppercase tracking-[0.2em]">Proyectos comerciales</span>
          </div>
          <div className="px-3 sm:px-6 text-center">
            <CountUp value={100} suffix="%" className="block text-2xl md:text-3xl font-medium text-crudo" />
            <span className="text-[10px] md:text-xs text-arena-suave uppercase tracking-[0.2em]">Llave en mano</span>
          </div>
        </div>
        <p className="[@media(max-height:760px)]:hidden text-[11px] md:text-sm text-arena-suave font-light tracking-wide px-4 text-balance leading-relaxed">
          Marcas que confiaron:{" "}
          <span className="text-arena">Rústico · La Dolfina · Arka · Zhoue · Crocco</span>
        </p>
      </div>
    </div>
  );
}

/** Portada estática: para quien pide menos movimiento o no tiene WebGL. */
export default function Hero() {
  return (
    <section id="hero" className="relative min-h-screen md:h-screen w-full flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0 bg-noche">
        <Image
          src={heroSlides[0].src}
          alt={heroSlides[0].alt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        {/* Velo Noche para contraste (manual: texto sobre foto solo con velo al 40–60%) */}
        <div className="absolute inset-0 bg-noche/60 z-10"></div>
      </div>

      <div className="container mx-auto px-6 md:px-12 relative z-20 flex flex-col items-center text-center mt-28 mb-16 md:my-0 md:mt-20">
        <HeroContent />
      </div>
    </section>
  );
}
