"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import Hero, { HeroContent, heroSlides } from "./Hero";
import HeroCanvas, { type CanvasScene } from "./HeroCanvas";
import PortfolioGrid from "./PortfolioGrid";
import { projects, type Project } from "@/data/projects";
import { SECTION_DWELL_MS, trackSectionView } from "@/lib/analytics";
import { panelOpacity, sceneAt, sceneZoom, totalUnits } from "@/lib/scroll-scene";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useStagePosition } from "@/lib/use-stage-position";
import { whatsappUrl } from "@/lib/whatsapp";

const SLIDE_DURATION = 5000; // ms por imagen del carrusel de portada
const UNITS = totalUnits(projects.length);

// Un proyecto sin versión liviana en /public/hero usa su imagen de portada.
const images = [
  ...heroSlides,
  ...projects
    .filter((project) => !heroSlides.some((slide) => slide.slug === project.slug))
    .map((project) => ({ slug: project.slug, src: project.coverImage })),
];
const imageOfScene = projects.map((project) => images.findIndex((image) => image.slug === project.slug));

function canvasScene(position: number): CanvasScene {
  const { from, to, blend } = sceneAt(position, projects.length);
  return {
    from: from === 0 ? null : imageOfScene[from - 1],
    to: to === 0 ? null : imageOfScene[to - 1],
    blend,
    zoomFrom: sceneZoom(from, position),
    zoomTo: sceneZoom(to, position),
  };
}

/** Portada y proyectos como un solo recorrido: la pantalla queda fija y el scroll mueve la cámara. */
export default function ScrollExperience() {
  const reduceMotion = usePrefersReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

  if (reduceMotion || webglFailed) {
    return (
      <>
        <Hero />
        <PortfolioGrid />
      </>
    );
  }
  return <Stage onFail={() => setWebglFailed(true)} />;
}

function Stage({ onFail }: { onFail: () => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<CanvasScene>(canvasScene(0));
  const [slide, setSlide] = useState(0);
  const [activeScene, setActiveScene] = useState(0);
  const [atTop, setAtTop] = useState(true);
  const [covered, setCovered] = useState(false);

  const position = useStagePosition(trackRef, UNITS);

  useMotionValueEvent(position, "change", (value) => {
    sceneRef.current = canvasScene(value);
    setActiveScene(Math.min(Math.max(Math.round(value - 0.25), 0), projects.length));
    setAtTop(value < 0.02);
    setCovered(value > UNITS - 0.02);
  });

  // El carrusel avanza solo mientras la portada está quieta.
  useEffect(() => {
    if (!atTop) return;
    const timer = setInterval(() => setSlide((prev) => (prev + 1) % heroSlides.length), SLIDE_DURATION);
    return () => clearInterval(timer);
  }, [atTop]);

  useEffect(() => {
    // Al final del recorrido Servicios ya está tapando el último proyecto.
    if (activeScene === 0 || covered) return;
    const section = `proyecto-${projects[activeScene - 1].slug}`;
    const timer = setTimeout(() => trackSectionView(section), SECTION_DWELL_MS);
    return () => clearTimeout(timer);
  }, [activeScene, covered]);

  const goTo = (scene: number, behavior: ScrollBehavior = "smooth") => {
    const track = trackRef.current;
    if (!track) return;
    const unit = (track.offsetHeight - window.innerHeight) / UNITS;
    const start = track.getBoundingClientRect().top + window.scrollY;
    // Un poco después del inicio del tramo, para que el proyecto quede ya asentado.
    window.scrollTo({ top: start + (scene === 0 ? 0 : scene + 0.15) * unit, behavior });
  };

  const veil = useTransform(position, [0, 0.6], [0.6, 0.12]);
  const projectsUi = useTransform(position, [0.75, 1], [0, 1]);
  const progressBar = useTransform(position, [1, UNITS], [0, 1]);

  return (
    <section
      id="recorrido"
      aria-label="Portada y proyectos"
      // La pantalla extra al final (y el margen que la compensa) deja el último proyecto fijo
      // mientras la sección siguiente sube por encima.
      className="relative bg-noche -mb-[100lvh] [--step:60lvh] md:[--step:80lvh]"
      style={{ height: `calc(200lvh + var(--step) * ${UNITS})` }}
    >
      <div
        ref={trackRef}
        data-immersive
        className="absolute inset-x-0 top-0"
        style={{ height: `calc(100lvh + var(--step) * ${UNITS})` }}
      />

      {/* Destinos de los links: #hero, #portfolio y uno por proyecto */}
      <div id="hero" className="absolute top-0" />
      <div id="portfolio" className="absolute top-[calc(var(--step)*1.05)]" />

      {projects.map((project, i) => (
        <div
          key={project.slug}
          id={project.slug}
          className="absolute"
          style={{ top: `calc(var(--step) * ${i + 1.15})` }}
        />
      ))}

      <div className="sticky top-0 h-lvh overflow-hidden">
        <Image
          src={heroSlides[0].src}
          alt={heroSlides[0].alt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <HeroCanvas images={images} index={slide} sceneRef={sceneRef} onFail={onFail} />
        <motion.div className="absolute inset-0 bg-noche" style={{ opacity: veil }} />
        <motion.div
          className="absolute inset-0 bg-[linear-gradient(to_top,rgb(46_38_32/0.95),rgb(46_38_32/0.65)_35%,rgb(46_38_32/0.3)_55%,transparent_75%,rgb(46_38_32/0.6))]"
          style={{ opacity: projectsUi }}
        />
        <motion.div
          className="absolute inset-y-0 right-0 w-1/3 hidden lg:block bg-linear-to-l from-noche/70 to-transparent"
          style={{ opacity: projectsUi }}
        />

        {/* La capa de textos usa svh: en el celular nada queda tapado por la barra del navegador */}
        <div className="absolute inset-x-0 top-0 h-svh">
          <HeroPanel position={position} onFocus={() => activeScene !== 0 && goTo(0, "instant")}>
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex gap-2">
              {heroSlides.map((item, i) => (
                <button
                  key={item.slug}
                  onClick={() => setSlide(i)}
                  aria-label={`Ver render ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === slide ? "w-8 bg-crudo" : "w-1.5 bg-crudo/40 hover:bg-crudo/70"
                  }`}
                />
              ))}
            </div>
          </HeroPanel>

          <motion.div
            className="absolute inset-x-0 top-24 md:top-28 pointer-events-none"
            style={{ opacity: projectsUi }}
          >
            <div className="container mx-auto px-6 md:px-12 flex items-baseline gap-4">
              <span className="text-sm tracking-[0.25em] text-arena">01</span>
              <h2 className="text-xs font-normal uppercase tracking-[0.35em] text-crudo">Proyectos destacados</h2>
            </div>
          </motion.div>

          {projects.map((project, i) => (
            <ProjectPanel
              key={project.slug}
              project={project}
              scene={i + 1}
              position={position}
              onFocus={() => activeScene !== i + 1 && goTo(i + 1, "instant")}
            />
          ))}

          <motion.nav
            aria-label="Proyectos"
            className="absolute right-12 top-1/2 -translate-y-1/2 hidden lg:flex flex-col items-end gap-1"
            style={{ opacity: projectsUi, visibility: activeScene === 0 ? "hidden" : "visible" }}
          >
            {projects.map((project, i) => (
              <button
                key={project.slug}
                onClick={() => goTo(i + 1)}
                aria-current={activeScene === i + 1 ? "true" : undefined}
                className={`group flex items-center gap-4 py-1.5 text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${
                  activeScene === i + 1 ? "text-crudo" : "text-crudo/70 hover:text-crudo"
                }`}
              >
                {project.name}
                <span
                  className={`h-px bg-current transition-all duration-500 ${
                    activeScene === i + 1 ? "w-12" : "w-4 group-hover:w-8"
                  }`}
                />
              </button>
            ))}
          </motion.nav>
        </div>

        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 origin-left bg-arena"
          style={{ scaleX: progressBar }}
        />
      </div>
    </section>
  );
}

function HeroPanel({
  position,
  onFocus,
  children,
}: {
  position: MotionValue<number>;
  onFocus: () => void;
  children: React.ReactNode;
}) {
  const opacity = useTransform(position, (value) => panelOpacity(0, value));
  // El titular crece y se va: la cámara lo atraviesa para entrar al local.
  const scale = useTransform(position, [0, 0.5], [1, 1.35]);
  const pointerEvents = useTransform(opacity, (value) => (value > 0.5 ? "auto" : "none"));

  return (
    <motion.div className="absolute inset-0" style={{ opacity, pointerEvents }} onFocus={onFocus}>
      <motion.div
        className="container mx-auto px-6 md:px-12 h-full pt-20 pb-12 sm:pb-0 flex flex-col items-center justify-center text-center"
        style={{ scale }}
      >
        <HeroContent />
        {children}
      </motion.div>
    </motion.div>
  );
}

function ProjectPanel({
  project,
  scene,
  position,
  onFocus,
}: {
  project: Project;
  scene: number;
  position: MotionValue<number>;
  onFocus: () => void;
}) {
  const opacity = useTransform(position, (value) => panelOpacity(scene, value));
  const y = useTransform(position, (value) => {
    const hidden = 1 - panelOpacity(scene, value);
    return value < scene ? hidden * 60 : hidden * -60;
  });
  const pointerEvents = useTransform(opacity, (value) => (value > 0.5 ? "auto" : "none"));

  return (
    <motion.article
      className="absolute inset-x-0 bottom-0 pb-28 md:pb-16"
      style={{ opacity, y, pointerEvents }}
      onFocus={onFocus}
    >
      <div className="container mx-auto px-6 md:px-12">
        <p className="text-xs md:text-sm uppercase tracking-[0.2em] text-crudo mb-4">
          {project.category} · {project.location}
        </p>
        <h3 className="text-6xl md:text-8xl lg:text-9xl leading-none text-crudo mb-8">{project.name}</h3>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
          <a
            href={whatsappUrl(`Hola, vi el proyecto ${project.name} en la web y quiero un local así.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 bg-crudo text-noche text-center font-normal text-sm uppercase tracking-[0.2em] hover:bg-arena transition-colors"
          >
            Quiero un local así
          </a>
          <Link
            href={`/proyecto/${project.slug}`}
            aria-label={`Ver proyecto ${project.name}`}
            // Al volver con "atrás" se retoma este proyecto y no el principio del recorrido.
            onNavigate={() => window.history.replaceState(null, "", `#${project.slug}`)}
            className="self-start sm:self-auto py-2 text-crudo font-normal text-sm uppercase tracking-[0.2em] border-b border-crudo/40 hover:border-crudo transition-colors"
          >
            Ver proyecto
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
