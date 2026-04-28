'use client';
import { useState, useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useBoardStore } from '@/lib/store';
import KanbanCard from './KanbanCard';
import AddCardForm from './AddCardForm';
import type { Column, Card } from '@/lib/types';

interface Props {
  column: Column;
  cards: Card[];
}

export default function KanbanColumn({ column, cards }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const updateColumnTitle = useBoardStore(s => s.updateColumnTitle);
  const deleteColumn = useBoardStore(s => s.deleteColumn);

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: 'column', column },
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', column },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const cardIds = cards.map(c => c.id);

  const handleTitleSave = () => {
    if (title.trim() && title.trim() !== column.title) {
      updateColumnTitle(column.id, title.trim());
    } else {
      setTitle(column.title);
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm(`"${column.title}" sütunu ve içindeki ${cards.length} kart silinecek. Emin misiniz?`)) {
      deleteColumn(column.id);
    }
  };

  return (
    <div
      ref={(node) => { setSortableRef(node); setDroppableRef(node); }}
      style={style}
      className={`kanban-column${isDragging ? ' is-dragging' : ''}${isOver ? ' dragging-over' : ''}`}
    >
      <div className="column-header" {...attributes} {...listeners}>
        {isEditing ? (
          <input
            ref={inputRef}
            className="column-title-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={e => { if (e.key === 'Enter') handleTitleSave(); if (e.key === 'Escape') { setTitle(column.title); setIsEditing(false); } }}
            autoFocus
            onClick={e => e.stopPropagation()}
            onPointerDown={e => e.stopPropagation()}
          />
        ) : (
          <div className="column-title" onDoubleClick={() => setIsEditing(true)}>
            {column.title}
            <span className="column-count">{cards.length}</span>
          </div>
        )}
        <button className="btn btn-ghost btn-icon" style={{ fontSize: 14 }} onClick={handleDelete} onPointerDown={e => e.stopPropagation()} title="Sütunu sil">✕</button>
      </div>

      <div className="column-body">
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {cards.map(card => (
            <KanbanCard key={card.id} card={card} />
          ))}
        </SortableContext>
        {cards.length === 0 && !isOver && (
          <div style={{ textAlign: 'center', padding: '20px 8px', color: 'var(--text-muted)', fontSize: 13 }}>
            Kart eklemek için aşağıdaki butonu kullanın
          </div>
        )}
      </div>

      <div className="column-footer">
        <AddCardForm columnId={column.id} />
      </div>
    </div>
  );
}
