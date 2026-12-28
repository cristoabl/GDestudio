"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, Variants, type MotionValue } from "framer-motion";
import FacadeDrawing from "./FacadeDrawing";
import { panelOpacity } from "@/lib/scroll-scene";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { useStagePosition } from "@/lib/use-stage-position";
import { whatsappUrl } from "@/lib/whatsapp";

const steps = [
  {
    number: "01",
    title: "Relevamiento y Análisis",
    description:
      "Conocemos tu marca, tus objetivos comerciales y el espacio disponible. Analizamos el público, la competencia y las necesidades operativas del negocio.",
  },
  {
    number: "02",
    title: "Anteproyecto 3D",
    description:
      "Desarrollamos el concepto en renders fotorrealistas para definir el look & feel. Ves tu local terminado antes de invertir un peso en obra.",
  },
  {
    number: "03",
    title: "Legajo Técnico",
    description:
      "Elaboramos la documentación ejecutiva completa: planos de detalle, electricidad, iluminación, carpintería y sanitarios, listos para presupuestar sin desvíos.",
  },
  {
    number: "04",
    title: "Obra y Entrega",
    description:
      "Acompañamos la ejecución y la habilitación municipal hasta la apertura. Un servicio llave en mano, de la primera idea al local funcionando.",
  },
];

/** Etapas en pantalla fija; sin animaciones, la misma información en una grilla. */
export default function Process() {
  return usePrefersReducedMotion() ? <ProcessGrid /> : <ProcessStage />;
}

// La última etapa solo necesita medio tramo: se lee y la página sigue.
const UNITS = steps.length - 0.5;

const CTA = {
  label: "Empecemos por el tuyo",
  href: whatsappUrl("Hola, quiero empezar con el relevamiento de mi local."),
};

function ProcessStage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Video ambiental solo en pantallas medianas o más: en mobile ahorra datos.
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setShowVideo(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Reproducir solo con la sección en pantalla.
  useEffect(() => {
    if (!showVideo) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        const v = videoRef.current;
        if (!v) return;
        if (entry.isIntersecting) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { threshold: 0.1 }
    );
    if (trackRef.current) io.observe(trackRef.current);
    return () => io.disconnect();
  }, [showVideo]);

  const progress = useStagePosition(trackRef, UNITS);
  const position = useTransform(progress, (value) => value + 1);
  const { scrollYProgress: entering } = useScroll({ target: trackRef, offset: ["start 0.7", "start start"] });
  const progressBar = useTransform(progress, [0, UNITS], [0, 1]);
  const ctaOpacity = useTransform(position, (value) => panelOpacity(steps.length, value));
  const ctaPointerEvents = useTransform(ctaOpacity, (value) => (value > 0.5 ? "auto" : "none"));

  // Con el teclado se puede llegar al botón antes de verlo: la escena avanza hasta mostrarlo.
  const showLastStep = () => {
    const track = trackRef.current;
    if (!track || ctaOpacity.get() > 0.5) return;
    window.scrollTo({ top: track.getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: "instant" });
  };

  return (
    <section
      id="process"
      className="relative bg-noche -mb-[100lvh] [--step:50lvh] md:[--step:65lvh]"
      style={{ height: `calc(200lvh + var(--step) * ${UNITS})` }}
    >
      <div
        ref={trackRef}
        data-immersive
        className="absolute inset-x-0 top-0"
        style={{ height: `calc(100lvh + var(--step) * ${UNITS})` }}
      />

      <div className="sticky top-0 h-lvh overflow-hidden">
        {/* Video ambiental: manos dibujando planos (Pexels, licencia libre), bajo velo Noche */}
        {showVideo && (
          <div className="absolute inset-0" aria-hidden="true">
            <video
              ref={videoRef}
              src="/videos/proceso-bg.mp4"
              muted
              loop
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-noche/85"></div>
          </div>
        )}

        <div className="container mx-auto px-6 md:px-12 relative h-svh pt-24 pb-24 md:pt-28 lg:pb-16 flex flex-col">
          <div>
            <div className="flex items-baseline gap-4 mb-2 md:mb-4">
              <span className="text-sm tracking-[0.25em] text-arena-suave">03</span>
              <h2 className="eyebrow-dark">Proceso</h2>
            </div>
            <h3 className="text-3xl md:text-5xl font-medium text-crudo">Cómo trabajamos</h3>
          </div>

          <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[2fr_3fr] lg:items-center gap-6 lg:gap-16 pt-4">
            <div className="flex-1 min-h-0 lg:order-2 lg:h-full flex items-center">
              <FacadeDrawing survey={entering} position={position} className="w-full h-full" />
            </div>
            {/* Todas las etapas comparten la misma celda: el alto es el de la más larga */}
            <div className="grid lg:relative">
              {steps.map((step, i) => (
                <StepPanel key={step.number} step={step} scene={i + 1} position={position} />
              ))}
              {/* En celular va al pie, al lado del botón flotante de WhatsApp */}
              <motion.a
                href={CTA.href}
                target="_blank"
                rel="noopener noreferrer"
                onFocus={showLastStep}
                style={{ opacity: ctaOpacity, pointerEvents: ctaPointerEvents }}
                className="absolute bottom-7 left-6 right-24 md:left-12 md:right-auto lg:left-0 lg:bottom-auto lg:top-full lg:mt-8 lg:[@media(max-height:760px)]:mt-4 px-4 md:px-8 py-4 bg-crudo text-noche text-center font-normal text-xs md:text-sm uppercase tracking-[0.15em] md:tracking-[0.2em] whitespace-nowrap hover:bg-arena transition-colors"
              >
                {CTA.label}
              </motion.a>
            </div>
          </div>

          <div className="hidden lg:block h-px bg-crudo/15 mt-8" aria-hidden="true">
            <motion.div className="h-full origin-left bg-arena" style={{ scaleX: progressBar }} />
          </div>
        </div>
      </div>
    </section>
  );
}

function StepPanel({
  step,
  scene,
  position,
}: {
  step: (typeof steps)[number];
  scene: number;
  position: MotionValue<number>;
}) {
  // La última etapa no se va: queda fija hasta que la sección siguiente la tapa.
  const opacity = useTransform(position, (value) => panelOpacity(scene, value));
  const y = useTransform(position, (value) => (1 - panelOpacity(scene, value)) * (value < scene ? 40 : -40));

  return (
    <motion.div className="[grid-area:1/1]" style={{ opacity, y }}>
      <span className="block text-5xl md:text-8xl lg:[@media(max-height:760px)]:text-6xl font-light text-arena/50 mb-3 md:mb-6">{step.number}</span>
      <h4 className="text-2xl md:text-4xl font-medium text-crudo mb-3 md:mb-5">{step.title}</h4>
      <p className="text-arena leading-relaxed font-light text-sm md:text-lg max-w-md">{step.description}</p>
    </motion.div>
  );
}

function ProcessGrid() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <section id="process" className="py-24 md:py-32 bg-noche">
      <div className="container mx-auto px-6 md:px-12">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-baseline justify-center gap-4 mb-4">
              <span className="text-sm tracking-[0.25em] text-arena-suave">03</span>
              <h2 className="eyebrow-dark">Proceso</h2>
            </div>
            <h3 className="text-4xl md:text-5xl font-medium text-crudo mb-6">
              Cómo trabajamos
            </h3>
            <p className="text-arena-suave text-lg text-balance font-light leading-relaxed">
              Un método probado que elimina la incertidumbre: sabés qué esperar en cada etapa del proyecto.
            </p>
          </motion.div>
        </div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-crudo/15 border border-crudo/15"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {steps.map((step) => (
            <motion.div
              key={step.number}
              variants={itemVariants}
              className="bg-noche p-8 lg:p-10"
            >
              <span className="block text-5xl font-light text-arena/30 mb-6">
                {step.number}
              </span>
              <h4 className="text-xl font-medium text-crudo mb-4">{step.title}</h4>
              <p className="text-arena-suave leading-relaxed font-light text-sm">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-12 text-center">
          <a
            href={CTA.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-8 py-4 bg-crudo text-noche font-normal text-sm uppercase tracking-[0.2em] hover:bg-arena transition-colors"
          >
            {CTA.label}
          </a>
        </div>
      </div>
    </section>
  );
}
