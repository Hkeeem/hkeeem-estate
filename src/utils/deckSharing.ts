import { FlashcardDeck } from '../types';

export interface SharedDeckPayload {
  title: string;
  description: string;
  category: string;
  cards: {
    front: string;
    back: string;
    hint?: string;
  }[];
  author?: string;
  version?: string;
}

/**
 * Encodes a flashcard deck into a share code (AQARDECK:Base64)
 */
export function exportDeckToShareCode(deck: FlashcardDeck): string {
  const payload: SharedDeckPayload = {
    title: deck.title,
    description: deck.description || '',
    category: deck.category || 'عام',
    author: 'عقار تراك',
    version: '1.0',
    cards: deck.cards.map((c) => ({
      front: c.front,
      back: c.back,
      hint: c.hint || ''
    }))
  };

  try {
    const jsonStr = JSON.stringify(payload);
    const encoded = btoa(encodeURIComponent(jsonStr));
    return `AQARDECK:${encoded}`;
  } catch (e) {
    console.error('Failed to encode deck:', e);
    // Fallback: direct json string stringified safely
    return JSON.stringify(payload);
  }
}

/**
 * Creates a full shareable URL containing the deck share code parameter
 */
export function generateDeckShareUrl(shareCode: string): string {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('import_deck', shareCode);
    return url.toString();
  } catch (e) {
    return `${window.location.origin}${window.location.pathname}?import_deck=${encodeURIComponent(shareCode)}`;
  }
}

/**
 * Decodes and validates a share code, shared URL, or JSON string into a SharedDeckPayload
 */
export function parseDeckFromShareCode(input: string): SharedDeckPayload | null {
  if (!input || !input.trim()) return null;

  let cleanInput = input.trim();

  // 1. If input is a URL, extract parameter
  if (cleanInput.includes('import_deck=') || cleanInput.includes('deck_code=')) {
    try {
      const urlObj = new URL(cleanInput.startsWith('http') ? cleanInput : `https://${cleanInput}`);
      const codeParam = urlObj.searchParams.get('import_deck') || urlObj.searchParams.get('deck_code');
      if (codeParam) {
        cleanInput = decodeURIComponent(codeParam);
      }
    } catch (e) {
      // Regex extraction fallback
      const match = cleanInput.match(/(?:import_deck|deck_code)=([^&]+)/);
      if (match && match[1]) {
        cleanInput = decodeURIComponent(match[1]);
      }
    }
  }

  // 2. Strip prefix if present
  if (cleanInput.startsWith('AQARDECK:')) {
    cleanInput = cleanInput.replace('AQARDECK:', '');
  }

  // 3. Try Base64 decoding
  try {
    const decodedJson = decodeURIComponent(atob(cleanInput));
    const parsed = JSON.parse(decodedJson);
    if (isValidDeckPayload(parsed)) {
      return parsed;
    }
  } catch (e) {
    // Ignore Base64 error and try raw JSON below
  }

  // 4. Try Direct JSON parsing
  try {
    const parsed = JSON.parse(cleanInput);
    if (isValidDeckPayload(parsed)) {
      return parsed;
    }
  } catch (e) {
    // Ignore JSON error
  }

  return null;
}

/**
 * Validates whether an object matches the SharedDeckPayload schema
 */
function isValidDeckPayload(obj: any): obj is SharedDeckPayload {
  if (!obj || typeof obj !== 'object') return false;
  if (typeof obj.title !== 'string' || !obj.title.trim()) return false;
  if (!Array.isArray(obj.cards) || obj.cards.length === 0) return false;

  return obj.cards.every(
    (c: any) => typeof c === 'object' && typeof c.front === 'string' && typeof c.back === 'string'
  );
}
