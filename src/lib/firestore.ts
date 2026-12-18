import { Firestore, FieldValue } from "@google-cloud/firestore";

// Inicializa Firestore utilizando Application Default Credentials (ADC)
// Sin credenciales duras ni archivos JSON explícitos.
export const db = new Firestore({
  projectId: process.env.GOOGLE_CLOUD_PROJECT || undefined,
});

export { FieldValue };
