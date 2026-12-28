"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";

// Una capa de líneas por etapa del proceso. La cuarta etapa no dibuja: da color y enciende el local.
const SURVEY = [
  "M20 360 H620", // vereda
  "M20 150 H80 V360", // medianera izquierda
  "M620 120 H560 V360", // medianera derecha
  "M80 392 H560 M80 384 V400 M560 384 V400", // ancho del lote
  "M48 360 V90 M40 360 H56 M40 90 H56", // altura disponible
];
const DESIGN = [
  "M80 360 V90 H560 V360",
  "M80 160 H560",
  "M110 330 V190 H380 V330 Z",
  "M200 190 V330 M290 190 V330",
  "M420 360 V190 H520 V360",
  "M506 262 V296",
  "M104 190 L92 216 H398 L386 190",
  "M110 360 V342 H200 V360",
  "M125 342 C120 322 116 316 110 308 M132 342 C132 318 134 310 138 300 M150 342 C146 324 146 314 150 304 M166 342 C170 320 174 314 180 306 M184 342 C184 326 188 318 194 312",
];
const TECHNICAL = [
  "M80 62 H560 M80 54 V70 M110 56 V68 M380 56 V68 M420 56 V68 M520 56 V68 M560 54 V70",
  "M590 360 V90 M582 360 H598 M584 190 H596 M584 160 H596 M582 90 H598",
  "M80 46 V82 M400 46 V360 M560 46 V82",
  "M88 34 A12 12 0 1 1 87.9 33.9 M408 34 A12 12 0 1 1 407.9 33.9 M568 34 A12 12 0 1 1 567.9 33.9",
  "M110 330 L200 190 M200 330 L290 190 M290 330 L380 190",
  "M420 360 L520 190",
];

export default function FacadeDrawing({
  survey,
  position,
  className,
}: {
  /** Avance del relevamiento: se dibuja mientras la sección entra en pantalla. */
  survey: MotionValue<number>;
  /** 1 = primera etapa, 4 = última. */
  position: MotionValue<number>;
  className?: string;
}) {
  const design = useTransform(position, [1.7, 2.45], [0, 1]);
  const technical = useTransform(position, [2.7, 3.45], [0, 1]);
  const built = useTransform(position, [3.7, 4.35], [0, 1]);
  // Las cotas quedan atrás cuando el local está construido.
  const notes = useTransform(built, [0, 1], [1, 0]);

  return (
    <svg viewBox="0 0 640 410" fill="none" className={className} aria-hidden="true">
      <motion.g style={{ opacity: built }}>
        <path d="M80 90 H560 V360 H80 Z" className="fill-crudo" />
        <path d="M80 90 H560 V160 H80 Z" className="fill-tierra" />
        <path d="M110 190 H380 V330 H110 Z M420 190 H520 V360 H420 Z" fill="#f3d9a4" />
        <path d="M104 190 L92 216 H398 L386 190 Z" className="fill-bronce" />
        <path d="M110 342 H200 V360 H110 Z" className="fill-noche" />
        <text
          x="326"
          y="134"
          textAnchor="middle"
          className="fill-crudo font-sans font-medium"
          fontSize="26"
          letterSpacing="10"
        >
          TU LOCAL
        </text>
      </motion.g>

      <Lines paths={SURVEY} progress={survey} className="stroke-arena-suave" width={1.25} />
      <motion.g style={{ opacity: notes }}>
        <Lines paths={TECHNICAL} progress={technical} className="stroke-bronce" width={1} />
      </motion.g>
      <Lines paths={DESIGN} progress={design} className="stroke-crudo" width={2} />
      {/* Al terminar la obra las líneas claras pasan a oscuras para leerse sobre la fachada */}
      <motion.g style={{ opacity: built }}>
        {DESIGN.map((d) => (
          <path key={d} d={d} className="stroke-noche" strokeWidth={2} />
        ))}
      </motion.g>
    </svg>
  );
}

function Lines({
  paths,
  progress,
  className,
  width,
}: {
  paths: string[];
  progress: MotionValue<number>;
  className: string;
  width: number;
}) {
  return paths.map((d) => (
    <motion.path key={d} d={d} className={className} strokeWidth={width} style={{ pathLength: progress }} />
  ));
}
