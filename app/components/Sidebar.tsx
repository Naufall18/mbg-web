'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useAuth } from '@/lib/auth-context';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: 'grid' },
    { name: 'Transaksi', href: '/dashboard/transactions', icon: 'trending' },
    { name: 'Anggota', href: '/dashboard/members', icon: 'users' },
    { name: 'Penggajian', href: '/dashboard/payroll', icon: 'payroll' },
    { name: 'Pengajuan Dana', href: '/dashboard/fund-requests', icon: 'wallet' },
    { name: 'Laporan', href: '/dashboard/reports', icon: 'chart' },
    { name: 'Notifikasi', href: '/dashboard/notifications', icon: 'bell' },
    { name: 'Asisten AI', href: '/dashboard/ai', icon: 'ai' },
  ];

  const settingsItems = [
    { name: 'Pengaturan', href: '/dashboard/settings', icon: 'settings' },
  ];

  const handleLogout = async () => {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
      await logout();
      router.push('/login');
    }
  };

  const initials = (name: string) =>
    name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(href);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Header */}
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          {!collapsed && <span className="logo-text">MBG <span>Finance</span></span>}
        </div>
        <button
          className="sidebar-collapse-btn"
          onClick={() => setCollapsed(v => !v)}
          title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }}>
            <path d="M10 4L6 8l4 4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Main Nav */}
      {!collapsed && <div className="sidebar-label">Menu Utama</div>}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${isActive(item.href) ? 'active' : ''}`}
            title={collapsed ? item.name : undefined}
          >
            <span className="nav-icon">{getIconSVG(item.icon)}</span>
            {!collapsed && <span className="nav-text">{item.name}</span>}
            {collapsed && <span className="nav-tooltip">{item.name}</span>}
          </Link>
        ))}
      </nav>

      {/* Settings Nav */}
      {!collapsed && <div className="sidebar-label">Lainnya</div>}
      <nav className="sidebar-nav">
        {settingsItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${isActive(item.href) ? 'active' : ''}`}
            title={collapsed ? item.name : undefined}
          >
            <span className="nav-icon">{getIconSVG(item.icon)}</span>
            {!collapsed && <span className="nav-text">{item.name}</span>}
            {collapsed && <span className="nav-tooltip">{item.name}</span>}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        {!collapsed && (
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.avatar
                ? <img src={user.avatar} alt={user?.name} />
                : <span>{initials(user?.name || 'AD')}</span>
              }
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'Admin'}</div>
              <div className="sidebar-user-role">{user?.role || 'Administrator'}</div>
            </div>
          </div>
        )}
        <button
          className="btn-logout"
          onClick={handleLogout}
          title="Keluar"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6 15H3a1 1 0 01-1-1V4a1 1 0 011-1h3M12 13l4-4-4-4M16 9H7" />
          </svg>
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </aside>
  );
}

function getIconSVG(name: string): React.ReactNode {
  const icons: Record<string, React.ReactNode> = {
    grid: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="2" width="7" height="7" rx="2" />
        <rect x="11" y="2" width="7" height="4" rx="2" />
        <rect x="2" y="11" width="7" height="7" rx="2" />
        <rect x="11" y="8" width="7" height="7" rx="2" />
      </svg>
    ),
    trending: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 14l4-4 3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13 7h4v4" strokeLinecap="round" />
        <path d="M2 17h16" strokeLinecap="round" />
      </svg>
    ),
    users: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="8" cy="6" r="3" />
        <path d="M2 17c0-3 3-5 6-5s6 2 6 5" strokeLinecap="round" />
        <circle cx="15" cy="6" r="2" />
        <path d="M15 11c2 0 4 1.5 4 3.5" strokeLinecap="round" />
      </svg>
    ),
    payroll: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="16" height="14" rx="2" />
        <path d="M2 7h16" />
        <path d="M6 11h2M6 14h5" strokeLinecap="round" />
        <circle cx="14.5" cy="12.5" r="2" />
        <path d="M14.5 10.5v-.5M14.5 14.5v-.5" strokeLinecap="round" />
      </svg>
    ),
    chart: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="2" width="16" height="16" rx="2" />
        <path d="M6 14V10M10 14V7M14 14v-3" strokeLinecap="round" />
      </svg>
    ),
    settings: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="10" cy="10" r="3" />
        <path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.2 3.2l1.4 1.4M15.4 15.4l1.4 1.4M15.4 3.2l-1.4 1.4M4.6 15.4l-1.4 1.4" strokeLinecap="round" />
      </svg>
    ),
    ai: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2a8 8 0 0 0-8 8v6h16v-6a8 8 0 0 0-8-8z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 16v3M15 16v3M6 10h.01M18 10h.01" strokeLinecap="round"/>
        <path d="M8 2h8" strokeLinecap="round"/>
      </svg>
    ),
    wallet: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="5" width="16" height="12" rx="2" />
        <path d="M2 9h16" />
        <circle cx="14" cy="12" r="1.5" />
        <path d="M6 5V4a2 2 0 012-2h4a2 2 0 012 2v1" />
      </svg>
    ),
    bell: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M10 2a5 5 0 00-5 5v3l-2 2v1h14v-1l-2-2V7a5 5 0 00-5-5z" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 15a2 2 0 004 0" strokeLinecap="round"/>
      </svg>
    ),
  };
  return icons[name] || null;
}
