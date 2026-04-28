'use client';
import { useState } from 'react';
import { useBoardStore } from '@/lib/store';

interface Props {
  columnId: string;
}

export default function AddCardForm({ columnId }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const addCard = useBoardStore(s => s.addCard);

  const handleSubmit = () => {
    if (!title.trim()) return;
    addCard(columnId, title.trim());
    setTitle('');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button className="add-card-btn" onClick={() => setIsOpen(true)}>
        + Kart Ekle
      </button>
    );
  }

  return (
    <div className="add-card-form">
      <input
        className="input"
        placeholder="Kart başlığı girin..."
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') handleSubmit();
          if (e.key === 'Escape') { setIsOpen(false); setTitle(''); }
        }}
        autoFocus
      />
      <div className="form-actions">
        <button className="btn btn-primary btn-sm" onClick={handleSubmit} disabled={!title.trim()}>Ekle</button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setIsOpen(false); setTitle(''); }}>İptal</button>
      </div>
    </div>
  );
}
