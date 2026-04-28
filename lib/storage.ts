import { v4 as uuidv4 } from 'uuid';
import type { Board, Column, Card } from './types';
import { generateLastPosition } from './ordering';

const BOARDS_KEY = 'taskflow_boards';
const COLUMNS_KEY = 'taskflow_columns';
const CARDS_KEY = 'taskflow_cards';

// ── Boards ──

export function getBoards(userId: string): Board[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(BOARDS_KEY);
  const all: Board[] = data ? JSON.parse(data) : [];
  return all.filter(b => b.userId === userId);
}

function getAllBoards(): Board[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(BOARDS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getBoard(boardId: string): Board | null {
  const all = getAllBoards();
  return all.find(b => b.id === boardId) || null;
}

export function createBoard(title: string, userId: string): Board {
  const all = getAllBoards();
  const board: Board = {
    id: uuidv4(),
    title,
    userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  all.push(board);
  localStorage.setItem(BOARDS_KEY, JSON.stringify(all));

  // Create default columns
  const defaultColumns = ['Yapılacak', 'Devam Eden', 'Tamamlandı'];
  let lastPos: string | null = null;
  defaultColumns.forEach((colTitle) => {
    const pos = generateLastPosition(lastPos);
    createColumn(board.id, colTitle, pos);
    lastPos = pos;
  });

  return board;
}

export function updateBoard(boardId: string, updates: Partial<Board>): void {
  const all = getAllBoards();
  const idx = all.findIndex(b => b.id === boardId);
  if (idx !== -1) {
    all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(BOARDS_KEY, JSON.stringify(all));
  }
}

export function deleteBoard(boardId: string): void {
  const all = getAllBoards();
  localStorage.setItem(BOARDS_KEY, JSON.stringify(all.filter(b => b.id !== boardId)));
  // Delete related columns and cards
  const cols = getColumns(boardId);
  cols.forEach(col => deleteColumn(col.id));
}

// ── Columns ──

function getAllColumns(): Column[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(COLUMNS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getColumns(boardId: string): Column[] {
  const all = getAllColumns();
  return all.filter(c => c.boardId === boardId);
}

export function createColumn(boardId: string, title: string, position?: string): Column {
  const all = getAllColumns();
  const boardCols = all.filter(c => c.boardId === boardId);
  const sortedCols = boardCols.sort((a, b) => a.position.localeCompare(b.position));
  const lastPos = sortedCols.length > 0 ? sortedCols[sortedCols.length - 1].position : null;

  const column: Column = {
    id: uuidv4(),
    boardId,
    title,
    position: position || generateLastPosition(lastPos),
  };
  all.push(column);
  localStorage.setItem(COLUMNS_KEY, JSON.stringify(all));
  return column;
}

export function updateColumn(columnId: string, updates: Partial<Column>): void {
  const all = getAllColumns();
  const idx = all.findIndex(c => c.id === columnId);
  if (idx !== -1) {
    all[idx] = { ...all[idx], ...updates };
    localStorage.setItem(COLUMNS_KEY, JSON.stringify(all));
  }
}

export function deleteColumn(columnId: string): void {
  const allCols = getAllColumns();
  localStorage.setItem(COLUMNS_KEY, JSON.stringify(allCols.filter(c => c.id !== columnId)));
  // Delete related cards
  const allCards = getAllCards();
  localStorage.setItem(CARDS_KEY, JSON.stringify(allCards.filter(c => c.columnId !== columnId)));
}

export function saveAllColumns(columns: Column[]): void {
  // Get columns from other boards, replace only the ones from the given board
  const all = getAllColumns();
  const boardId = columns.length > 0 ? columns[0].boardId : null;
  if (!boardId) return;
  const otherBoardCols = all.filter(c => c.boardId !== boardId);
  localStorage.setItem(COLUMNS_KEY, JSON.stringify([...otherBoardCols, ...columns]));
}

// ── Cards ──

function getAllCards(): Card[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(CARDS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getCards(columnId: string): Card[] {
  const all = getAllCards();
  return all.filter(c => c.columnId === columnId);
}

export function getCardsByBoard(boardId: string): Card[] {
  const columns = getColumns(boardId);
  const columnIds = new Set(columns.map(c => c.id));
  const all = getAllCards();
  return all.filter(c => columnIds.has(c.columnId));
}

export function createCard(columnId: string, title: string): Card {
  const all = getAllCards();
  const colCards = all.filter(c => c.columnId === columnId);
  const sorted = colCards.sort((a, b) => a.position.localeCompare(b.position));
  const lastPos = sorted.length > 0 ? sorted[sorted.length - 1].position : null;

  const card: Card = {
    id: uuidv4(),
    columnId,
    title,
    description: '',
    position: generateLastPosition(lastPos),
    labels: [],
    dueDate: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  all.push(card);
  localStorage.setItem(CARDS_KEY, JSON.stringify(all));
  return card;
}

export function updateCard(cardId: string, updates: Partial<Card>): void {
  const all = getAllCards();
  const idx = all.findIndex(c => c.id === cardId);
  if (idx !== -1) {
    all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(CARDS_KEY, JSON.stringify(all));
  }
}

export function deleteCard(cardId: string): void {
  const all = getAllCards();
  localStorage.setItem(CARDS_KEY, JSON.stringify(all.filter(c => c.id !== cardId)));
}

export function saveAllCards(cards: Card[], boardId: string): void {
  const all = getAllCards();
  const columns = getColumns(boardId);
  const columnIds = new Set(columns.map(c => c.id));
  const otherCards = all.filter(c => !columnIds.has(c.columnId));
  localStorage.setItem(CARDS_KEY, JSON.stringify([...otherCards, ...cards]));
}
