import pako from 'pako';
import { ShareData } from '@/types';

/**
 * Encode share data to a compressed base64url token
 */
export function encodeShareToken(data: ShareData): string {
  try {
    const json = JSON.stringify(data);
    const compressed = pako.deflate(json);
    const base64 = Buffer.from(compressed).toString('base64');
    // Make URL-safe
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  } catch (error) {
    console.error('Error encoding share token:', error);
    throw new Error('Failed to create share link');
  }
}

/**
 * Decode a share token back to ShareData
 */
export function decodeShareToken(token: string): ShareData {
  try {
    // Restore standard base64
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    // Add padding if needed
    while (base64.length % 4) {
      base64 += '=';
    }
    
    const compressed = Buffer.from(base64, 'base64');
    const decompressed = pako.inflate(compressed);
    const json = new TextDecoder().decode(decompressed);
    return JSON.parse(json);
  } catch (error) {
    console.error('Error decoding share token:', error);
    throw new Error('Invalid share link');
  }
}
