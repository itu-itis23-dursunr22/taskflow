import { generateKeyBetween } from 'fractional-indexing';

/**
 * Generate a position key between two existing keys.
 * Handles edge cases where keys might be equal or invalid.
 */
export function generatePosition(before: string | null, after: string | null): string {
  try {
    // If before >= after, we can't generate between them
    if (before && after && before >= after) {
      // Generate after the 'before' key instead
      return generateKeyBetween(before, null);
    }
    return generateKeyBetween(before, after);
  } catch {
    // Fallback: generate a new key at the end
    try {
      return generateKeyBetween(before, null);
    } catch {
      // Ultimate fallback
      return generateKeyBetween(null, null);
    }
  }
}

/**
 * Generate position for appending to the end of a list.
 */
export function generateLastPosition(lastPosition: string | null): string {
  try {
    return generateKeyBetween(lastPosition, null);
  } catch {
    return generateKeyBetween(null, null);
  }
}

/**
 * Generate position for prepending to the start of a list.
 */
export function generateFirstPosition(firstPosition: string | null): string {
  try {
    return generateKeyBetween(null, firstPosition);
  } catch {
    return generateKeyBetween(null, null);
  }
}

/**
 * Sort items by their position field (lexicographic order).
 */
export function sortByPosition<T extends { position: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.position.localeCompare(b.position));
}

/**
 * Reassign positions to all items in order. Used as a normalization step.
 */
export function reassignPositions<T extends { position: string }>(items: T[]): T[] {
  let lastPos: string | null = null;
  return items.map(item => {
    const pos = generateLastPosition(lastPos);
    lastPos = pos;
    return { ...item, position: pos };
  });
}
