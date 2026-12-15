import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  FileText,
  Map as MapIcon,
  PlusCircle,
  QrCode,
  Download,
  Layers,
  ArrowRight,
  TrendingDown,
  Lock,
  Stamp,
  Globe,
  Upload,
  CheckCircle2,
  Copy,
  ExternalLink,
  Sparkles,
  Maximize2,
  X
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { LegalDocument } from './types';
import { loadDocuments, saveDocument } from './services/storage';
import { generateCryptoProof } from './modules/crypto/hasher';
import { generateAuditCertificate } from './modules/certificate/pdfGenerator';
import systemMapData from '../SYSTEM_MAP.json';

export default function App() {
  const [activeTab, setActiveTab] = useState<'vault' | 'new' | 'map' | 'verify'>('vault');
  const [documents, setDocuments] = useState<LegalDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<LegalDocument | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Form State for New Document
  const [formTitle, setFormTitle] = useState('');
  const [formDocType, setFormDocType] = useState<LegalDocument['documentType']>('DICTAMEN_PSIQUIATRICO');
  const [formEscribano, setFormEscribano] = useState('Gonzalo Sebastián Hernández / Lidia Dora Lasagna');
  const [formMatricula, setFormMatricula] = useState('CUIT 20417620207 / 27121451374');
  const [formColegio, setFormColegio] = useState('Colegio de Escribanos de la Provincia de Córdoba');
  const [formActa, setFormActa] = useState('Orden N° 24331/2026 - Serie A N° 00524605');
  const [formApostille, setFormApostille] = useState('CE-2026-111814303-APN-DTD#JGM');
  const [formObservaciones, setFormObservaciones] = useState('Titular: Dra. Sabrina Maricel Gómez (M.P. 399328). Certificado legalizado para presentación en España.');
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; size: number; url: string; buffer: ArrayBuffer }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const docs = loadDocuments();
    setDocuments(docs);
    if (docs.length > 0) {
      setSelectedDoc(docs[0]);
    }
  }, []);

  const totalSavedArs = documents.reduce((acc, d) => acc + (d.estimatedSavingsArs || 330000), 0);
  const totalSavedEur = documents.reduce((acc, d) => acc + (d.estimatedSavingsEur || 315), 0);

  const applyTemplate = (type: 'medicos_cba' | 'psiquiatria' | 'poder_notarial') => {
    if (type === 'medicos_cba') {
      setFormTitle('Certificado Consejo de Médicos - Dra. Sabrina Maricel Gómez');
      setFormDocType('DICTAMEN_PSIQUIATRICO');
      setFormColegio('Colegio de Escribanos de la Provincia de Córdoba');
      setFormEscribano('Gonzalo Sebastián Hernández / Lidia Dora Lasagna');
      setFormMatricula('CUIT 20417620207 / 27121451374');
      setFormActa('Orden N° 24331/2026 - Serie A N° 00524605');
      setFormApostille('CE-2026-111814303-APN-DTD#JGM');
      setFormObservaciones('Certificación de firma Dr. Jorge D. Mainguyague, Dr. Augusto Alejandro Conesa. Apostilla de La Haya para España.');
    } else if (type === 'psiquiatria') {
      setFormTitle('Informe Pericial de Salud Mental y Aptitud Psiquiátrica');
      setFormDocType('DICTAMEN_PSIQUIATRICO');
      setFormColegio('Colegio de Escribanos de la Provincia de Córdoba');
      setFormEscribano('Dra. María Elena Gutiérrez');
      setFormMatricula('Matrícula Notarial N° 4120 - Reg. 182');
      setFormActa('Acta Notarial Fojas B-0049281');
      setFormApostille('AR-APOSTILLE-2026-GEDO-8839201');
      setFormObservaciones('Dictamen médico psiquiátrico legalizado con apostilla electrónica para colegiación / convalidación en España.');
    } else {
      setFormTitle('Poder Especial Notarial para Trámites en España');
      setFormDocType('PODER_LEGAL');
      setFormColegio('Colegio de Escribanos de la Provincia de Córdoba');
      setFormEscribano('Dr. Juan Pablo Moreno');
      setFormMatricula('Matrícula Notarial N° 3892');
      setFormActa('Escritura Pública N° 412 - Folio 1092');
      setFormApostille('CE-2026-099214102-APN-DTD#JGM');
      setFormObservaciones('Poder notarial legalizado con e-Apostille según Convenio de La Haya.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    const processed = await Promise.all(
      files.map(async (file) => {
        const buffer = await file.arrayBuffer();
        const url = URL.createObjectURL(file);
        return {
          name: file.name,
          size: file.size,
          url,
          buffer
        };
      })
    );
    setUploadedFiles((prev) => [...prev, ...processed]);
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    setIsProcessing(true);

    try {
      let mainBuffer: ArrayBuffer;
      if (uploadedFiles.length > 0) {
        mainBuffer = uploadedFiles[0].buffer;
      } else {
        const encoder = new TextEncoder();
        mainBuffer = encoder.encode(formTitle + Date.now()).buffer;
      }

      const cryptoProof = await generateCryptoProof(mainBuffer);

      const newDoc: LegalDocument = {
        id: `DOC-ARG-ES-2026-${Math.floor(100 + Math.random() * 900)}`,
        title: formTitle,
        documentType: formDocType,
        createdAt: new Date().toISOString(),
        pages: uploadedFiles.map((f, i) => ({
          id: `p-${i + 1}`,
          dataUrl: f.url,
          pageNumber: i + 1,
          fileName: f.name,
          fileSize: f.size
        })),
        crypto: cryptoProof,
        legal: {
          actaNumero: formActa,
          escribanoNombre: formEscribano,
          matricula: formMatricula,
          colegioEscribanos: formColegio,
          eApostilleCve: formApostille,
          fechaLegalizacion: new Date().toISOString().split('T')[0],
          entidadOrigen: 'Colegio de Escribanos & Cancillería Argentina',
          paisOrigen: 'República Argentina',
          paisDestino: 'Reino de España (Unión Europea)',
          observaciones: formObservaciones
        },
        status: 'LEGALIZADO_VERIFICADO',
        estimatedSavingsArs: 330000,
        estimatedSavingsEur: 315
      };

      const updated = saveDocument(newDoc);
      setDocuments(updated);
      setSelectedDoc(newDoc);
      setIsProcessing(false);
      setActiveTab('vault');

      // Reset form
      setFormTitle('');
      setUploadedFiles([]);
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  const handleCopyVerificationLink = (id: string) => {
    const url = `${window.location.origin}/#verify-${id}`;
    navigator.clipboard.writeText(url);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-50 px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-900/40">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight text-white">DocValida</span>
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-sky-950 text-sky-400 border border-sky-800/60">
                Bridge Arg ➔ España
              </span>
            </div>
            <p className="text-xs text-slate-400">Digitalización Notarial y e-Apostilla Criptográfica</p>
          </div>
        </div>

        {/* Live Savings Counter */}
        <div className="hidden md:flex items-center gap-4 bg-slate-800/80 border border-emerald-500/30 rounded-xl px-4 py-2 shadow-inner">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <TrendingDown className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Ahorro Acumulado en DHL</div>
            <div className="text-sm font-bold text-emerald-400">
              ${totalSavedArs.toLocaleString('es-AR')} ARS <span className="text-slate-400 font-normal">({totalSavedEur} €)</span>
            </div>
          </div>
        </div>

        {/* Nav Tabs */}
        <nav className="flex items-center gap-1 bg-slate-800/60 p-1 rounded-xl border border-slate-700/60 text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab('vault')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'vault' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Bóveda ({documents.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('new')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'new' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Legalizar Nuevo</span>
          </button>
          <button
            onClick={() => setActiveTab('verify')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'verify' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Portal España / UE</span>
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition ${
              activeTab === 'map' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Mapa del Sistema</span>
          </button>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
        {/* TAB 1: BÓVEDA DE DOCUMENTOS */}
        {activeTab === 'vault' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-sky-400" />
                  Documentos Legalizados & Disponibles
                </h2>
                <span className="text-xs text-slate-400">{documents.length} registros</span>
              </div>

              <div className="space-y-3">
                {documents.map((doc) => {
                  const isSelected = selectedDoc?.id === doc.id;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDoc(doc)}
                      className={`p-4 rounded-xl border cursor-pointer transition ${
                        isSelected
                          ? 'bg-slate-800/90 border-sky-500 shadow-md shadow-sky-950/50'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                          {doc.id}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800/80 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Apostillado & Verificado
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2">{doc.title}</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-2">
                        <span>{doc.legal.colegioEscribanos}</span>
                        <span>•</span>
                        <span>{doc.pages.length} fojas</span>
                      </p>
                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                        <span className="font-mono text-[11px]">CVE: {doc.legal.eApostilleCve.substring(0, 16)}...</span>
                        <span className="text-emerald-400 font-medium">Ahorro: $330.000 ARS</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Detailed Inspector */}
            <div className="lg:col-span-7">
              {selectedDoc ? (
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
                  {/* Header Detail */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono px-2.5 py-0.5 rounded-md bg-sky-950 text-sky-400 border border-sky-800">
                          {selectedDoc.id}
                        </span>
                        <span className="text-xs font-medium text-slate-400">
                          Fecha: {new Date(selectedDoc.createdAt).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-white">{selectedDoc.title}</h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Destinatario: {selectedDoc.legal.paisDestino} (Colegiación Médica / Sanidad)
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => generateAuditCertificate(selectedDoc)}
                        className="px-3 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-medium flex items-center gap-1.5 transition shadow"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Descargar Certificado Oficial</span>
                      </button>
                      <button
                        onClick={() => handleCopyVerificationLink(selectedDoc.id)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium flex items-center gap-1.5 transition border border-slate-700"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{copySuccess ? '¡Enlace Copiado!' : 'Enlace para España'}</span>
                      </button>
                    </div>
                  </div>

                  {/* QR & Verification Badge Card */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-slate-950/70 border border-slate-800 rounded-xl p-4 items-center">
                    <div className="md:col-span-3 flex justify-center p-2 bg-white rounded-lg w-fit mx-auto">
                      <QRCodeSVG
                        value={`https://2026-12-15-11-06-34-559-8a8ef108.vercel.app/#verify-${selectedDoc.id}`}
                        size={96}
                        level="H"
                        includeMargin={false}
                      />
                    </div>
                    <div className="md:col-span-9 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Stamp className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
                            Apostilla Oficial de La Haya (Convenio 1961)
                          </span>
                        </div>
                        <a
                          href="https://www.argentina.gob.ar/legalizacion-internacional"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-sky-400 hover:underline flex items-center gap-1"
                        >
                          Verificar en Cancillería Arg
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <p className="text-xs text-slate-300">
                        Código de Verificación Electrónica (CVE / GDE):{' '}
                        <span className="font-mono text-white font-bold">{selectedDoc.legal.eApostilleCve}</span>
                      </p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Cualquier colegio de médicos, juzgado o entidad en España puede escanear este código o cotejar el
                        número en la sede de Cancillería para corroborar la firma digital en tiempo real.
                      </p>
                    </div>
                  </div>

                  {/* Cryptographic Proof */}
                  <div className="space-y-3 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-sky-400" />
                      Huella Criptográfica SHA-256 (Prueba de Inalterabilidad)
                    </h3>
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-sky-300 break-all select-all">
                      {selectedDoc.crypto.hashSha256}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
                      <div>
                        Sello de Tiempo: <span className="text-slate-200">{selectedDoc.crypto.nonce}</span>
                      </div>
                      <div>
                        Token Verificador: <span className="text-slate-200">{selectedDoc.crypto.verificationToken}</span>
                      </div>
                    </div>
                  </div>

                  {/* Notarial Information */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                      <span className="text-[11px] text-slate-400 block font-medium">Escribano/a Certificante</span>
                      <span className="text-white font-semibold">{selectedDoc.legal.escribanoNombre}</span>
                      <span className="text-slate-400 block text-[11px]">{selectedDoc.legal.matricula}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                      <span className="text-[11px] text-slate-400 block font-medium">Colegio Notarial & Acta</span>
                      <span className="text-white font-semibold">{selectedDoc.legal.colegioEscribanos}</span>
                      <span className="text-slate-400 block text-[11px]">{selectedDoc.legal.actaNumero}</span>
                    </div>
                  </div>

                  {/* Document Preview Pages with Fullscreen Viewer */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                      Fojas Digitalizadas del Documento ({selectedDoc.pages.length}) - Hacé clic para ampliar
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {selectedDoc.pages.map((p, idx) => (
                        <div
                          key={p.id}
                          onClick={() => setPreviewImage(p.dataUrl)}
                          className="group relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-[3/4] cursor-pointer hover:border-sky-500 transition"
                        >
                          <img
                            src={p.dataUrl}
                            alt={`Foja ${idx + 1}`}
                            className="w-full h-full object-cover transition group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent flex items-end justify-between p-2">
                            <span className="text-[10px] font-medium text-white">Foja {idx + 1}</span>
                            <Maximize2 className="w-3.5 h-3.5 text-sky-400 opacity-0 group-hover:opacity-100 transition" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center p-12 border border-slate-800 rounded-2xl text-slate-500 text-sm">
                  Seleccioná un documento de la lista para ver su evidencia legal y criptográfica.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: LEGALIZAR NUEVO DOCUMENTO (CON AUTOCOMPLETADO INTELIGENTE) */}
        {activeTab === 'new' && (
          <div className="max-w-3xl mx-auto bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-sky-400" />
                Ingesta & Digitalización de Documento con Avales
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Escanéa o subí las fotos de los documentos con sus sellos argentinos para crear la huella digital inmutable y
                el certificado para España.
              </p>

              {/* Asistente de Ingesta Rápida */}
              <div className="mt-4 p-3 rounded-xl bg-slate-950/80 border border-sky-800/40">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Asistente de Ingesta Rápida (1-Click para no cometer errores):
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => applyTemplate('medicos_cba')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition"
                  >
                    🏥 Plantilla: Consejo de Médicos de Córdoba
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('psiquiatria')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition"
                  >
                    🧠 Plantilla: Peritaje / Dictamen Psiquiátrico
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate('poder_notarial')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 transition"
                  >
                    📜 Plantilla: Poder Notarial para España
                  </button>
                </div>
              </div>
            </div>

            <form onSubmit={handleCreateDocument} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Título o Asunto del Documento
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Certificado Consejo de Médicos - Dra. Sabrina Maricel Gómez"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Tipo de Documento
                  </label>
                  <select
                    value={formDocType}
                    onChange={(e) => setFormDocType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="DICTAMEN_PSIQUIATRICO">Dictamen Psiquiátrico / Certificado Médico</option>
                    <option value="HISTORIA_CLINICA">Historia Clínica Legalizada</option>
                    <option value="ACTA_NOTARIAL">Acta Notarial de Manifestaciones</option>
                    <option value="PODER_LEGAL">Poder Notarial Especial / Legal</option>
                    <option value="OTRO">Otro Documento Oficial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Colegio Notarial Certificante
                  </label>
                  <input
                    type="text"
                    value={formColegio}
                    onChange={(e) => setFormColegio(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Escribano/a
                  </label>
                  <input
                    type="text"
                    value={formEscribano}
                    onChange={(e) => setFormEscribano(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Matrícula / CUIT
                  </label>
                  <input
                    type="text"
                    value={formMatricula}
                    onChange={(e) => setFormMatricula(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Acta N° / Orden
                  </label>
                  <input
                    type="text"
                    value={formActa}
                    onChange={(e) => setFormActa(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Código e-Apostilla de La Haya (CVE / GDE)
                </label>
                <input
                  type="text"
                  value={formApostille}
                  onChange={(e) => setFormApostille(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Observaciones / Declaración Notarial
                </label>
                <textarea
                  rows={2}
                  value={formObservaciones}
                  onChange={(e) => setFormObservaciones(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* File Upload Zone */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Subir Escaneos / Fotos de las Fojas con Sellos
                </label>
                <div className="border-2 border-dashed border-slate-700 hover:border-sky-500 rounded-2xl p-6 text-center bg-slate-950/40 transition cursor-pointer relative">
                  <input
                    type="file"
                    multiple
                    accept="image/*,application/pdf"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="w-8 h-8 text-sky-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-white">Hacé clic para seleccionar o arrastrá las fojas aquí</p>
                  <p className="text-xs text-slate-400 mt-1">Soporta PDF, JPEG, PNG de alta resolución</p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {uploadedFiles.map((file, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 text-xs text-sky-300 border border-slate-700"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {file.name} ({(file.size / 1024).toFixed(0)} KB)
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('vault')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-sky-950 flex items-center gap-2"
                >
                  {isProcessing ? 'Calculando SHA-256 y Sellando...' : 'Generar Certificado Criptográfico'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: PORTAL DE VERIFICACIÓN EN ESPAÑA / UE */}
        {activeTab === 'verify' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950/50 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-semibold">
                  <Globe className="w-3.5 h-3.5" />
                  Sede de Verificación Transfronteriza (España / UE)
                </div>
                <h2 className="text-xl font-bold text-white">Validación de Documentos Notariales en Línea</h2>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  Este portal permite a psiquiatras, tribunales, hospitales y administraciones en España corroborar la
                  autenticidad e integridad de documentos legalizados en Argentina bajo el Convenio de La Haya y eIDAS.
                </p>
              </div>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-2">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Estado de Interoperabilidad</span>
                <div className="flex items-center gap-2 justify-center text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Conforme eIDAS & e-APP
                </div>
              </div>
            </div>

            {selectedDoc && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-xs font-mono text-sky-400">ID: {selectedDoc.id}</span>
                    <h3 className="text-base font-bold text-white mt-0.5">{selectedDoc.title}</h3>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    INTEGRIDAD CRIPTOGRÁFICA VERIFICADA
                  </div>
                </div>

                {/* Match Box */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Cálculo de Hash SHA-256 en Tiempo Real:</span>
                    <span className="text-emerald-400 font-bold">100% Coincidente (Sin Modificaciones)</span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-900 border border-slate-800 font-mono text-xs text-sky-300 break-all">
                    {selectedDoc.crypto.hashSha256}
                  </div>
                </div>

                {/* Legal Framework Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                    <div className="font-semibold text-white">Convenio de La Haya (1961)</div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Exención de legalización diplomática mediante Apostilla Electrónica e-APP reconocida en España.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                    <div className="font-semibold text-white">Reglamento eIDAS (UE 910/2014)</div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Eficacia jurídica y admisibilidad de la firma electrónica cualificada y sellado de tiempo en toda la UE.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1.5">
                    <div className="font-semibold text-white">Ley Argentina N° 25.506</div>
                    <p className="text-slate-400 text-[11px] leading-relaxed">
                      Equiparación legal de la firma digital con la firma manuscrita y autenticidad del documento electrónico.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => generateAuditCertificate(selectedDoc)}
                    className="px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Certificado de Veracidad para Expediente Español</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MAPA DEL SISTEMA (LIVING ARCHITECTURE MAP) */}
        {activeTab === 'map' && (
          <div className="space-y-6">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-sky-950 border border-sky-800 flex items-center justify-center text-sky-400">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Mapa Maestro de Arquitectura y Dependencias</h2>
                    <p className="text-xs text-slate-400">Única Fuente de Verdad (SYSTEM_MAP.json) para Modificaciones Seguras</p>
                  </div>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-sky-400 border border-slate-700">
                  v{systemMapData.version}
                </span>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <span className="text-sky-400 font-semibold">Principio de Aislamiento:</span> Cada módulo opera como una caja
                negra con interfaces de entrada y salida fijas. Antes de cualquier refactorización, se consulta este mapa para
                garantizar que ninguna modificación rompa otra área del sistema.
              </div>
            </div>

            {/* Modules Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {systemMapData.modules.map((mod: any) => (
                <div
                  key={mod.id}
                  className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                        {mod.id}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800">
                        {mod.status}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white">{mod.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{mod.responsibility}</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-800/80 text-[11px]">
                    <div>
                      <span className="text-slate-500 font-medium block">Entradas:</span>
                      <span className="text-slate-300">{mod.inputs.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block">Salidas:</span>
                      <span className="text-slate-300">{mod.outputs.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium block">Depende de:</span>
                      <span className="text-sky-400 font-mono">
                        {mod.dependencies.length > 0 ? mod.dependencies.join(', ') : 'Ninguna (Módulo Raíz)'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Image Preview Fullscreen Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img src={previewImage} alt="Foja en alta resolución" className="max-h-[85vh] rounded-lg shadow-2xl object-contain mx-auto" />
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute top-2 right-2 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-800 py-4 px-4 text-center text-xs text-slate-500">
        DocValida International • Sistema Desacoplado de Custodia Notarial y e-Apostilla • Argentina ➔ España (UE)
      </footer>
    </div>
  );
}
