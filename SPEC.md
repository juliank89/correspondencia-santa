# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta a Santa Claus (indicando su nombre, ciudad y mensaje), enviarla al Polo Norte y recibir una respuesta inmediata en formato de postal festiva, además de consultar las cartas enviadas recientemente.

El proyecto está construido desde cero para ejecutarse de forma sencilla en local y desplegarse en producción en **Google Cloud Run**.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, `output: "standalone"`)
- **Lenguaje:** TypeScript (`^5`)
- **UI y Estilos:** React `19.3.1` y Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Tipografías:** `Fraunces`, `Plus Jakarta Sans` y `Caveat` (`--font-handwriting`) mediante `next/font/google`
- **IA Generativa:** `@google/genai` (`^3.9.0`) sobre Vertex AI (`vertexai: true`, `location: "global"`, modelo `gemini-3.7-flash`)
- **Base de datos:** `@google-cloud/firestore` (`^9.4.1`) utilizando Application Default Credentials (ADC)
- **Contenedor y Despliegue:** Docker multi-etapa (`node:22-alpine`, `0.0.0.0:8080`) preparado para Google Cloud Run
- **Calidad de código:** ESLint (`eslint-config-next`)

---

## 3. Funcionalidades

### Formulario de envío
- Ubicado en el panel izquierdo de la interfaz principal (`src/components/CartaForm.tsx`, orquestado desde `src/app/page.tsx`).
- Incluye 3 campos obligatorios:
  - **Tu nombre** (`nombre`)
  - **Tu ciudad** (`ciudad`)
  - **Tu carta para Santa** (`carta`, con contador en tiempo real y límite máximo de `500` caracteres)
- **Chips de sugerencias rápidas:** botones que permiten insertar frases navideñas de ejemplo en la carta con un clic.
- **Validación compartida:** comprueba tanto en el cliente como en el servidor (`POST /api/carta`) mediante `validarCartaInput` (`src/lib/santa.ts`) que ningún campo esté vacío y que la carta no supere los `500` caracteres (`MAX_CARTA_LENGTH`).
- **Estado de carga:** al enviar el formulario, el botón se deshabilita temporalmente y se muestra el mensaje *"Los elfos están entregando tu carta..."*.

### Postal de Santa
- Ubicada en la primera pestaña del buzón postal navideño (`src/components/PostalSanta.tsx` dentro de `src/components/BuzonNavideno.tsx`).
- Muestra la respuesta generada para la carta recién enviada —o la carta seleccionada desde **Cartas recientes**— en un diseño de postal realista con borde perforado tipo sello postal (`.postcard-stamp-border`), estampilla dentada (`.postage-stamp`) y matasellos del Polo Norte, encabezado personalizado (`Para <nombre> en <ciudad>`), mensaje en tipografía manuscrita (`Caveat`), copia de la carta enviada (cuando está disponible), firma *"Santa Claus, Polo Norte"* y fecha.
- La respuesta se genera en `POST /api/carta` (`src/app/api/carta/route.ts`) mediante el SDK `@google/genai` inicializado de forma perezosa (`getAIClient()`) con Vertex AI (`vertexai: true`, `project: process.env.GOOGLE_CLOUD_PROJECT || undefined`, `location: "global"`) y el modelo `gemini-3.7-flash` (`MODEL`), usando `SANTA_SYSTEM_INSTRUCTION` en español para que Santa Claus responda de forma personalizada según el nombre, la ciudad y el contenido de la carta.
- **Persistencia en Firestore:** Al generarse la respuesta, se guarda el registro en la colección `cartas` de Firestore con los campos `nombre`, `ciudad`, `carta`, `respuesta` y `createdAt: FieldValue.serverTimestamp()`. Esta operación se ejecuta en un bloque `try/catch` para que, en caso de cualquier error en la base de datos, el error se registre en logs pero no impida entregar la respuesta generada al usuario.

### Cartas recientes
- Ubicada en la segunda pestaña del buzón postal navideño (`src/components/CartasRecientes.tsx`).
- Al cargar la página consulta `GET /api/cartas` (`src/app/api/cartas/route.ts`), el cual retorna las 20 cartas más recientes (`MAX_CARTAS_RECIENTES`) desde Firestore ordenadas por `createdAt` descendente, proyectando únicamente los campos `id`, `nombre`, `ciudad`, `respuesta` y `createdAt` mediante `.select(...)`.
- Se actualiza automáticamente en la interfaz al enviar una nueva carta.
- Cada entrada muestra el remitente, la ciudad, la fecha formateada y la respuesta recibida de Santa, y puede seleccionarse para abrirla directamente en la pestaña **Postal de Santa**.

### Identidad visual y ambiente
- **Paleta navideña:** morado profundo (`#35205F`) como color principal, azul noche (`#172B55`) como secundario, azul hielo (`#A9DDF5`) y lavanda (`#B9A5E8`) para acentos, y blanco nieve (`#F8FAFF`) para superficies y textos sobre fondos oscuros, con degradado suave morado-azul en el fondo y en el botón de envío.
- **Animación de nieve sutil:** copos pequeños y semitransparentes en segundo plano (`.snow-backdrop`) animados únicamente con `transform: translate3d(...)` en compositor GPU, sin bloquear interacciones (`pointer-events: none`), con una sola capa en móviles (`max-width: 640px`) y desactivados cuando el sistema solicita `prefers-reduced-motion: reduce`.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── carta/
│   │   │   │   └── route.ts    # Endpoint POST (genera respuesta con Gemini y persiste en Firestore)
│   │   │   └── cartas/
│   │   │       └── route.ts    # Endpoint GET (retorna las 20 cartas más recientes de Firestore)
│   │   ├── globals.css         # Estilos globales, paleta morado-azul, postal y nieve
│   │   ├── layout.tsx          # Layout raíz, idioma "es", fuentes y metadata
│   │   └── page.tsx            # Orquestador principal en dos paneles (estado y layout)
│   ├── components/
│   │   ├── BuzonNavideno.tsx   # Contenedor del buzón con pestañas accesibles
│   │   ├── CartaForm.tsx       # Formulario de envío, contador y sugerencias rápidas
│   │   ├── CartasRecientes.tsx # Lista seleccionable de cartas recientes
│   │   └── PostalSanta.tsx     # Vista de la postal navideña con sello y matasellos
│   └── lib/
│       ├── firestore.ts        # Inicialización del cliente de Cloud Firestore con ADC
│       ├── format.ts           # Formateo de fechas en español (formatearFecha)
│       ├── santa.test.ts       # Pruebas unitarias de validación y fallback (node:test)
│       └── santa.ts            # validarCartaInput(), registrarCarta(), store y plantillas fallback
├── public/                     # Recursos estáticos
├── next.config.ts              # Configuración de Next.js con output: "standalone" y cacheComponents
├── Dockerfile                  # Build multi-etapa para Cloud Run (puerto 8080, 0.0.0.0)
├── .dockerignore               # Exclusiones para build de Docker
├── .gcloudignore               # Exclusiones para despliegue con gcloud
├── .gitignore                  # Exclusiones estándar de Next.js y archivos .env*
├── package.json                # Dependencias y scripts (dev, build, start, lint)
└── SPEC.md                     # Especificación del proyecto
```

---

## 5. Cómo correr en local

### Requisitos previos
- Node.js 20 o superior (probado en Node.js `v24.18.0`) y `npm`.
- Credenciales de Google Cloud (Application Default Credentials) configuradas para las llamadas a Vertex AI y Firestore en local:
  ```bash
  gcloud auth application-default login
  ```
  *(O definir `GOOGLE_APPLICATION_CREDENTIALS` apuntando a una llave JSON de cuenta de servicio con permisos de Vertex AI y Firestore).*

### Pasos
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

### Verificación de build de producción (`standalone`) y pruebas
```bash
node --test src/lib/santa.test.ts
npm run lint
npm run build
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```

---

## 6. Cómo desplegar en Cloud Run

### Requisitos previos
- Tener instalado y autenticado Google Cloud CLI (`gcloud init`).
- Tener un proyecto de Google Cloud con facturación habilitada y las APIs de **Cloud Run**, **Cloud Build**, **Vertex AI** (`aiplatform.googleapis.com`) y **Cloud Firestore** (`firestore.googleapis.com`) activas.

### Despliegue directo desde el código fuente
Desde la raíz del proyecto, ejecuta:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --update-env-vars GOOGLE_CLOUD_PROJECT=<TU_PROJECT_ID>
```

`gcloud` utilizará `.gcloudignore` para subir solo los archivos necesarios, construirá la imagen con el `Dockerfile` multi-etapa (que expone el puerto `8080` en `0.0.0.0` ejecutando `node server.js`) y publicará la URL HTTPS del servicio.

---

## 7. Decisiones tomadas

- **Generación de respuestas con Gemini en Vertex AI:** `POST /api/carta` (`src/app/api/carta/route.ts`) utiliza `@google/genai` con `vertexai: true`, `location: "global"`, `project: process.env.GOOGLE_CLOUD_PROJECT || undefined` y el modelo `gemini-3.7-flash` para responder cada carta en español con personalidad de Santa Claus, manteniendo `generarRespuesta` en `src/lib/santa.ts` como utilidad auxiliar.
- **Persistencia en Cloud Firestore con ADC y resiliencia:** Las cartas se guardan en la colección `cartas` de Firestore con `FieldValue.serverTimestamp()`. El acceso se autentica mediante Application Default Credentials (ADC), sin archivos de llaves en el código. Si Firestore falla, la respuesta generada se entrega al usuario y el error se reporta en logs.
- **Consulta optimizada de cartas recientes:** El endpoint `GET /api/cartas` (`src/app/api/cartas/route.ts`) consulta las 20 cartas más recientes ordenadas por `createdAt` descendente y proyecta únicamente los campos necesarios (`id`, `nombre`, `ciudad`, `respuesta`, `createdAt`).
- **Validación compartida:** La longitud máxima de `500` caracteres (`MAX_CARTA_LENGTH`) y la obligatoriedad de los 3 campos se validan mediante `validarCartaInput` (`src/lib/santa.ts`) tanto en el cliente (UX inmediata) como en el servidor (integridad de datos en `POST /api/carta`).
- **Modo `standalone` en Next.js:** Reduce el tamaño final de la imagen Docker al incluir únicamente el servidor y dependencias necesarias para producción en Cloud Run.

---

## 8. Pendientes

- **Pruebas de integración:** Agregar pruebas de integración para los endpoints `POST /api/carta` y `GET /api/cartas` (las pruebas unitarias de validaciones y lógica de fallback ya están cubiertas en `src/lib/santa.test.ts`).
