'use client';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useBoardStore } from '@/lib/store';
import type { Card, Label } from '@/lib/types';
import { LABEL_COLORS } from '@/lib/types';

interface Props {
  card: Card;
  onClose: () => void;
}

export default function CardDetailModal({ card, onClose }: Props) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description);
  const [dueDate, setDueDate] = useState(card.dueDate || '');
  const [labels, setLabels] = useState<Label[]>(card.labels);
  const [newLabelText, setNewLabelText] = useState('');
  const [selectedColor, setSelectedColor] = useState(LABEL_COLORS[0].value);
  const updateCard = useBoardStore(s => s.updateCard);
  const deleteCard = useBoardStore(s => s.deleteCard);

  const handleSave = () => {
    updateCard(card.id, {
      title: title.trim() || card.title,
      description,
      dueDate: dueDate || null,
      labels,
    });
    onClose();
  };

  const handleDelete = () => {
    if (confirm('Bu kart silinecek. Emin misiniz?')) {
      deleteCard(card.id);
      onClose();
    }
  };

  const addLabel = () => {
    if (!newLabelText.trim()) return;
    setLabels(prev => [...prev, { id: uuidv4(), text: newLabelText.trim(), color: selectedColor }]);
    setNewLabelText('');
  };

  const removeLabel = (labelId: string) => {
    setLabels(prev => prev.filter(l => l.id !== labelId));
  };

  return (
    <div className="modal-backdrop" onClick={onClose} onPointerDown={e => e.stopPropagation()}>
      <div className="modal card-detail" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Kart Detayları</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {/* Title */}
          <div className="detail-section">
            <h3>Başlık</h3>
            <input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Kart başlığı" />
          </div>

          {/* Description */}
          <div className="detail-section">
            <h3>Açıklama</h3>
            <textarea className="input" value={description} onChange={e => setDescription(e.target.value)} placeholder="Açıklama ekleyin..." rows={3} />
          </div>

          {/* Labels */}
          <div className="detail-section">
            <h3>Etiketler</h3>
            {labels.length > 0 && (
              <div className="labels-list" style={{ marginBottom: 10 }}>
                {labels.map(l => (
                  <span key={l.id} className="label-chip" style={{ backgroundColor: l.color }}>
                    {l.text}
                    <button onClick={() => removeLabel(l.id)}>×</button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input className="input" style={{ flex: 1 }} placeholder="Etiket adı" value={newLabelText} onChange={e => setNewLabelText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addLabel()} />
              <button className="btn btn-secondary btn-sm" onClick={addLabel}>Ekle</button>
            </div>
            <div className="label-colors">
              {LABEL_COLORS.map(c => (
                <button key={c.value} className={`label-color-btn${selectedColor === c.value ? ' selected' : ''}`} style={{ backgroundColor: c.value }} onClick={() => setSelectedColor(c.value)} title={c.name} />
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div className="detail-section">
            <h3>Son Teslim Tarihi</h3>
            <input className="input" type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </div>

          {/* Meta */}
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
            Oluşturulma: {new Date(card.createdAt).toLocaleString('tr-TR')}
            {card.updatedAt !== card.createdAt && <> · Güncelleme: {new Date(card.updatedAt).toLocaleString('tr-TR')}</>}
          </div>
        </div>
        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Kartı Sil</button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary" onClick={onClose}>İptal</button>
            <button className="btn btn-primary" onClick={handleSave}>Kaydet</button>
          </div>
        </div>
      </div>
    </div>
  );
}
