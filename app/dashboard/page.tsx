'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, logout } from '@/lib/auth';
import { getBoards, createBoard, deleteBoard } from '@/lib/storage';
import type { Board } from '@/lib/types';

export default function DashboardPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [user, setUser] = useState<{ userId: string; username: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) { router.replace('/auth/login'); return; }
    setUser(u);
    setBoards(getBoards(u.userId));
    setMounted(true);
  }, [router]);

  const handleCreate = () => {
    if (!newTitle.trim() || !user) return;
    const board = createBoard(newTitle.trim(), user.userId);
    setBoards(prev => [...prev, board]);
    setNewTitle('');
    setShowCreate(false);
  };

  const handleDelete = (e: React.MouseEvent, boardId: string) => {
    e.stopPropagation();
    if (confirm('Bu board silinecek. Emin misiniz?')) {
      deleteBoard(boardId);
      setBoards(prev => prev.filter(b => b.id !== boardId));
    }
  };

  const handleLogout = () => { logout(); router.replace('/auth/login'); };

  if (!mounted) return null;

  return (
    <>
      <nav className="navbar">
        <div className="navbar-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1.5" fill="url(#g1)"/><rect x="14" y="3" width="7" height="7" rx="1.5" fill="url(#g1)" opacity="0.7"/><rect x="3" y="14" width="7" height="7" rx="1.5" fill="url(#g1)" opacity="0.5"/><rect x="14" y="14" width="7" height="7" rx="1.5" fill="url(#g1)" opacity="0.3"/><defs><linearGradient id="g1" x1="0" y1="0" x2="24" y2="24"><stop stopColor="#8b5cf6"/><stop offset="1" stopColor="#6366f1"/></linearGradient></defs></svg>
          <span>TaskFlow</span>
        </div>
        <div className="navbar-right">
          <span className="navbar-user">👤 {user?.username}</span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Çıkış</button>
        </div>
      </nav>
      <div className="dashboard">
        <div className="dashboard-header">
          <h1>Board&apos;larım</h1>
          <button className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>+ Yeni Board</button>
        </div>
        <div className="board-grid">
          {boards.map((board, i) => (
            <div key={board.id} className="board-card animate-in" style={{ animationDelay: `${i * 0.05}s` }} onClick={() => router.push(`/board/${board.id}`)}>
              <div className="board-card-actions">
                <button className="btn btn-ghost btn-icon" onClick={(e) => handleDelete(e, board.id)} title="Sil">🗑️</button>
              </div>
              <h3>{board.title}</h3>
              <div className="meta">{new Date(board.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
            </div>
          ))}
          <button className="board-card board-card-new" onClick={() => setShowCreate(true)}>+ Yeni Board Oluştur</button>
        </div>
      </div>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Yeni Board Oluştur</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Board Adı</label>
                <input className="input" placeholder="Örn: Sprint 12" value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus onKeyDown={e => e.key === 'Enter' && handleCreate()} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>İptal</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={!newTitle.trim()}>Oluştur</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
