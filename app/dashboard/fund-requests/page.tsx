'use client';

import { useState, useEffect, useCallback } from 'react';
import { ApiClient } from '@/lib/api';

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const DUMMY = [
  { id:1, jenis:'Operasional', amount:15_000_000, description:'Pembelian bahan baku makanan minggu ke-3', status:'pending', requester:{ id:1, name:'Budi Santoso' }, approver:null, rejection_reason:null, created_at:'2024-03-15T10:00:00', approved_at:null },
  { id:2, jenis:'Distribusi', amount:8_500_000, description:'Biaya distribusi makanan ke 5 sekolah', status:'approved', requester:{ id:2, name:'Dewi Lestari' }, approver:{ id:1, name:'Admin MBG' }, rejection_reason:null, created_at:'2024-03-14T09:00:00', approved_at:'2024-03-14T14:00:00' },
  { id:3, jenis:'Peralatan', amount:25_000_000, description:'Pengadaan kompor gas industri 2 unit', status:'rejected', requester:{ id:3, name:'Andi Wijaya' }, approver:{ id:1, name:'Admin MBG' }, rejection_reason:'Budget belum tersedia untuk kuartal ini', created_at:'2024-03-13T08:00:00', approved_at:'2024-03-13T16:00:00' },
  { id:4, jenis:'Operasional', amount:5_000_000, description:'Pembayaran listrik dan air dapur pusat', status:'approved', requester:{ id:4, name:'Siti Rahayu' }, approver:{ id:1, name:'Admin MBG' }, rejection_reason:null, created_at:'2024-03-12T11:00:00', approved_at:'2024-03-12T15:00:00' },
  { id:5, jenis:'Distribusi', amount:12_000_000, description:'Sewa kendaraan distribusi bulan April', status:'pending', requester:{ id:5, name:'Hendra Gunawan' }, approver:null, rejection_reason:null, created_at:'2024-03-11T14:00:00', approved_at:null },
];

type FundReq = typeof DUMMY[number];

const statusClass: Record<string,string> = { pending:'status-badge status-pending', approved:'status-badge status-completed', rejected:'status-badge status-rejected' };
const statusLabel: Record<string,string> = { pending:'Menunggu', approved:'Disetujui', rejected:'Ditolak' };

export default function FundRequestsPage() {
  const [data, setData] = useState<FundReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ jenis:'Operasional', amount:'', description:'' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:'success'|'error'}|null>(null);
  const [rejectId, setRejectId] = useState<number|null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const showToast = (msg:string, type:'success'|'error'='success') => {
    setToast({msg,type});
    setTimeout(() => setToast(null), 3500);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    const res = await ApiClient.getFundRequests(filter !== 'all' ? { status: filter } : undefined);
    setData(res.success && Array.isArray(res.data) ? res.data : DUMMY);
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = data.filter(d => {
    if (search) {
      const s = search.toLowerCase();
      if (!d.description?.toLowerCase().includes(s) && !d.requester?.name?.toLowerCase().includes(s) && !d.jenis?.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const stats = {
    total: data.length,
    pending: data.filter(d => d.status === 'pending').length,
    approved: data.filter(d => d.status === 'approved').length,
    rejected: data.filter(d => d.status === 'rejected').length,
    totalAmount: data.reduce((s,d) => s + (d.amount||0), 0),
  };

  const handleCreate = async () => {
    if (!form.amount || !form.description) { showToast('Isi semua field','error'); return; }
    setSaving(true);
    const res = await ApiClient.createFundRequest({ jenis: form.jenis, amount: Number(form.amount), description: form.description });
    if (res.success) { showToast('Pengajuan dana berhasil dibuat!'); setShowForm(false); setForm({ jenis:'Operasional', amount:'', description:'' }); fetchData(); }
    else { showToast(res.error || 'Gagal membuat pengajuan', 'error'); }
    setSaving(false);
  };

  const handleApprove = async (id: number) => {
    const res = await ApiClient.approveFundRequest(id);
    if (res.success) { showToast('Pengajuan disetujui!'); fetchData(); }
    else showToast(res.error || 'Gagal menyetujui', 'error');
  };

  const handleReject = async () => {
    if (!rejectId || !rejectReason) return;
    const res = await ApiClient.rejectFundRequest(rejectId, rejectReason);
    if (res.success) { showToast('Pengajuan ditolak'); setRejectId(null); setRejectReason(''); fetchData(); }
    else showToast(res.error || 'Gagal menolak', 'error');
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus pengajuan ini?')) return;
    const res = await ApiClient.deleteFundRequest(id);
    if (res.success) { showToast('Pengajuan dihapus'); fetchData(); }
    else showToast(res.error || 'Gagal menghapus', 'error');
  };

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)' }}>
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
          <h1 className="page-title">Pengajuan Dana</h1>
          <p className="page-subtitle">Kelola pengajuan dana operasional dan distribusi MBG</p>
        </div>
        <div style={{ display:'flex', gap:'var(--sp-3)' }}>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Ajukan Dana</button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          { label:'Total Pengajuan', value: stats.total, icon:'📋', sub:`${stats.total} pengajuan`, color:'blue' },
          { label:'Menunggu', value: stats.pending, icon:'⏳', sub:'Perlu persetujuan', color:'orange' },
          { label:'Disetujui', value: stats.approved, icon:'✅', sub:'Dana dicairkan', color:'green' },
          { label:'Total Nominal', value: fmt(stats.totalAmount), icon:'💰', sub:'Semua pengajuan', color:'blue' },
        ].map((s,i) => (
          <div key={i} className={`stat-card stat-${s.color}`}>
            <div className="stat-icon">{s.icon}</div>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-change">{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'var(--sp-3)', marginBottom:'var(--sp-6)' }}>
        <div className="filter-group">
          {[{v:'all',l:'Semua'},{v:'pending',l:'Menunggu'},{v:'approved',l:'Disetujui'},{v:'rejected',l:'Ditolak'}].map(f => (
            <button key={f.v} className={`filter-btn ${filter===f.v?'active':''}`} onClick={() => setFilter(f.v)}>{f.l}</button>
          ))}
        </div>
        <div style={{ position:'relative' }}>
          <input type="text" className="input-field" placeholder="Cari pengajuan..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft:'var(--sp-10)', width:240 }} />
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        {loading ? (
          <div style={{ padding:'var(--sp-8)', textAlign:'center', color:'var(--color-gray-400)' }}>Memuat data...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding:'var(--sp-8)', textAlign:'center', color:'var(--color-gray-400)' }}>Tidak ada data pengajuan</div>
        ) : (
          <table className="data-table">
            <thead><tr>
              <th>NO</th><th>TANGGAL</th><th>PEMOHON</th><th>JENIS</th><th>DESKRIPSI</th><th>NOMINAL</th><th>STATUS</th><th>AKSI</th>
            </tr></thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={d.id}>
                  <td>{i+1}</td>
                  <td>{new Date(d.created_at).toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' })}</td>
                  <td><strong>{d.requester?.name || '-'}</strong></td>
                  <td><span className="category-badge" style={{ background: d.jenis==='Operasional' ? '#DBEAFE' : d.jenis==='Distribusi' ? '#D1FAE5' : '#FEF3C7',
                    color: d.jenis==='Operasional' ? '#1E40AF' : d.jenis==='Distribusi' ? '#065F46' : '#92400E' }}>{d.jenis}</span></td>
                  <td style={{ maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={d.description}>{d.description}</td>
                  <td><strong>{fmt(d.amount)}</strong></td>
                  <td><span className={statusClass[d.status] || 'status-badge'}>{statusLabel[d.status] || d.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      {d.status === 'pending' && (
                        <>
                          <button className="btn btn-sm" style={{ background:'#D1FAE5', color:'#065F46', border:'none', borderRadius:8, padding:'4px 10px', cursor:'pointer', fontSize:13 }}
                            onClick={() => handleApprove(d.id)} title="Setujui">✓</button>
                          <button className="btn btn-sm" style={{ background:'#FEE2E2', color:'#991B1B', border:'none', borderRadius:8, padding:'4px 10px', cursor:'pointer', fontSize:13 }}
                            onClick={() => { setRejectId(d.id); setRejectReason(''); }} title="Tolak">✕</button>
                        </>
                      )}
                      {d.status === 'pending' && (
                        <button className="btn btn-sm" style={{ background:'#FEF3C7', color:'#92400E', border:'none', borderRadius:8, padding:'4px 10px', cursor:'pointer', fontSize:13 }}
                          onClick={() => handleDelete(d.id)} title="Hapus">🗑</button>
                      )}
                      {d.status === 'rejected' && d.rejection_reason && (
                        <button className="btn btn-sm" style={{ background:'#F1F5F9', color:'#475569', border:'none', borderRadius:8, padding:'4px 10px', cursor:'pointer', fontSize:13 }}
                          onClick={() => alert(`Alasan penolakan:\n${d.rejection_reason}`)} title="Lihat alasan">ℹ</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth:500 }}>
            <div className="modal-header">
              <h2>Ajukan Dana Baru</h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-5)', padding:'var(--sp-6)' }}>
              <div className="form-group">
                <label className="form-label">Jenis Pengajuan</label>
                <select className="input-field" value={form.jenis} onChange={e => setForm(f => ({...f, jenis:e.target.value}))}>
                  <option>Operasional</option><option>Distribusi</option><option>Peralatan</option><option>Darurat</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Nominal (Rp)</label>
                <input type="number" className="input-field" placeholder="Masukkan nominal" value={form.amount} onChange={e => setForm(f => ({...f, amount:e.target.value}))} />
              </div>
              <div className="form-group">
                <label className="form-label">Deskripsi / Alasan</label>
                <textarea className="input-field" rows={3} placeholder="Jelaskan kebutuhan dana..." value={form.description} onChange={e => setForm(f => ({...f, description:e.target.value}))} style={{ resize:'vertical' }} />
              </div>
              <div style={{ display:'flex', gap:'var(--sp-3)', justifyContent:'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Batal</button>
                <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? '⏳ Mengirim...' : '📤 Ajukan Dana'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectId !== null && (
        <div className="modal-overlay" onClick={() => setRejectId(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth:450 }}>
            <div className="modal-header">
              <h2>Tolak Pengajuan</h2>
              <button className="modal-close" onClick={() => setRejectId(null)}>✕</button>
            </div>
            <div style={{ padding:'var(--sp-6)', display:'flex', flexDirection:'column', gap:'var(--sp-4)' }}>
              <div className="form-group">
                <label className="form-label">Alasan Penolakan <span style={{color:'red'}}>*</span></label>
                <textarea className="input-field" rows={3} placeholder="Masukkan alasan penolakan..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} style={{ resize:'vertical' }} />
              </div>
              <div style={{ display:'flex', gap:'var(--sp-3)', justifyContent:'flex-end' }}>
                <button className="btn btn-secondary" onClick={() => setRejectId(null)}>Batal</button>
                <button className="btn btn-primary" style={{ background:'#DC2626' }} onClick={handleReject} disabled={!rejectReason.trim()}>Tolak Pengajuan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
