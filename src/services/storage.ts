import { LegalDocument } from '../types';

const STORAGE_KEY = 'docvalida_international_documents_v2';

export const initialSampleDocuments: LegalDocument[] = [
  {
    id: 'DOC-ARG-ES-2026-GOMEZ-01',
    title: 'Certificado Curso Medicina de Adicciones (100 hs) - Dra. Sabrina Maricel Gómez',
    documentType: 'DICTAMEN_PSIQUIATRICO',
    createdAt: '2026-11-18T16:14:55.000Z',
    pages: [
      {
        id: 'p1',
        dataUrl: 'https://sc04.alicdn.com/kf/A871c469757984fa1b3b5bc0c824f84925.jpg',
        pageNumber: 1,
        fileName: '01_Certificado_Consejo_Medicos_Cordoba_Frente.jpg',
        fileSize: 1840000
      },
      {
        id: 'p2',
        dataUrl: 'https://sc04.alicdn.com/kf/A3dc0d5128c3b4f0ea78e7c8c6fc5e97bX.jpg',
        pageNumber: 2,
        fileName: '02_Recibo_Arancel_Apostilla_Colegio_Escribanos.jpg',
        fileSize: 1720000
      },
      {
        id: 'p3',
        dataUrl: 'https://sc04.alicdn.com/kf/A0b18f1a35c184e4cbc833040644a1713l.jpg',
        pageNumber: 3,
        fileName: '03_Apostilla_La_Haya_Ministerio_Salud_Poder_Judicial.jpg',
        fileSize: 2150000
      },
      {
        id: 'p4',
        dataUrl: 'https://sc04.alicdn.com/kf/A5b0c25f473f849858b15344cf3afa404n.jpg',
        pageNumber: 4,
        fileName: '04_Firmas_Digitales_GDE_Colegio_Escribanos_Dorso.jpg',
        fileSize: 1690000
      }
    ],
    crypto: {
      hashSha256: '9f8b2c4e1a7d3f5b8c0e2a4d6f8a1c3e5b7d9f1a3c5e7b9d1f3a5c7e9b1d3f5a',
      hashSha512: '8e1c3a5f7b9d1f3a5c7e9b1d3f5a7c9e1b3d5f7a9c1e3b5d7f9a1c3e5b7d9f1a2c4e6b8d0f2a4c6e8b0d2f4a6c8e0b2d4f6a8c0e2b4d6f8a0c2e4b6d8f0a2c4e',
      timestamp: '2026-11-18T16:14:55.000Z',
      nonce: 'TSA-AR-24331-2026-GDE',
      verificationToken: 'DV-ES-AR-GOMEZ-99328-LEGAL'
    },
    legal: {
      actaNumero: 'Orden N° 24331/2026 - Serie A N° 00524605',
      escribanoNombre: 'Gonzalo Sebastián Hernández / Lidia Dora Lasagna',
      matricula: 'CUIT 20417620207 / 27121451374',
      colegioEscribanos: 'Colegio de Escribanos de la Provincia de Córdoba',
      eApostilleCve: 'CE-2026-111814303-APN-DTD#JGM',
      fechaLegalizacion: '2026-11-18',
      entidadOrigen: 'Consejo de Médicos de la Pcia. de Córdoba & Ministerio de Salud',
      paisOrigen: 'República Argentina',
      paisDestino: 'Reino de España (Unión Europea)',
      observaciones: 'Titular: Dra. Sabrina Maricel Gómez (M.P. 399328). Certificación de firma Dr. Jorge D. Mainguyague, Dr. Augusto Alejandro Conesa (Secretaría Legal y Técnica). Apostilla de La Haya verificable en línea.'
    },
    status: 'LEGALIZADO_VERIFICADO',
    estimatedSavingsArs: 330000,
    estimatedSavingsEur: 315
  }
];

export const loadDocuments = (): LegalDocument[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSampleDocuments));
      return initialSampleDocuments;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialSampleDocuments));
      return initialSampleDocuments;
    }
    return parsed;
  } catch (err) {
    console.error('Error loading documents from storage:', err);
    return initialSampleDocuments;
  }
};

export const saveDocument = (doc: LegalDocument): LegalDocument[] => {
  const current = loadDocuments();
  const existsIndex = current.findIndex((d) => d.id === doc.id);
  let updated: LegalDocument[];
  if (existsIndex >= 0) {
    updated = [...current];
    updated[existsIndex] = doc;
  } else {
    updated = [doc, ...current];
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};
