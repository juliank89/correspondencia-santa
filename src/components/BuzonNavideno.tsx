"use client";

import { type KeyboardEvent, useId, useRef } from "react";
import type { CartaReciente, CartaRecord } from "@/lib/santa";
import { CartasRecientes } from "./CartasRecientes";
import { PostalSanta } from "./PostalSanta";

export type TabId = "postal" | "recientes";

interface BuzonNavidenoProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  isSubmitting: boolean;
  postalActual: CartaRecord | null;
  cartasRecientes: CartaReciente[];
  isLoadingRecientes: boolean;
  onSelectCarta: (carta: CartaReciente) => void;
}

export function BuzonNavideno({
  activeTab,
  onTabChange,
  isSubmitting,
  postalActual,
  cartasRecientes,
  isLoadingRecientes,
  onSelectCarta,
}: BuzonNavidenoProps) {
  const postalTabId = useId();
  const recientesTabId = useId();
  const postalPanelId = useId();
  const recientesPanelId = useId();

  const postalTabRef = useRef<HTMLButtonElement>(null);
  const recientesTabRef = useRef<HTMLButtonElement>(null);

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const nextTab: TabId = activeTab === "postal" ? "recientes" : "postal";
      onTabChange(nextTab);
      if (nextTab === "postal") {
        postalTabRef.current?.focus();
      } else {
        recientesTabRef.current?.focus();
      }
    }
  }

  return (
    <section
      aria-label="Buzón postal navideño"
      className="lg:col-span-6 rounded-2xl border border-[#B9A5E8]/35 bg-[#F8FAFF]/95 p-5 sm:p-7 shadow-[0_18px_42px_-16px_rgba(12,15,40,0.55)] backdrop-blur-md ring-1 ring-inset ring-[#A9DDF5]/30"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#35205F]/15 pb-4 mb-5">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#35205F]">
            Buzón Postal Navideño
          </h2>
          <p className="text-sm text-[#394A73]">
            Revisa tu postal de respuesta o las cartas recién llegadas.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Vistas del buzón"
          className="inline-flex rounded-xl border border-[#B9A5E8]/45 bg-[#EAE7F6] p-1 self-start sm:self-auto"
        >
          <button
            ref={postalTabRef}
            id={postalTabId}
            type="button"
            role="tab"
            aria-selected={activeTab === "postal"}
            aria-controls={postalPanelId}
            tabIndex={activeTab === "postal" ? 0 : -1}
            onClick={() => onTabChange("postal")}
            onKeyDown={handleTabKeyDown}
            className={`min-h-10 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2 ${
              activeTab === "postal"
                ? "bg-[#35205F] text-[#F8FAFF] shadow-xs"
                : "text-[#172B55] hover:text-[#35205F]"
            }`}
          >
            Postal de Santa
          </button>
          <button
            ref={recientesTabRef}
            id={recientesTabId}
            type="button"
            role="tab"
            aria-selected={activeTab === "recientes"}
            aria-controls={recientesPanelId}
            tabIndex={activeTab === "recientes" ? 0 : -1}
            onClick={() => onTabChange("recientes")}
            onKeyDown={handleTabKeyDown}
            className={`min-h-10 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-[#35205F] focus-visible:outline-offset-2 ${
              activeTab === "recientes"
                ? "bg-[#35205F] text-[#F8FAFF] shadow-xs"
                : "text-[#172B55] hover:text-[#35205F]"
            }`}
          >
            Cartas recientes ({cartasRecientes.length})
          </button>
        </div>
      </div>

      <div
        id={postalPanelId}
        role="tabpanel"
        aria-labelledby={postalTabId}
        hidden={activeTab !== "postal"}
      >
        <PostalSanta isSubmitting={isSubmitting} postalActual={postalActual} />
      </div>

      <div
        id={recientesPanelId}
        role="tabpanel"
        aria-labelledby={recientesTabId}
        hidden={activeTab !== "recientes"}
      >
        <CartasRecientes
          isLoading={isLoadingRecientes}
          cartas={cartasRecientes}
          onSelectCarta={onSelectCarta}
        />
      </div>
    </section>
  );
}
