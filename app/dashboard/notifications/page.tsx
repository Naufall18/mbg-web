'use client';

import { useState, useEffect, useCallback } from 'react';
import { ApiClient } from '@/lib/api';

const DUMMY = [
  { id:1, title:'Pengajuan Dana Baru', message:'Budi Santoso mengajukan dana Operasional sebesar Rp 15.000.000', type:'fund_request', is_read:false, created_at:'2024-03-15T10:30:00' },
  { id:2, title:'Transaksi Disetujui', message:'Transaksi TRX-2024-0156 telah disetujui oleh Admin', type:'transaction', is_read:false, created_at:'2024-03-15T09:15:00' },
  { id:3, title:'Slip Gaji Diterbitkan', message:'Slip gaji bulan Maret 2024 telah diterbitkan untuk 5 karyawan', type:'payroll', is_read:true, created_at:'2024-03-14T16:00:00' },
  { id:4, title:'Anggota Baru', message:'Hendra Gunawan telah ditambahkan sebagai Driver di Departemen Distribusi', type:'member', is_read:true, created_at:'2024-03-14T11:00:00' },
  { id:5, title:'Pengajuan Dana Ditolak', message:'Pengajuan dana Peralatan oleh Andi Wijaya ditolak. Alasan: Budget belum tersedia', type:'fund_request', is_read:true, created_at:'2024-03-13T16:30:00' },
  { id:6, title:'Laporan Bulanan', message:'Laporan keuangan bulan Februari 2024 telah tersedia untuk diunduh', type:'report', is_read:true, created_at:'2024-03-01T08:00:00' },
];

type Notif = typeof DUMMY[number];

const typeIcon: Record<string,string> = { fund_request:'💰', transaction:'📊', payroll:'💳', member:'👤', report:'📋', system:'⚙️' };
const typeLabel: Record<string,string> = { fund_request:'Pengajuan Dana', transaction:'Transaksi', payroll:'Penggajian', member:'Anggota', report:'Laporan', system:'Sistem' };
const typeColor: Record<string,string> = { fund_request:'#DBEAFE', transaction:'#D1FAE5', payroll:'#FEF3C7', member:'#EDE9FE', report:'#FCE7F3', system:'#F1F5F9' };

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} hari lalu`;
  return new Date(dateStr).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all'|'unread'|'read'>('all');
  const [toast, setToast] = useState<{msg:string;type:'success'|'error'}|null>(null);

  const showToast = (msg:string, type:'success'|'error'='success') => {
    setToast({msg,type});
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    const res = await ApiClient.getNotifications();
    setNotifications(res.success && Array.isArray(res.data) ? res.data : DUMMY);
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.is_read;
    if (filter === 'read') return n.is_read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkRead = async (id: number) => {
    await ApiClient.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? {...n, is_read: true} : n));
  };

  const handleMarkAllRead = async () => {
    await ApiClient.markAllNotificationsRead();
    setNotifications(prev => prev.map(n => ({...n, is_read: true})));
    showToast('Semua notifikasi ditandai sudah dibaca');
  };

  const handleDelete = async (id: number) => {
    await ApiClient.deleteNotification(id);
    setNotifications(prev => prev.filter(n => n.id !== id));
    showToast('Notifikasi dihapus');
  };

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)', maxWidth: 800 }}>
      {/* Toast */}
      {toast && (
        <div style={{ position:'fixed', top:24, right:24, zIndex:9999, padding:'14px 24px', borderRadius:12,
          background: toast.type==='success' ? '#065F46' : '#991B1B', color:'white', fontSize:14, fontWeight:600,
          boxShadow:'0 8px 30px rgba(0,0,0,0.15)', animation:'fade-in-up 0.3s ease' }}>
          {toast.type==='success' ? '✅' : '❌'} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="content-header">
        <div>
          <h1 className="page-title">Notifikasi</h1>
          <p className="page-subtitle">{unreadCount > 0 ? `${unreadCount} notifikasi belum dibaca` : 'Semua notifikasi sudah dibaca'}</p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={handleMarkAllRead}>
            ✓ Tandai Semua Dibaca
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filter-group" style={{ marginBottom:'var(--sp-6)' }}>
        {[
          {v:'all' as const, l:`Semua (${notifications.length})`},
          {v:'unread' as const, l:`Belum Dibaca (${unreadCount})`},
          {v:'read' as const, l:`Sudah Dibaca (${notifications.length - unreadCount})`},
        ].map(f => (
          <button key={f.v} className={`filter-btn ${filter===f.v?'active':''}`} onClick={() => setFilter(f.v)}>{f.l}</button>
        ))}
      </div>

      {/* Notification List */}
      <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-3)' }}>
        {loading ? (
          <div className="card" style={{ padding:'var(--sp-8)', textAlign:'center', color:'var(--color-gray-400)' }}>Memuat notifikasi...</div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ padding:'var(--sp-8)', textAlign:'center', color:'var(--color-gray-400)' }}>
            <div style={{ fontSize:48, marginBottom:'var(--sp-4)' }}>🔔</div>
            <p>Tidak ada notifikasi</p>
          </div>
        ) : filtered.map(n => (
          <div key={n.id} className="card" style={{
            padding:'var(--sp-4) var(--sp-5)',
            borderLeft: !n.is_read ? '4px solid var(--color-primary)' : '4px solid transparent',
            background: !n.is_read ? 'var(--blue-50)' : 'white',
            cursor: !n.is_read ? 'pointer' : 'default',
            transition: 'all 0.2s ease',
          }}
          onClick={() => !n.is_read && handleMarkRead(n.id)}>
            <div style={{ display:'flex', gap:'var(--sp-4)', alignItems:'flex-start' }}>
              {/* Icon */}
              <div style={{
                width:44, height:44, borderRadius:12, flexShrink:0,
                background: typeColor[n.type] || '#F1F5F9',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:20,
              }}>
                {typeIcon[n.type] || '📌'}
              </div>

              {/* Content */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:'var(--sp-3)', marginBottom:4 }}>
                  <div>
                    <span style={{ fontSize:14, fontWeight: !n.is_read ? 700 : 600, color:'var(--color-gray-800)' }}>{n.title}</span>
                    <span style={{ marginLeft:8, fontSize:11, padding:'2px 8px', borderRadius:99,
                      background: typeColor[n.type] || '#F1F5F9',
                      color:'var(--color-gray-600)', fontWeight:500 }}>
                      {typeLabel[n.type] || n.type}
                    </span>
                  </div>
                  <span style={{ fontSize:12, color:'var(--color-gray-400)', whiteSpace:'nowrap', flexShrink:0 }}>
                    {timeAgo(n.created_at)}
                  </span>
                </div>
                <p style={{ fontSize:13, color:'var(--color-gray-500)', lineHeight:1.5, margin:0 }}>{n.message}</p>
              </div>

              {/* Actions */}
              <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                {!n.is_read && (
                  <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--color-primary)', marginTop:6 }} title="Belum dibaca" />
                )}
                <button onClick={e => { e.stopPropagation(); handleDelete(n.id); }}
                  style={{ background:'none', border:'none', cursor:'pointer', color:'var(--color-gray-400)', padding:4, borderRadius:6, fontSize:14 }}
                  title="Hapus">🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
