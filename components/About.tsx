"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { LIGHT_BLUR } from "@/lib/blur";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import CountUp from "./CountUp";
import RevealHeading from "./RevealHeading";

export default function About() {
  const photoRef = useRef<HTMLDivElement>(null);
  const reduceMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: photoRef, offset: ["start end", "end start"] });
  // La foto se abre desde el centro y se mueve apenas más lento que la página.
  const curtain = useTransform(scrollYProgress, [0.05, 0.4], ["inset(18% 14% 18% 14%)", "inset(0% 0% 0% 0%)"]);
  const drift = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <section id="about" className="py-24 md:py-32 bg-marfil overflow-hidden relative">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Image Side */}
          <motion.div
            ref={photoRef}
            style={{ clipPath: reduceMotion ? "none" : curtain }}
            className="overflow-hidden relative aspect-[4/5] md:aspect-square lg:aspect-[4/5] w-full max-w-md mx-auto lg:max-w-none"
          >
            <motion.div className="absolute inset-0" style={{ y: reduceMotion ? 0 : drift, scale: 1.1 }}>
              <Image
                src="/about/gabriela-dodelson.webp"
                alt="Gabriela Dodelson — arquitecta especialista en arquitectura comercial y diseño de locales"
                fill
                placeholder="blur"
                blurDataURL={LIGHT_BLUR}
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </motion.div>
            {/* Marco editorial interior */}
            <div className="absolute inset-0 border border-crudo/60 m-6 pointer-events-none"></div>
          </motion.div>

          {/* Text Side */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            className="flex flex-col justify-center"
          >
            <div className="flex items-baseline gap-4 mb-4">
              <span className="text-sm tracking-[0.25em] text-bronce-texto">04</span>
              <h2 className="eyebrow">El Estudio</h2>
            </div>
            <RevealHeading className="text-4xl md:text-5xl font-medium text-tierra mb-8">
              Gabriela Dodelson
            </RevealHeading>

            <div className="space-y-6 text-texto font-light text-lg leading-relaxed mb-10 text-balance">
              <p>
                Graduada de la FAUD-UNC (2015), he consolidado mi trayectoria especializándome en el diseño y la arquitectura comercial en Córdoba.
              </p>
              <p>
                Desde 2018, transformo visiones de marca en legajos técnicos rigurosos y realidades tangibles. Mi enfoque combina la precisión técnica con el entendimiento profundo de los objetivos comerciales, el branding y el comportamiento del consumidor de cada cliente.
              </p>
              <p>
                Mi fuerte es la comunicación visual del proyecto: domino herramientas de vanguardia como Lumion, SketchUp + V-Ray y Revit. Esto me permite ofrecer una experiencia inmersiva y extremadamente precisa desde la primera idea conceptual hasta el último plano de obra.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-8 border-t border-linea pt-8">
              <div>
                <CountUp value={10} prefix="+" className="block text-4xl font-medium text-tierra mb-2" />
                <span className="text-xs text-bronce-texto uppercase tracking-[0.25em]">Años Experiencia</span>
              </div>
              <div>
                <CountUp value={50} prefix="+" className="block text-4xl font-medium text-tierra mb-2" />
                <span className="text-xs text-bronce-texto uppercase tracking-[0.25em]">Proyectos Retail</span>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
