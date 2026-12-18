export const MAX_CARTA_LENGTH = 500;
export const MAX_CARTAS_RECIENTES = 20;
const MAX_STORED_CARTAS = 50;

export type CartaField = "nombre" | "ciudad" | "carta";

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaRecord extends CartaInput {
  id: string;
  respuesta: string;
  fecha: string;
}

export interface CartaReciente {
  id: string;
  nombre: string;
  ciudad: string;
  respuesta: string;
  createdAt?: string | null;
  fecha?: string;
  carta?: string;
}

export type CartaValidationResult =
  | { ok: true; data: CartaInput }
  | { ok: false; field?: CartaField; error: string };

/**
 * Valida y normaliza los campos de entrada para enviar una carta a Santa.
 * Compartida entre el cliente y POST /api/carta.
 */
export function validarCartaInput(input: unknown): CartaValidationResult {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Datos inválidos." };
  }

  const { nombre, ciudad, carta } = input as Record<string, unknown>;

  if (
    typeof nombre !== "string" ||
    typeof ciudad !== "string" ||
    typeof carta !== "string"
  ) {
    return { ok: false, error: "Todos los campos son obligatorios." };
  }

  const nombreLimpio = nombre.trim();
  const ciudadLimpia = ciudad.trim();
  const cartaLimpia = carta.trim();

  if (!nombreLimpio) {
    return {
      ok: false,
      field: "nombre",
      error: "Por favor escribe tu nombre antes de enviar la carta.",
    };
  }

  if (!ciudadLimpia) {
    return {
      ok: false,
      field: "ciudad",
      error:
        "Por favor escribe tu ciudad para que el trineo sepa adónde ir.",
    };
  }

  if (!cartaLimpia) {
    return {
      ok: false,
      field: "carta",
      error: "Tu carta para Santa no puede ir vacía.",
    };
  }

  if (cartaLimpia.length > MAX_CARTA_LENGTH) {
    return {
      ok: false,
      field: "carta",
      error: `Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
    };
  }

  return {
    ok: true,
    data: {
      nombre: nombreLimpio,
      ciudad: ciudadLimpia,
      carta: cartaLimpia,
    },
  };
}

type PlantillaRespuesta = (datos: CartaInput) => string;

const PLANTILLAS_SANTA: PlantillaRespuesta[] = [
  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Querido/a ${nombre} en ${ciudad}, muchas gracias por escribirme esta carta tan especial. Mientras la leía junto a la chimenea del Polo Norte, los elfos sonreían sin parar preparando los últimos detalles en el taller. Ya estoy revisando la ruta de mi trineo para asegurarme de pasar por ${ciudad} bajo las estrellas. ¡Sigue compartiendo alegría y nos vemos muy pronto en Nochebuena!`,

  ({ nombre, ciudad }) =>
    `¡Hola, ${nombre}! Qué emoción recibir noticias tuyas desde ${ciudad}. Te agradezco de corazón por tu carta y por cada palabra que pusiste en ella. Rodolfo ya tiene su nariz brillando con fuerza para guiar el trineo entre las nubes, y los elfos están envolviendo con mucho cariño los paquetes de esta temporada. ¡Guarda un poco de magia navideña en ${ciudad} hasta nuestra llegada!`,

  ({ nombre, ciudad }) =>
    `Querido/a ${nombre}, tu carta llegó volando hasta mi buzón nevado desde ${ciudad} y nos llenó el taller de sonrisas. Muchas gracias por tomarte el tiempo de escribirme. Ahora mismo los elfos están afinando los cascabeles del trineo mientras Rodolfo practica sus mejores giros en el cielo invernal. ¡Te mando un abrazo enorme del Polo Norte hasta ${ciudad}!`,

  ({ nombre, ciudad }) =>
    `¡Jo, jo, jo! Gracias por tu hermosa carta, ${nombre}. Saber que nos escribes desde ${ciudad} hace que el frío del Polo Norte se sienta mucho más cálido. Los elfos ya tomaron nota en nuestro gran libro dorado y están preparando todo junto al trineo para que la noche mágica llegue puntual a ${ciudad}. ¡Que nunca falten la ilusión y los buenos deseos en tu hogar!`,
];

/**
 * Genera una respuesta festiva de Santa usando plantillas locales (utilidad auxiliar / fallback).
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const semilla = `${nombre.trim()}:${ciudad.trim()}:${carta.trim()}`;
  let hash = 0;

  for (let i = 0; i < semilla.length; i += 1) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }

  const plantilla = PLANTILLAS_SANTA[hash % PLANTILLAS_SANTA.length];
  return plantilla({
    nombre: nombre.trim(),
    ciudad: ciudad.trim(),
    carta: carta.trim(),
  });
}

const globalForCartas = globalThis as typeof globalThis & {
  __correspondenciaSantaCartas?: CartaRecord[];
};

function getStore(): CartaRecord[] {
  if (!globalForCartas.__correspondenciaSantaCartas) {
    globalForCartas.__correspondenciaSantaCartas = [];
  }
  return globalForCartas.__correspondenciaSantaCartas;
}

export function registrarCarta(
  input: CartaInput & { respuesta: string }
): CartaRecord {
  const nombre = input.nombre.trim();
  const ciudad = input.ciudad.trim();
  const carta = input.carta.trim();
  const respuesta = input.respuesta.trim();

  const registro: CartaRecord = {
    id: crypto.randomUUID(),
    nombre,
    ciudad,
    carta,
    respuesta,
    fecha: new Date().toISOString(),
  };

  const store = getStore();
  store.unshift(registro);

  if (store.length > MAX_STORED_CARTAS) {
    store.length = MAX_STORED_CARTAS;
  }

  return registro;
}

export function guardarCarta(input: CartaInput): CartaRecord {
  const respuesta = generarRespuesta(input);
  return registrarCarta({ ...input, respuesta });
}

export function obtenerCartasRecientes(): CartaRecord[] {
  return [...getStore()];
}
