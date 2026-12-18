"use client";

import { Suspense, type FormEvent, useEffect, useRef, useState } from "react";
import { BuzonNavideno, type TabId } from "@/components/BuzonNavideno";
import { CartaForm } from "@/components/CartaForm";
import {
  type CartaField,
  type CartaReciente,
  type CartaRecord,
  MAX_CARTA_LENGTH,
  MAX_CARTAS_RECIENTES,
  validarCartaInput,
} from "@/lib/santa";

function CurrentYear() {
  return <span suppressHydrationWarning>{new Date().getFullYear()}</span>;
}

export default function Home() {
  const nombreRef = useRef<HTMLInputElement>(null);
  const ciudadRef = useRef<HTMLInputElement>(null);
  const cartaRef = useRef<HTMLTextAreaElement>(null);

  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("postal");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [invalidField, setInvalidField] = useState<CartaField | null>(null);

  const [postalActual, setPostalActual] = useState<CartaRecord | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaReciente[]>([]);
  const [isLoadingRecientes, setIsLoadingRecientes] = useState(true);

  useEffect(() => {
    let active = true;

    async function cargarRecientes() {
      try {
        const res = await fetch("/api/cartas", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaReciente[] };
        if (active && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Ignorar error inicial silenciosamente; el usuario puede enviar su carta igual
      } finally {
        if (active) {
          setIsLoadingRecientes(false);
        }
      }
    }

    void cargarRecientes();

    return () => {
      active = false;
    };
  }, []);

  function focusField(field?: CartaField) {
    if (field === "nombre") nombreRef.current?.focus();
    else if (field === "ciudad") ciudadRef.current?.focus();
    else if (field === "carta") cartaRef.current?.focus();
  }

  function handleFieldChange(field: CartaField, value: string) {
    if (field === "nombre") setNombre(value);
    else if (field === "ciudad") setCiudad(value);
    else setCarta(value);

    if (invalidField === field) setInvalidField(null);
    if (errorMsg) setErrorMsg(null);
  }

  function aplicarSugerencia(texto: string) {
    setErrorMsg(null);
    if (invalidField === "carta") {
      setInvalidField(null);
    }

    setCarta((prev) => {
      const actual = prev.trim();
      if (!actual) return texto.slice(0, MAX_CARTA_LENGTH);
      if (actual.includes(texto)) return prev;
      return `${actual} ${texto}`.slice(0, MAX_CARTA_LENGTH);
    });

    cartaRef.current?.focus();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const validacion = validarCartaInput({ nombre, ciudad, carta });
    if (!validacion.ok) {
      setInvalidField(validacion.field ?? null);
      setErrorMsg(validacion.error);
      focusField(validacion.field);
      return;
    }

    setInvalidField(null);
    setErrorMsg(null);
    setIsSubmitting(true);
    setActiveTab("postal");

    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validacion.data),
      });

      const data = (await res.json()) as {
        respuesta?: string;
        carta?: CartaRecord;
        error?: string;
      };

      if (!res.ok || !data.respuesta) {
        setErrorMsg(
          data.error ?? "Los renos encontraron una tormenta. Intenta de nuevo."
        );
        return;
      }

      const registro: CartaRecord = data.carta
        ? { ...data.carta, respuesta: data.respuesta }
        : {
            id: crypto.randomUUID(),
            ...validacion.data,
            respuesta: data.respuesta,
            fecha: new Date().toISOString(),
          };

      const nuevaReciente: CartaReciente = {
        ...registro,
        createdAt: registro.fecha,
      };

      setPostalActual(registro);
      setCartasRecientes((prev) =>
        [nuevaReciente, ...prev].slice(0, MAX_CARTAS_RECIENTES)
      );
      setCarta("");
    } catch {
      setErrorMsg(
        "No pudimos conectar con el Polo Norte. Revisa tu conexión e intenta otra vez."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSelectCarta(item: CartaReciente) {
    setPostalActual({
      id: item.id,
      nombre: item.nombre,
      ciudad: item.ciudad,
      carta: item.carta ?? "",
      respuesta: item.respuesta,
      fecha: item.createdAt ?? item.fecha ?? "",
    });
    setActiveTab("postal");
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <div className="snow-backdrop" aria-hidden="true" />

      <header className="sticky top-0 z-20 border-b border-[#B9A5E8]/20 bg-[#172B55]/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A9DDF5]">
              Oficina Postal del Polo Norte
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFF]">
              La Correspondencia de Santa
            </h1>
          </div>
          <p className="text-sm text-[#B9A5E8] max-w-md">
            Envía tu carta navideña y recibe una postal personalizada firmada
            desde el taller de Santa.
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 items-start">
          <CartaForm
            nombre={nombre}
            ciudad={ciudad}
            carta={carta}
            isSubmitting={isSubmitting}
            errorMsg={errorMsg}
            invalidField={invalidField}
            nombreRef={nombreRef}
            ciudadRef={ciudadRef}
            cartaRef={cartaRef}
            onNombreChange={(val) => handleFieldChange("nombre", val)}
            onCiudadChange={(val) => handleFieldChange("ciudad", val)}
            onCartaChange={(val) => handleFieldChange("carta", val)}
            onSugerenciaClick={aplicarSugerencia}
            onSubmit={handleSubmit}
          />

          <BuzonNavideno
            activeTab={activeTab}
            onTabChange={setActiveTab}
            isSubmitting={isSubmitting}
            postalActual={postalActual}
            cartasRecientes={cartasRecientes}
            isLoadingRecientes={isLoadingRecientes}
            onSelectCarta={handleSelectCarta}
          />
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#B9A5E8]/20 bg-[#172B55]/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm text-[#B9A5E8]">
          <p>
            <Suspense fallback={<span>····</span>}>
              <CurrentYear />
            </Suspense>
          </p>
          <p>Oficina Postal del Polo Norte - La Correspondencia de Santa</p>
        </div>
      </footer>
    </div>
  );
}
