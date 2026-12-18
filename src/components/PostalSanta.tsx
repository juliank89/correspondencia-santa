import { formatearFecha } from "@/lib/format";
import type { CartaRecord } from "@/lib/santa";

interface PostalSantaProps {
  isSubmitting: boolean;
  postalActual: CartaRecord | null;
}

export function PostalSanta({ isSubmitting, postalActual }: PostalSantaProps) {
  if (isSubmitting) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-dashed border-[#B9A5E8]/75 bg-[#EFEBFB] p-8 text-center"
      >
        <p className="font-serif text-lg font-bold text-[#35205F]">
          Los elfos están entregando tu carta...
        </p>
        <p className="mt-2 text-sm text-[#172B55]">
          Rodolfo está iluminando el camino hacia el taller de Santa.
        </p>
      </div>
    );
  }

  if (!postalActual) {
    return (
      <div className="rounded-xl border border-dashed border-[#B9A5E8]/70 bg-[#F0EEFA] p-7 text-center">
        <p className="font-serif text-lg font-semibold text-[#35205F]">
          Tu buzón está esperando una carta
        </p>
        <p className="mt-2 text-sm text-[#172B55] max-w-md mx-auto">
          Escribe tu mensaje en el panel izquierdo y presiona{" "}
          <strong className="font-semibold text-[#35205F]">
            Enviar carta al Polo Norte
          </strong>{" "}
          para recibir aquí la postal de Santa.
        </p>
      </div>
    );
  }

  return (
    <article
      aria-live="polite"
      className="postcard-stamp-border rounded-lg shadow-[0_12px_28px_-10px_rgba(23,43,85,0.28)]"
    >
      <div className="rounded-md border border-[#B9A5E8]/45 bg-[#F8FAFF] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#35205F]/15 pb-4 mb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#172B55]">
              Tarjeta Postal · Correo Aéreo
            </p>
            <h3 className="font-serif text-lg sm:text-xl font-bold text-[#35205F] mt-1">
              Para {postalActual.nombre} en {postalActual.ciudad}
            </h3>
          </div>

          <div aria-hidden="true" className="relative flex items-center gap-2">
            <div className="hidden sm:flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-[#35205F]/45 text-center leading-tight -rotate-12">
              <span className="text-[8px] font-bold uppercase tracking-wider text-[#35205F]/80">
                Polo
                <br />
                Norte
              </span>
            </div>
            <div className="postage-stamp p-1.5 shadow-xs border border-[#B9A5E8]/60">
              <div className="flex flex-col items-center justify-center border border-[#35205F]/45 bg-[#EAE7F6] px-2.5 py-1.5 text-center">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#35205F]">
                  Correo Real
                </span>
                <svg
                  viewBox="0 0 24 24"
                  className="my-0.5 h-4 w-4 text-[#172B55]"
                  fill="currentColor"
                >
                  <path d="M12 2l2.4 4.8L20 7.6l-4 3.9.9 5.5-4.9-2.6L7.1 17l.9-5.5-4-3.9 5.6-.8L12 2z" />
                </svg>
                <span className="font-serif text-[10px] font-bold text-[#172B55]">
                  25 DIC
                </span>
              </div>
            </div>
          </div>
        </div>

        <p className="font-handwriting text-2xl sm:text-[1.65rem] leading-[1.45] text-[#172B55]">
          {postalActual.respuesta}
        </p>

        {postalActual.carta && (
          <div className="mt-5 rounded-lg border border-[#A9DDF5]/70 bg-[#EEF4FC] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#35205F]">
              Tu carta enviada
            </p>
            <p className="mt-1 text-sm italic text-[#172B55]">
              &ldquo;{postalActual.carta}&rdquo;
            </p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-end justify-between gap-2 border-t border-[#35205F]/15 pt-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#394A73]">
              Con cariño,
            </p>
            <p className="font-handwriting text-2xl sm:text-[1.75rem] font-bold text-[#35205F] leading-none mt-0.5">
              Santa Claus, Polo Norte
            </p>
          </div>
          <span className="text-xs font-medium text-[#394A73]">
            {formatearFecha(postalActual.fecha)}
          </span>
        </div>
      </div>
    </article>
  );
}
