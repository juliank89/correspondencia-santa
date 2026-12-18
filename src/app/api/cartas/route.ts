import { NextResponse } from "next/server";
import { db } from "@/lib/firestore";
import { type CartaReciente, MAX_CARTAS_RECIENTES } from "@/lib/santa";

function serializeTimestamp(value: unknown): string | null {
  if (!value) return null;
  if (
    typeof value === "object" &&
    "toDate" in value &&
    typeof (value as { toDate: unknown }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return String(value);
}

// En Next.js con cacheComponents habilitado, los Route Handlers sin 'use cache'
// son dinámicos por defecto al consultar fuentes de datos en tiempo de solicitud
// (la directiva 'dynamic' está deprecada e incompatible con cacheComponents).
export async function GET() {
  try {
    const snapshot = await db
      .collection("cartas")
      .orderBy("createdAt", "desc")
      .select("nombre", "ciudad", "respuesta", "createdAt")
      .limit(MAX_CARTAS_RECIENTES)
      .get();

    const cartas: CartaReciente[] = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        nombre: String(data.nombre ?? ""),
        ciudad: String(data.ciudad ?? ""),
        respuesta: String(data.respuesta ?? ""),
        createdAt: serializeTimestamp(data.createdAt),
      };
    });

    return NextResponse.json({ cartas }, { status: 200 });
  } catch (error) {
    console.error("Error al obtener cartas recientes de Firestore:", error);
    return NextResponse.json(
      {
        error: "No se pudieron obtener las cartas recientes en este momento.",
        cartas: [],
      },
      { status: 500 }
    );
  }
}
