"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";

const navLinks = [
  { name: "Inicio", href: "/#hero" },
  { name: "Portfolio", href: "/#portfolio" },
  { name: "Servicios", href: "/#services" },
  { name: "Sobre Mí", href: "/#about" },
  { name: "FAQ", href: "/#faq" },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    firstLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      // Sobre las escenas a pantalla completa la barra sigue transparente.
      const overStage = [...document.querySelectorAll("[data-immersive]")].some((stage) => {
        const { top, bottom } = stage.getBoundingClientRect();
        return top <= 40 && bottom > 40;
      });
      setIsScrolled(window.scrollY > 50 && !overStage);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sobre el hero (foto con velo Noche) y sobre el menú móvil la marca va en Crudo;
  // al hacer scroll aparece el velo claro y pasa a Tierra.
  const onDark = !isScrolled || mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? "py-4" : "py-6"
      } ${isScrolled && !mobileMenuOpen ? "glass" : "bg-transparent"}`}
    >
      <div className="container mx-auto px-6 md:px-12 flex justify-between items-center">
        <Link
          href="/"
          aria-label="GD Estudio — Inicio"
          className={`z-50 relative flex items-baseline gap-2.5 transition-colors duration-300 ${
            onDark ? "text-crudo" : "text-tierra"
          }`}
        >
          <span className="text-[26px] leading-none font-medium tracking-wide">GD</span>
          <span
            className={`text-[11px] font-normal tracking-[0.5em] transition-colors duration-300 ${
              onDark ? "text-arena" : "text-bronce-texto"
            }`}
          >
            ESTUDIO
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-4 lg:gap-8 items-center">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-xs font-normal uppercase tracking-[0.1em] lg:tracking-[0.2em] whitespace-nowrap transition-colors duration-300 ${
                onDark
                  ? "text-crudo/80 hover:text-crudo"
                  : "text-texto-suave hover:text-tierra"
              }`}
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/#contact"
            className={`lg:ml-4 px-4 lg:px-6 py-2.5 text-xs font-normal uppercase tracking-[0.1em] lg:tracking-[0.2em] transition-colors duration-300 ${
              onDark
                ? "bg-crudo text-noche hover:bg-arena"
                : "bg-noche text-crudo hover:bg-tierra"
            }`}
          >
            Hablemos
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          ref={menuButtonRef}
          type="button"
          className={`md:hidden z-50 relative p-2 transition-colors duration-300 ${
            mobileMenuOpen ? "text-crudo" : onDark ? "text-crudo" : "text-tierra"
          }`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          onKeyDown={(event) => {
            if (!mobileMenuOpen || event.key !== "Tab" || !event.shiftKey) return;
            event.preventDefault();
            document.querySelector<HTMLAnchorElement>("#mobile-navigation a:last-child")?.focus();
          }}
          aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileMenuOpen ? "mobile-navigation" : undefined}
        >
          {mobileMenuOpen ? (
            <XMarkIcon className="w-6 h-6" />
          ) : (
            <Bars3Icon className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Nav Overlay */}
      {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            role="navigation"
            aria-label="Navegación móvil"
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;
              const links = event.currentTarget.querySelectorAll<HTMLAnchorElement>("a");
              if (event.shiftKey && document.activeElement === links[0]) {
                event.preventDefault();
                menuButtonRef.current?.focus();
              } else if (!event.shiftKey && document.activeElement === links[links.length - 1]) {
                event.preventDefault();
                menuButtonRef.current?.focus();
              }
            }}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-noche/95 backdrop-blur-xl z-40 flex flex-col justify-center items-center gap-8"
          >
            {navLinks.map((link, index) => (
              <Link
                key={link.name}
                ref={index === 0 ? firstLinkRef : undefined}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-xl font-normal uppercase tracking-[0.3em] text-arena hover:text-crudo transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-6 px-10 py-3.5 text-sm font-normal uppercase tracking-[0.25em] bg-crudo text-noche hover:bg-arena transition-colors"
            >
              Hablemos de tu proyecto
            </Link>
          </motion.div>
      )}
    </header>
  );
}
