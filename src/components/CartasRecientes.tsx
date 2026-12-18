import { formatearFecha } from "@/lib/format";
import type { CartaReciente } from "@/lib/santa";

interface CartasRecientesProps {
  isLoading: boolean;
  cartas: CartaReciente[];
  onSelectCarta: (carta: CartaReciente) => void;
}

export function CartasRecientes({
  isLoading,
  cartas,
  onSelectCarta,
}: CartasRecientesProps) {
  if (isLoading) {
    return (
      <p className="text-sm text-[#394A73] py-6 text-center">
        Revisando el archivo postal del Polo Norte...
      </p>
    );
  }

  if (cartas.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#B9A5E8]/70 bg-[#F0EEFA] p-7 text-center">
        <p className="font-serif text-base font-semibold text-[#35205F]">
          Aún no han llegado cartas hoy
        </p>
        <p className="mt-1.5 text-sm text-[#172B55]">
          Sé la primera persona en enviar su carta al Polo Norte.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3.5 max-h-[32rem] overflow-y-auto pr-1">
      {cartas.map((item) => {
        const fechaIso = item.createdAt ?? item.fecha ?? "";
        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelectCarta(item)}
              className="w-full text-left cursor-pointer rounded-xl border border-[#B9A5E8]/45 bg-white/90 p-4 shadow-xs transition hover:border-[#35205F]/45 focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-semibold text-sm text-[#35205F]">
                  {item.nombre}{" "}
                  <span className="font-normal text-[#394A73]">
                    · {item.ciudad}
                  </span>
                </p>
                <time
                  dateTime={fechaIso}
                  className="text-xs font-medium text-[#394A73]"
                >
                  {formatearFecha(fechaIso)}
                </time>
              </div>
              {item.carta && (
                <p className="mt-2 text-sm text-[#172B55]">
                  &ldquo;{item.carta}&rdquo;
                </p>
              )}
              <p className="mt-2.5 border-t border-[#B9A5E8]/35 pt-2.5 text-xs leading-relaxed text-[#35205F]">
                <strong className="font-semibold">Santa:</strong> {item.respuesta}
              </p>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
