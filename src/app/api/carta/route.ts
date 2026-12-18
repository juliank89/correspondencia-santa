import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { db, FieldValue } from "@/lib/firestore";
import {
  type CartaInput,
  registrarCarta,
  validarCartaInput,
} from "@/lib/santa";

const MODEL = "gemini-3.7-flash";

const SANTA_SYSTEM_INSTRUCTION =
  "Eres Santa Claus, sarcástico, ingenioso y de buen corazón, respondiendo cartas navideñas desde el Polo Norte. Responde siempre en español, con calidez, alegría, humor pícaro y espíritu navideño. Dirígete a la persona por su nombre, menciona su ciudad y comenta detalles específicos de su carta para que cada respuesta sea única y personalizada. Incorpora bromas y referencias mágicas al Polo Norte, los elfos y los renos cuando encajen naturalmente, sin perder la empatía ni resultar ofensivo. Adapta el tono al contenido de cada carta, especialmente si expresa preocupaciones o situaciones difíciles. Escribe entre 60 y 120 palabras, en un único texto breve, natural y cercano, ideal para una postal navideña. No incluyas encabezados ni firma final.";

function getAIClient() {
  return new GoogleGenAI({
    vertexai: true,
    project: process.env.GOOGLE_CLOUD_PROJECT || undefined,
    location: "global",
  });
}

async function generarRespuestaConGemini({
  nombre,
  ciudad,
  carta,
}: CartaInput): Promise<string | undefined> {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `Remitente: ${nombre}\nCiudad: ${ciudad}\nCarta:\n${carta}`,
    config: {
      systemInstruction: SANTA_SYSTEM_INSTRUCTION,
    },
  });

  return response.text?.trim() || undefined;
}

async function persistirCartaEnFirestore(
  datos: CartaInput & { respuesta: string }
): Promise<string | null> {
  try {
    const docRef = await db.collection("cartas").add({
      nombre: datos.nombre,
      ciudad: datos.ciudad,
      carta: datos.carta,
      respuesta: datos.respuesta,
      createdAt: FieldValue.serverTimestamp(),
    });
    return docRef.id;
  } catch (firestoreError) {
    console.error("Error al guardar la carta en Firestore:", firestoreError);
    return null;
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "El cuerpo de la solicitud debe ser JSON válido." },
      { status: 400 }
    );
  }

  const validacion = validarCartaInput(body);
  if (!validacion.ok) {
    return NextResponse.json({ error: validacion.error }, { status: 400 });
  }

  try {
    const respuesta = await generarRespuestaConGemini(validacion.data);

    if (!respuesta) {
      return NextResponse.json(
        {
          error:
            "Santa no pudo terminar de escribir la postal en este momento. Intenta de nuevo.",
        },
        { status: 502 }
      );
    }

    const registro = registrarCarta({
      ...validacion.data,
      respuesta,
    });

    const firestoreId = await persistirCartaEnFirestore({
      ...validacion.data,
      respuesta,
    });
    if (firestoreId) {
      registro.id = firestoreId;
    }

    return NextResponse.json(
      { respuesta: registro.respuesta, carta: registro },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al generar respuesta de Santa con Gemini:", error);
    return NextResponse.json(
      {
        error:
          "Los renos tuvieron problemas comunicándose con el taller de Santa. Intenta nuevamente.",
      },
      { status: 500 }
    );
  }
}
