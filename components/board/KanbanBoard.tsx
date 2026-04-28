'use client';
import { useState, useCallback, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useBoardStore } from '@/lib/store';
import { sortByPosition } from '@/lib/ordering';
import KanbanColumn from './KanbanColumn';
import AddColumnForm from './AddColumnForm';
import type { Card } from '@/lib/types';

export default function KanbanBoard() {
  const columns = useBoardStore(s => s.columns);
  const cards = useBoardStore(s => s.cards);
  const moveColumn = useBoardStore(s => s.moveColumn);
  const moveCardWithinColumn = useBoardStore(s => s.moveCardWithinColumn);
  const moveCardToColumn = useBoardStore(s => s.moveCardToColumn);

  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const sortedColumns = useMemo(() => sortByPosition(columns), [columns]);
  const columnIds = useMemo(() => sortedColumns.map(c => c.id), [sortedColumns]);

  const findColumnOfCard = useCallback((cardId: string): string | null => {
    const card = cards.find(c => c.id === cardId);
    return card ? card.columnId : null;
  }, [cards]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;
    if (activeData?.type === 'card') {
      setActiveCard(cards.find(c => c.id === active.id) || null);
    } else if (activeData?.type === 'column') {
      setActiveColumnId(active.id as string);
    }
  }, [cards]);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type !== 'card') return;

    const activeColumnId = findColumnOfCard(active.id as string);
    let overColumnId: string | null = null;

    if (overData?.type === 'card') {
      overColumnId = findColumnOfCard(over.id as string);
    } else if (overData?.type === 'column') {
      overColumnId = over.id as string;
    }

    if (!activeColumnId || !overColumnId || activeColumnId === overColumnId) return;

    // Move card to new column
    moveCardToColumn(
      active.id as string,
      activeColumnId,
      overColumnId,
      overData?.type === 'card' ? (over.id as string) : null
    );
  }, [findColumnOfCard, moveCardToColumn]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);
    setActiveColumnId(null);

    if (!over || active.id === over.id) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (activeData?.type === 'column' && overData?.type === 'column') {
      moveColumn(active.id as string, over.id as string);
      return;
    }

    if (activeData?.type === 'card' && overData?.type === 'card') {
      const activeCol = findColumnOfCard(active.id as string);
      const overCol = findColumnOfCard(over.id as string);
      if (activeCol && overCol && activeCol === overCol) {
        moveCardWithinColumn(activeCol, active.id as string, over.id as string);
      }
    }
  }, [moveColumn, moveCardWithinColumn, findColumnOfCard]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        <SortableContext items={columnIds} strategy={horizontalListSortingStrategy}>
          {sortedColumns.map(column => (
            <KanbanColumn
              key={column.id}
              column={column}
              cards={sortByPosition(cards.filter(c => c.columnId === column.id))}
            />
          ))}
        </SortableContext>
        <AddColumnForm />
      </div>

      <DragOverlay dropAnimation={null}>
        {activeCard && (
          <div className="drag-overlay-card">
            {activeCard.labels.length > 0 && (
              <div className="card-labels">
                {activeCard.labels.map(l => (
                  <div key={l.id} className="card-label" style={{ backgroundColor: l.color }} />
                ))}
              </div>
            )}
            <div className="card-title">{activeCard.title}</div>
          </div>
        )}
        {activeColumnId && (() => {
          const col = sortedColumns.find(c => c.id === activeColumnId);
          if (!col) return null;
          const colCards = sortByPosition(cards.filter(c => c.columnId === col.id));
          return (
            <div className="drag-overlay-column">
              <div className="column-header">
                <div className="column-title">{col.title} <span className="column-count">{colCards.length}</span></div>
              </div>
              <div className="column-body" style={{ maxHeight: 200, overflow: 'hidden' }}>
                {colCards.slice(0, 3).map(card => (
                  <div key={card.id} className="kanban-card" style={{ cursor: 'grabbing' }}>
                    <div className="card-title">{card.title}</div>
                  </div>
                ))}
                {colCards.length > 3 && <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, padding: 4 }}>+{colCards.length - 3} kart daha</div>}
              </div>
            </div>
          );
        })()}
      </DragOverlay>
    </DndContext>
  );
}
