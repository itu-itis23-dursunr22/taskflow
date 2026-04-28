import { create } from 'zustand';
import type { Board, Column, Card } from './types';
import * as storage from './storage';
import { sortByPosition, generatePosition, generateLastPosition, reassignPositions } from './ordering';

interface BoardState {
  // Data
  currentBoard: Board | null;
  columns: Column[];
  cards: Card[];
  
  // Active drag
  activeCardId: string | null;
  activeColumnId: string | null;

  // Actions
  loadBoard: (boardId: string) => void;
  setActiveCardId: (id: string | null) => void;
  setActiveColumnId: (id: string | null) => void;

  // Column actions
  addColumn: (title: string) => void;
  updateColumnTitle: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  moveColumn: (activeId: string, overId: string) => void;

  // Card actions
  addCard: (columnId: string, title: string) => void;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  moveCardWithinColumn: (columnId: string, activeId: string, overId: string) => void;
  moveCardToColumn: (cardId: string, fromColumnId: string, toColumnId: string, overCardId: string | null) => void;
  
  // Persistence
  persist: () => void;
}

export const useBoardStore = create<BoardState>((set, get) => ({
  currentBoard: null,
  columns: [],
  cards: [],
  activeCardId: null,
  activeColumnId: null,

  loadBoard: (boardId: string) => {
    const board = storage.getBoard(boardId);
    if (!board) return;
    const columns = sortByPosition(storage.getColumns(boardId));
    const cards = storage.getCardsByBoard(boardId);
    set({ currentBoard: board, columns, cards });
  },

  setActiveCardId: (id) => set({ activeCardId: id }),
  setActiveColumnId: (id) => set({ activeColumnId: id }),

  addColumn: (title: string) => {
    const { currentBoard, columns } = get();
    if (!currentBoard) return;
    const newCol = storage.createColumn(currentBoard.id, title);
    set({ columns: sortByPosition([...columns, newCol]) });
  },

  updateColumnTitle: (columnId: string, title: string) => {
    storage.updateColumn(columnId, { title });
    const { columns } = get();
    set({
      columns: columns.map(c => c.id === columnId ? { ...c, title } : c),
    });
  },

  deleteColumn: (columnId: string) => {
    storage.deleteColumn(columnId);
    const { columns, cards } = get();
    set({
      columns: columns.filter(c => c.id !== columnId),
      cards: cards.filter(c => c.columnId !== columnId),
    });
  },

  moveColumn: (activeId: string, overId: string) => {
    const { columns, currentBoard } = get();
    if (!currentBoard) return;
    const sorted = sortByPosition(columns);
    const oldIndex = sorted.findIndex(c => c.id === activeId);
    const newIndex = sorted.findIndex(c => c.id === overId);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

    const before = newIndex > 0 ? sorted[newIndex - 1 < oldIndex ? newIndex - 1 : newIndex].position : null;
    const after = newIndex < sorted.length - 1 ? sorted[newIndex + 1 > oldIndex ? newIndex + 1 : newIndex].position : null;

    // Simpler approach: rearrange array and reassign positions
    const newSorted = [...sorted];
    const [moved] = newSorted.splice(oldIndex, 1);
    newSorted.splice(newIndex, 0, moved);
    
    // Regenerate all positions
    let lastPos: string | null = null;
    const updated = newSorted.map(col => {
      const pos = generateLastPosition(lastPos);
      lastPos = pos;
      return { ...col, position: pos };
    });

    storage.saveAllColumns(updated);
    set({ columns: updated });
  },

  addCard: (columnId: string, title: string) => {
    const newCard = storage.createCard(columnId, title);
    const { cards } = get();
    set({ cards: [...cards, newCard] });
  },

  updateCard: (cardId: string, updates: Partial<Card>) => {
    storage.updateCard(cardId, updates);
    const { cards } = get();
    set({
      cards: cards.map(c => c.id === cardId ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c),
    });
  },

  deleteCard: (cardId: string) => {
    storage.deleteCard(cardId);
    const { cards } = get();
    set({ cards: cards.filter(c => c.id !== cardId) });
  },

  moveCardWithinColumn: (columnId: string, activeId: string, overId: string) => {
    const { cards, currentBoard } = get();
    if (!currentBoard) return;
    const colCards = sortByPosition(cards.filter(c => c.columnId === columnId));
    const oldIndex = colCards.findIndex(c => c.id === activeId);
    const newIndex = colCards.findIndex(c => c.id === overId);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

    const newArr = [...colCards];
    const [moved] = newArr.splice(oldIndex, 1);
    newArr.splice(newIndex, 0, moved);

    let lastPos: string | null = null;
    const updated = newArr.map(card => {
      const pos = generateLastPosition(lastPos);
      lastPos = pos;
      return { ...card, position: pos };
    });

    const otherCards = cards.filter(c => c.columnId !== columnId);
    const newCards = [...otherCards, ...updated];
    storage.saveAllCards(newCards, currentBoard.id);
    set({ cards: newCards });
  },

  moveCardToColumn: (cardId: string, fromColumnId: string, toColumnId: string, overCardId: string | null) => {
    const { cards, currentBoard } = get();
    if (!currentBoard) return;

    const movedCard = cards.find(c => c.id === cardId);
    if (!movedCard) return;

    // Get destination column cards (excluding the card being moved)
    const toColCards = sortByPosition(cards.filter(c => c.columnId === toColumnId && c.id !== cardId));
    
    // Build new order for destination column
    let newOrder: Card[];
    if (overCardId) {
      const overIndex = toColCards.findIndex(c => c.id === overCardId);
      if (overIndex === -1) {
        newOrder = [...toColCards, { ...movedCard, columnId: toColumnId }];
      } else {
        newOrder = [...toColCards];
        newOrder.splice(overIndex, 0, { ...movedCard, columnId: toColumnId });
      }
    } else {
      newOrder = [...toColCards, { ...movedCard, columnId: toColumnId }];
    }

    // Reassign all positions in the destination column
    const updatedDestCards = reassignPositions(newOrder).map(c => ({
      ...c,
      updatedAt: c.id === cardId ? new Date().toISOString() : c.updatedAt,
    }));

    // Build final card list
    const destCardIds = new Set(updatedDestCards.map(c => c.id));
    const otherCards = cards.filter(c => !destCardIds.has(c.id) && c.id !== cardId);
    const newCards = [...otherCards, ...updatedDestCards];

    storage.saveAllCards(newCards, currentBoard.id);
    set({ cards: newCards });
  },

  persist: () => {
    const { currentBoard, columns, cards } = get();
    if (!currentBoard) return;
    storage.saveAllColumns(columns);
    storage.saveAllCards(cards, currentBoard.id);
  },
}));
