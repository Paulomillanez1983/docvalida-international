export interface DocumentPage {
  id: string;
  dataUrl: string;
  pageNumber: number;
  fileName: string;
  fileSize: number;
}

export interface CryptoProof {
  hashSha256: string;
  hashSha512: string;
  timestamp: string;
  nonce: string;
  verificationToken: string;
}

export interface NotarialData {
  actaNumero: string;
  escribanoNombre: string;
  matricula: string;
  colegioEscribanos: string;
  eApostilleCve: string;
  fechaLegalizacion: string;
  entidadOrigen: string;
  paisOrigen: string;
  paisDestino: string;
  observaciones: string;
}

export interface LegalDocument {
  id: string;
  title: string;
  documentType: 'DICTAMEN_PSIQUIATRICO' | 'HISTORIA_CLINICA' | 'ACTA_NOTARIAL' | 'PODER_LEGAL' | 'OTRO';
  createdAt: string;
  pages: DocumentPage[];
  crypto: CryptoProof;
  legal: NotarialData;
  status: 'LEGALIZADO_VERIFICADO' | 'PENDIENTE_APOSTILLA' | 'BORRADOR';
  estimatedSavingsArs: number;
  estimatedSavingsEur: number;
}

export interface SystemModule {
  id: string;
  name: string;
  path: string;
  status: 'active' | 'maintenance' | 'deprecated';
  responsibility: string;
  inputs: string[];
  outputs: string[];
  dependencies: string[];
}
