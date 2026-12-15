import { LegalDocument } from '../types';

const STORAGE_KEY = 'docvalida_international_documents_v1';

export const initialSampleDocuments: LegalDocument[] = [
  {
    id: 'DOC-ARG-ES-2026-001',
    title: 'Informe Psiquiátrico Pericial & Aval Colegio de Médicos',
    documentType: 'DICTAMEN_PSIQUIATRICO',
    createdAt: '2026-12-14T14:32:00.000Z',
    pages: [
      {
        id: 'p1',
        dataUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&q=80&w=800',
        pageNumber: 1,
        fileName: 'dictamen_pericial_psiquiatrico_p1.pdf',
        fileSize: 420000
      },
      {
        id: 'p2',
        dataUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=800',
        pageNumber: 2,
        fileName: 'legalizacion_colegio_escribanos_p2.pdf',
        fileSize: 380000
      }
    ],
    crypto: {
      hashSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      hashSha512: 'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e',
      timestamp: '2026-12-14T14:32:00.000Z',
      nonce: 'TSA-AR-883921-X',
      verificationToken: 'DV-ES-AR-99214-VERIFIED'
    },
    legal: {
      actaNumero: 'Acta Notarial Fojas B-0049281',
      escribanoNombre: 'Dra. María Elena Gutiérrez',
      matricula: 'Matrícula Notarial N° 4120 - Reg. 182',
      colegioEscribanos: 'Colegio de Escribanos de la Provincia de Córdoba',
      eApostilleCve: 'AR-APOSTILLE-2026-GEDO-8839201',
      fechaLegalizacion: '2026-12-14',
      entidadOrigen: 'Ministerio de Salud & Colegio de Médicos',
      paisOrigen: 'Argentina',
      paisDestino: 'España (Comunidad de Madrid)',
      observaciones: 'Documento original exhibido ante notario. Validez plena conforme al Convenio de La Haya del 5 de octubre de 1961.'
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
    return JSON.parse(raw);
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
