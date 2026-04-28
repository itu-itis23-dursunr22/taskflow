'use client';
import { useState } from 'react';
import { useBoardStore } from '@/lib/store';

export default function AddColumnForm() {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const addColumn = useBoardStore(s => s.addColumn);

  const handleSubmit = () => {
    if (!title.trim()) return;
    addColumn(title.trim());
    setTitle('');
    setIsOpen(false);
  };

  if (!isOpen) {
    return (
      <button className="add-column-trigger" onClick={() => setIsOpen(true)}>
        + Sütun Ekle
      </button>
    );
  }

  return (
    <div className="kanban-column" style={{ padding: 16 }}>
      <div className="add-card-form">
        <input
          className="input"
          placeholder="Sütun adı girin..."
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
    </div>
  );
}
