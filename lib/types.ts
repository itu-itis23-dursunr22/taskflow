export interface User {
  id: string;
  username: string;
  passwordHash: string;
  createdAt: string;
}

export interface Board {
  id: string;
  title: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  boardId: string;
  title: string;
  position: string; // fractional index for ordering
}

export interface Card {
  id: string;
  columnId: string;
  title: string;
  description: string;
  position: string; // fractional index for ordering
  labels: Label[];
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Label {
  id: string;
  text: string;
  color: string;
}

export const LABEL_COLORS = [
  { name: 'Kırmızı', value: '#ef4444' },
  { name: 'Turuncu', value: '#f97316' },
  { name: 'Sarı', value: '#eab308' },
  { name: 'Yeşil', value: '#22c55e' },
  { name: 'Mavi', value: '#3b82f6' },
  { name: 'Mor', value: '#a855f7' },
  { name: 'Pembe', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
];
