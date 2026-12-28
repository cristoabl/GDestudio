"use client";

import { motion } from "framer-motion";

/** Título que sube desde detrás de una línea invisible al entrar en pantalla. */
export default function RevealHeading({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.h3
      className={`overflow-hidden pb-[0.12em] ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
    >
      <motion.span
        className="block"
        variants={{ hidden: { y: "110%" }, visible: { y: 0 } }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </motion.h3>
  );
}
