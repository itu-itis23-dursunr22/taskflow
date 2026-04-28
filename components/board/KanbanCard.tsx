'use client';
import { useState, memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import CardDetailModal from './CardDetailModal';
import type { Card } from '@/lib/types';

interface Props {
  card: Card;
}

function KanbanCard({ card }: Props) {
  const [showDetail, setShowDetail] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isOverdue = card.dueDate ? new Date(card.dueDate) < new Date() : false;

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={`kanban-card${isDragging ? ' is-dragging' : ''}`}
        {...attributes}
        {...listeners}
        onClick={() => setShowDetail(true)}
      >
        {card.labels.length > 0 && (
          <div className="card-labels">
            {card.labels.map(l => (
              <div key={l.id} className="card-label" style={{ backgroundColor: l.color }} />
            ))}
          </div>
        )}
        <div className="card-title">{card.title}</div>
        {(card.description || card.dueDate) && (
          <div className="card-meta">
            {card.description && <span className="card-desc-indicator">📝</span>}
            {card.dueDate && (
              <span className={`card-due${isOverdue ? ' overdue' : ''}`}>
                📅 {new Date(card.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
              </span>
            )}
          </div>
        )}
      </div>
      {showDetail && (
        <CardDetailModal card={card} onClose={() => setShowDetail(false)} />
      )}
    </>
  );
}

export default memo(KanbanCard);
