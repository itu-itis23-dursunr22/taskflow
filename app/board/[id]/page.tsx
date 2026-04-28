'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getCurrentUser, logout } from '@/lib/auth';
import { getBoard } from '@/lib/storage';
import { useBoardStore } from '@/lib/store';
import KanbanBoard from '@/components/board/KanbanBoard';

export default function BoardPage() {
  const params = useParams();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<{ userId: string; username: string } | null>(null);
  const loadBoard = useBoardStore(s => s.loadBoard);
  const currentBoard = useBoardStore(s => s.currentBoard);
  const boardId = params.id as string;

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) { router.replace('/auth/login'); return; }
    setUser(u);
    const board = getBoard(boardId);
    if (!board || board.userId !== u.userId) { router.replace('/dashboard'); return; }
    loadBoard(boardId);
    setMounted(true);
  }, [boardId, router, loadBoard]);

  const handleLogout = () => { logout(); router.replace('/auth/login'); };

  if (!mounted || !currentBoard) return null;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => router.push('/dashboard')}>← Board&apos;lar</button>
          <div className="navbar-brand"><span>{currentBoard.title}</span></div>
        </div>
        <div className="navbar-right">
          <span className="navbar-user">👤 {user?.username}</span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Çıkış</button>
        </div>
      </nav>
      <KanbanBoard />
    </div>
  );
}
