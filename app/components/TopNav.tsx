'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { ApiClient } from '@/lib/api';

interface Notif {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export default function TopNav() {
  const { user } = useAuth();
  const router = useRouter();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [search, setSearch] = useState('');
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    // Load dummy notifications + API fallback
    const dummyNotifs: Notif[] = [
      { id: 1, title: 'Transaksi Disetujui', message: 'Dana MBG Pusat Rp 75jt telah disetujui', is_read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
      { id: 2, title: 'Penggajian Baru', message: 'Slip gaji Maret 2024 telah diterbitkan', is_read: false, created_at: new Date(Date.now() - 7200000).toISOString() },
      { id: 3, title: 'Anggota Baru', message: 'Dewi Lestari bergabung sebagai anggota', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
    ];
    ApiClient.getNotifications().then(res => {
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setNotifications(res.data as Notif[]);
      } else {
        setNotifications(dummyNotifs);
      }
    }).catch(() => setNotifications(dummyNotifs));
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    await ApiClient.markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  };

  const markRead = async (id: number) => {
    await ApiClient.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  };

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m lalu`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}j lalu`;
    return `${Math.floor(diff / 86400000)}h lalu`;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/dashboard/transactions?search=${encodeURIComponent(search)}`);
    }
  };

  const initials = (name: string) => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <header className="top-nav">
      {/* Search */}
      <form className="search-container" onSubmit={handleSearch}>
        <svg className="search-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="6.5" cy="6.5" r="4.5" />
          <path d="M10 10l4 4" strokeLinecap="round" />
        </svg>
        <input
          type="text"
          className="search-input"
          placeholder="Cari transaksi, anggota..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button type="button" className="search-clear" onClick={() => setSearch('')}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </form>

      <div className="top-nav-right">
        {/* Notifications */}
        <div className="notif-wrapper" ref={notifRef}>
          <button
            className={`notification-btn ${showNotif ? 'active' : ''}`}
            onClick={() => { setShowNotif(v => !v); setShowProfile(false); }}
            title="Notifikasi"
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M10 2a6 6 0 00-6 6v3l-1.5 2.5A1 1 0 003.5 15h13a1 1 0 00.86-1.5L16 11V8a6 6 0 00-6-6z" />
              <path d="M8 15a2 2 0 004 0" />
            </svg>
            {unread > 0 && <span className="notification-badge">{unread > 9 ? '9+' : unread}</span>}
          </button>

          {showNotif && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <span className="notif-title">Notifikasi</span>
                {unread > 0 && (
                  <button className="notif-mark-all" onClick={markAllRead}>Tandai semua dibaca</button>
                )}
              </div>
              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">Tidak ada notifikasi</div>
                ) : notifications.map(n => (
                  <div
                    key={n.id}
                    className={`notif-item ${!n.is_read ? 'unread' : ''}`}
                    onClick={() => markRead(n.id)}
                  >
                    <div className={`notif-dot ${!n.is_read ? 'active' : ''}`} />
                    <div className="notif-content">
                      <div className="notif-item-title">{n.title}</div>
                      <div className="notif-item-msg">{n.message}</div>
                      <div className="notif-item-time">{timeAgo(n.created_at)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="profile-wrapper" ref={profileRef}>
          <button
            className={`user-profile-dropdown ${showProfile ? 'active' : ''}`}
            onClick={() => { setShowProfile(v => !v); setShowNotif(false); }}
          >
            <div className="avatar-initials">
              {user?.avatar
                ? <img src={user.avatar} alt={user.name} className="avatar" />
                : <span>{initials(user?.name || 'AD')}</span>
              }
            </div>
            <div className="profile-info">
              <div className="profile-name">{user?.name || 'Admin'}</div>
              <div className="profile-role">{user?.role || 'Administrator'}</div>
            </div>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ transition: 'transform 0.2s', transform: showProfile ? 'rotate(180deg)' : 'none' }}>
              <path d="M3 5l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {showProfile && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="avatar-initials large">
                  {user?.avatar
                    ? <img src={user.avatar} alt={user.name} className="avatar" />
                    : <span>{initials(user?.name || 'AD')}</span>
                  }
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--fs-sm)', color: 'var(--color-gray-800)' }}>{user?.name}</div>
                  <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-gray-500)' }}>{user?.email}</div>
                </div>
              </div>
              <div className="profile-dropdown-divider" />
              <a href="/dashboard/settings" className="profile-dropdown-item">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="2.5" /><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M2.9 2.9l1 1M12.1 12.1l1 1M12.1 2.9l-1 1M3.9 12.1l-1 1" /></svg>
                Pengaturan
              </a>
              <div className="profile-dropdown-divider" />
              <a href="/login" className="profile-dropdown-item danger">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 13H3a1 1 0 01-1-1V4a1 1 0 011-1h3M10 11l4-3-4-3M14 8H6" strokeLinecap="round" /></svg>
                Keluar
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
