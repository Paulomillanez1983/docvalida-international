# DocValida International (LegalDoc Bridge)

> Sistema desacoplado de digitalización certificada, integridad criptográfica y validación transfronteriza de documentos notariales y médicos (Argentina $\leftrightarrow$ España / UE).

---

## 🗺️ 1. El Mapa del Sistema (Living Architecture Map)

Este proyecto implementa una **Arquitectura Basada en Contratos y Aislamiento de Módulos**.
Toda la estructura y dependencias están formalizadas en `SYSTEM_MAP.json`.

### Protocolo de Modificación Segura
1. **Paso 1 Obligatorio:** Antes de tocar código, leer `SYSTEM_MAP.json`.
2. **Paso 2:** Identificar el módulo (`MOD-01` a `MOD-06`) y sus dependencias.
3. **Paso 3:** Realizar la modificación respetando los contratos de entrada y salida (`inputs` / `outputs`).
4. **Paso 4:** Actualizar la versión y el registro en el mapa.

---

## ⚖️ 2. Marco Legal Internacional (Argentina - España)

1. **Convenio de La Haya de 1961 (Apostilla e-APP):** Exime de legalización diplomática tradicional mediante el Código de Verificación Electrónica (CVE) expedido por Cancillería y Colegios Notariales.
2. **Reglamento eIDAS (UE N° 910/2014):** Reconoce la eficacia probatoria y admisibilidad de la firma electrónica y sellado de tiempo en toda la Unión Europea.
3. **Ley Argentina N° 25.506:** Equipara la firma digital al soporte papel y da plena validez probatoria a documentos electrónicos oficiales.

---

## 🚀 3. Módulos del Sistema

- **MOD-01-SCANNER:** Ingesta y optimización óptica de documentos y fojas físicas.
- **MOD-02-CRYPTO:** Cálculo de Hash criptográfico SHA-256 / SHA-512 y sellado de tiempo (TSA).
- **MOD-03-LEGAL:** Registro de actas notariales, Colegio de Escribanos y e-Apostilla (CVE).
- **MOD-04-CERTIFICATE:** Generador de Certificado de Veracidad Digital en PDF con código QR.
- **MOD-05-VERIFIER:** Portal de consulta pública para juzgados, clínicas y entidades en España.
- **MOD-06-CALCULATOR:** Monitor en tiempo real de ahorro logístico frente a DHL/FedEx ($330.000+ ARS / envío).

---

## 🛠️ Tecnologías y Despliegue Coste Cero
- **Frontend / Core:** React + Vite + TypeScript + Tailwind CSS
- **Criptografía:** Web Crypto API nativa (`crypto.subtle`)
- **PDF y QR:** jsPDF + qrcode.react
- **Hosting:** Vercel (Hobby Tier Gratuito)
- **Base de Datos / Storage:** Supabase (Free Tier / Client SDK) + IndexedDB
