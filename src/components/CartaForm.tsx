"use client";

import { type FormEvent, type RefObject, useId } from "react";
import { type CartaField, MAX_CARTA_LENGTH } from "@/lib/santa";

const SUGERENCIAS_RAPIDAS = [
  "Este año me porté muy bien y ayudé en casa.",
  "Me gustaría pedir un libro de aventuras y mucha salud para mi familia.",
  "¿Cómo están Rodolfo y los elfos preparando el trineo?",
  "Te dejaré galletas con leche junto al árbol en Nochebuena.",
];

interface CartaFormProps {
  nombre: string;
  ciudad: string;
  carta: string;
  isSubmitting: boolean;
  errorMsg: string | null;
  invalidField: CartaField | null;
  nombreRef: RefObject<HTMLInputElement | null>;
  ciudadRef: RefObject<HTMLInputElement | null>;
  cartaRef: RefObject<HTMLTextAreaElement | null>;
  onNombreChange: (value: string) => void;
  onCiudadChange: (value: string) => void;
  onCartaChange: (value: string) => void;
  onSugerenciaClick: (texto: string) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

export function CartaForm({
  nombre,
  ciudad,
  carta,
  isSubmitting,
  errorMsg,
  invalidField,
  nombreRef,
  ciudadRef,
  cartaRef,
  onNombreChange,
  onCiudadChange,
  onCartaChange,
  onSugerenciaClick,
  onSubmit,
}: CartaFormProps) {
  const headingId = useId();
  const nombreId = useId();
  const ciudadId = useId();
  const cartaId = useId();
  const cartaHintId = useId();
  const errorId = useId();

  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;

  return (
    <section
      aria-labelledby={headingId}
      className="lg:col-span-6 rounded-2xl border border-[#B9A5E8]/35 bg-[#F8FAFF]/95 p-5 sm:p-7 shadow-[0_18px_42px_-16px_rgba(12,15,40,0.55)] backdrop-blur-md ring-1 ring-inset ring-[#A9DDF5]/30"
    >
      <div className="mb-5 border-b border-[#35205F]/15 pb-4">
        <h2
          id={headingId}
          className="font-serif text-xl sm:text-2xl font-bold text-[#35205F]"
        >
          Escribe tu carta para Santa
        </h2>
        <p className="mt-1 text-sm text-[#394A73]">
          Completa tus datos para que los elfos entreguen tu mensaje hoy mismo.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        aria-labelledby={headingId}
        noValidate
        className="space-y-5"
      >
        <div>
          <label
            htmlFor={nombreId}
            className="block text-sm font-semibold text-[#172B55] mb-1.5"
          >
            Tu nombre <span aria-hidden="true" className="text-[#35205F]">*</span>
          </label>
          <input
            ref={nombreRef}
            id={nombreId}
            name="nombre"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            maxLength={80}
            value={nombre}
            onChange={(e) => onNombreChange(e.target.value)}
            aria-invalid={invalidField === "nombre" ? "true" : undefined}
            aria-describedby={
              errorMsg && invalidField === "nombre" ? errorId : undefined
            }
            placeholder="Ej. Sofía Martínez"
            className="w-full min-h-12 rounded-xl border border-[#35205F]/25 bg-white px-4 py-3 text-base text-[#172B55] placeholder:text-[#657396] transition focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2 aria-[invalid=true]:border-[#881337]"
          />
        </div>

        <div>
          <label
            htmlFor={ciudadId}
            className="block text-sm font-semibold text-[#172B55] mb-1.5"
          >
            Tu ciudad <span aria-hidden="true" className="text-[#35205F]">*</span>
          </label>
          <input
            ref={ciudadRef}
            id={ciudadId}
            name="ciudad"
            type="text"
            required
            autoComplete="address-level2"
            enterKeyHint="next"
            maxLength={80}
            value={ciudad}
            onChange={(e) => onCiudadChange(e.target.value)}
            aria-invalid={invalidField === "ciudad" ? "true" : undefined}
            aria-describedby={
              errorMsg && invalidField === "ciudad" ? errorId : undefined
            }
            placeholder="Ej. Bogotá, Madrid, Ciudad de México"
            className="w-full min-h-12 rounded-xl border border-[#35205F]/25 bg-white px-4 py-3 text-base text-[#172B55] placeholder:text-[#657396] transition focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2 aria-[invalid=true]:border-[#881337]"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <label
              htmlFor={cartaId}
              className="block text-sm font-semibold text-[#172B55]"
            >
              Tu carta para Santa{" "}
              <span aria-hidden="true" className="text-[#35205F]">*</span>
            </label>
            <span
              id={cartaHintId}
              className={`text-xs font-semibold tabular-nums ${
                caracteresRestantes <= 40
                  ? "text-[#881337]"
                  : "text-[#394A73]"
              }`}
            >
              {carta.length}/{MAX_CARTA_LENGTH} caracteres
            </span>
          </div>
          <textarea
            ref={cartaRef}
            id={cartaId}
            name="carta"
            required
            rows={4}
            maxLength={MAX_CARTA_LENGTH}
            value={carta}
            onChange={(e) => onCartaChange(e.target.value)}
            aria-invalid={invalidField === "carta" ? "true" : undefined}
            aria-describedby={
              errorMsg && invalidField === "carta"
                ? `${cartaHintId} ${errorId}`
                : cartaHintId
            }
            placeholder="Querido Santa, este año quiero contarte..."
            className="w-full min-h-32 rounded-xl border border-[#35205F]/25 bg-white px-4 py-3 text-base leading-relaxed text-[#172B55] placeholder:text-[#657396] transition focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2 aria-[invalid=true]:border-[#881337]"
          />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#35205F] mb-2">
            Sugerencias rápidas para tu carta
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGERENCIAS_RAPIDAS.map((sugerencia) => (
              <button
                key={sugerencia}
                type="button"
                onClick={() => onSugerenciaClick(sugerencia)}
                className="min-h-10 rounded-full border border-[#B9A5E8]/60 bg-[#EFEBFB] px-3.5 py-1.5 text-left text-xs font-medium text-[#172B55] transition hover:border-[#35205F]/45 hover:bg-[#E2DCF8] focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2"
              >
                + {sugerencia}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div
            id={errorId}
            role="alert"
            className="rounded-xl border border-[#881337]/30 bg-[#FDF2F6] px-4 py-3 text-sm font-medium text-[#881337]"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-12 rounded-xl border border-[#A9DDF5]/35 bg-gradient-to-r from-[#35205F] via-[#27265B] to-[#172B55] px-5 py-3.5 text-base font-semibold text-[#F8FAFF] shadow-[0_10px_24px_-8px_rgba(23,43,85,0.55)] transition hover:from-[#432977] hover:to-[#1F3A70] disabled:cursor-wait disabled:opacity-75 focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2"
        >
          {isSubmitting
            ? "Los elfos están entregando tu carta..."
            : "Enviar carta al Polo Norte"}
        </button>
      </form>
    </section>
  );
}
