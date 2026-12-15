import { CryptoProof } from '../../types';

export const calculateSha256 = async (buffer: ArrayBuffer): Promise<string> => {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const calculateSha512 = async (buffer: ArrayBuffer): Promise<string> => {
  const hashBuffer = await crypto.subtle.digest('SHA-512', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
};

export const generateCryptoProof = async (fileData: ArrayBuffer): Promise<CryptoProof> => {
  const hashSha256 = await calculateSha256(fileData);
  const hashSha512 = await calculateSha512(fileData);
  const timestamp = new Date().toISOString();
  const nonce = `TSA-AR-${Math.floor(100000 + Math.random() * 900000)}-${Date.now().toString(36).toUpperCase()}`;
  const verificationToken = `DV-ES-AR-${hashSha256.substring(0, 8).toUpperCase()}-LEGAL`;

  return {
    hashSha256,
    hashSha512,
    timestamp,
    nonce,
    verificationToken
  };
};
