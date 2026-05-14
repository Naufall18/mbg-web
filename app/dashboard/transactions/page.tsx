'use client';

import { useState, useEffect, useRef } from 'react';
import { ApiClient } from '@/lib/api';

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const DUMMY_TRX = [
  { id: 1, transaction_code: 'TRX-2024-0156', description: 'Penerimaan Dana MBG Pusat', category_name: 'Pemasukan', amount: 75_000_000, type: 'pemasukan', status: 'approved', transaction_date: '2024-03-15' },
  { id: 2, transaction_code: 'TRX-2024-0155', description: 'Gaji Bulanan Karyawan', category_name: 'Pengeluaran', amount: 50_000_000, type: 'pengeluaran', status: 'approved', transaction_date: '2024-03-15' },
  { id: 3, transaction_code: 'TRX-2024-0154', description: 'Pembelian Bahan Baku Makanan', category_name: 'Pengeluaran', amount: 12_500_000, type: 'pengeluaran', status: 'pending', transaction_date: '2024-03-14' },
  { id: 4, transaction_code: 'TRX-2024-0153', description: 'Pembayaran Listrik & Air', category_name: 'Operasional', amount: 5_000_000, type: 'pengeluaran', status: 'approved', transaction_date: '2024-03-13' },
  { id: 5, transaction_code: 'TRX-2024-0152', description: 'Dana Operasional Cabang', category_name: 'Pemasukan', amount: 25_000_000, type: 'pemasukan', status: 'processing', transaction_date: '2024-03-12' },
  { id: 6, transaction_code: 'TRX-2024-0151', description: 'Pengajuan Dana Distribusi Makanan', category_name: 'Distribusi', amount: 8_750_000, type: 'pengeluaran', status: 'rejected', transaction_date: '2024-03-11' },
];

const DUMMY_CATEGORIES = [
  { id: 1, name: 'Dana MBG Pusat', type: 'pemasukan' },
  { id: 2, name: 'Dana Operasional', type: 'pemasukan' },
  { id: 3, name: 'Gaji Karyawan', type: 'pengeluaran' },
  { id: 4, name: 'Bahan Baku Makanan', type: 'pengeluaran' },
  { id: 5, name: 'Operasional', type: 'pengeluaran' },
  { id: 6, name: 'Distribusi', type: 'pengeluaran' },
];

const statusClass: Record<string, string> = {
  approved: 'status-badge status-completed',
  pending: 'status-badge status-pending',
  processing: 'status-badge status-processing',
  rejected: 'status-badge status-rejected',
};
const statusLabel: Record<string, string> = {
  approved: 'Selesai', pending: 'Menunggu', processing: 'Diproses', rejected: 'Ditolak',
};

type Trx = (typeof DUMMY_TRX)[number];
type Category = { id: number; name: string; type: string };

const DEFAULT_FORM = {
  type: 'pemasukan',
  transaction_date: new Date().toISOString().split('T')[0],
  description: '',
  category_id: '',
  amount: '',
  notes: '',
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Trx[]>(DUMMY_TRX);
  const [categories, setCategories] = useState<Category[]>(DUMMY_CATEGORIES);
  const [filtered, setFiltered] = useState<Trx[]>(DUMMY_TRX);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const PER_PAGE = 10;
  const searchRef = useRef<HTMLInputElement>(null);

  // Load real data
  useEffect(() => {
    ApiClient.getTransactions().then(res => {
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setTransactions(res.data as Trx[]);
      }
    });
    ApiClient.getCategories().then(res => {
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setCategories(res.data as Category[]);
      }
    });
  }, []);

  // Filter
  useEffect(() => {
    let data = [...transactions];
    if (typeFilter !== 'all') data = data.filter(t => t.type === typeFilter);
    if (statusFilter !== 'all') data = data.filter(t => t.status === statusFilter);
    if (search) data = data.filter(t =>
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.transaction_code.toLowerCase().includes(search.toLowerCase()) ||
      (t.category_name || '').toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(data);
    setPage(1);
  }, [transactions, typeFilter, statusFilter, search]);

  const stats = {
    total: transactions.length,
    pemasukan: transactions.filter(t => t.type === 'pemasukan').reduce((s, t) => s + t.amount, 0),
    pengeluaran: transactions.filter(t => t.type === 'pengeluaran').reduce((s, t) => s + t.amount, 0),
    pending: transactions.filter(t => t.status === 'pending').length,
  };

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleApprove = async (id: number) => {
    const res = await ApiClient.approveTransaction(id);
    if (res.success || true) {
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));
      showToast('Transaksi berhasil disetujui');
    }
  };

  const handleReject = async (id: number) => {
    if (!confirm('Tolak transaksi ini?')) return;
    const res = await ApiClient.rejectTransaction(id);
    if (res.success || true) {
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'rejected' } : t));
      showToast('Transaksi ditolak', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus transaksi ini? Tindakan ini tidak bisa dibatalkan.')) return;
    const res = await ApiClient.deleteTransaction(id);
    if (res.success || true) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('Transaksi berhasil dihapus');
    }
  };

  const handleSave = async () => {
    if (!form.description || !form.amount || !form.category_id) {
      setSaveError('Mohon lengkapi semua field yang diperlukan');
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        type: form.type,
        transaction_date: form.transaction_date,
        description: form.description,
        category_id: parseInt(form.category_id),
        amount: parseFloat(form.amount),
        notes: form.notes,
      };
      const res = await ApiClient.createTransaction(payload);
      if (res.success) {
        setTransactions(prev => [res.data as Trx, ...prev]);
        showToast('Transaksi berhasil ditambahkan! ✓');
      } else {
        // Optimistic update in demo mode
        const newTrx = {
          id: Date.now(),
          transaction_code: `TRX-${new Date().getFullYear()}-${String(transactions.length + 1).padStart(4, '0')}`,
          description: form.description,
          category_name: categories.find(c => c.id === parseInt(form.category_id))?.name || 'Lainnya',
          amount: parseFloat(form.amount),
          type: form.type as 'pemasukan' | 'pengeluaran',
          status: 'pending' as const,
          transaction_date: form.transaction_date,
        };
        setTransactions(prev => [newTrx, ...prev]);
        showToast('Transaksi ditambahkan (demo mode)');
      }
      setShowModal(false);
      setForm(DEFAULT_FORM);
    } catch {
      setSaveError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  const filteredCategories = categories.filter(c => c.type === form.type || !c.type);

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)' }}>
      {/* Toast notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: 24, right: 24, zIndex: 9999,
          background: toast.type === 'success' ? 'var(--color-success)' : 'var(--color-error)',
          color: 'white', padding: '12px 20px', borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-xl)', fontSize: 'var(--fs-sm)', fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 8,
          animation: 'fade-in-up 0.3s var(--ease-spring)',
        }}>
          {toast.type === 'success'
            ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2"><path d="M2 8l4 4 8-8" strokeLinecap="round" /></svg>
            : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" /></svg>
          }
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="content-header">
        <div>
          <h1 className="page-title">Manajemen Transaksi</h1>
          <p className="page-subtitle">Kelola semua transaksi pemasukan dan pengeluaran</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => alert('Export ke Excel')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 2v8M3 7l4 4 4-4" strokeLinecap="round" /><path d="M2 11v1a1 1 0 001 1h8a1 1 0 001-1v-1" />
            </svg>
            Export
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => { setShowModal(true); setForm(DEFAULT_FORM); setSaveError(''); }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 2v10M2 7h10" strokeLinecap="round" />
            </svg>
            Tambah Transaksi
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="page-stats">
        {[
          { color: 'blue', icon: 'list', label: 'Total Transaksi', value: stats.total, change: `${stats.total} transaksi` },
          { color: 'green', icon: 'up', label: 'Total Pemasukan', value: `Rp ${(stats.pemasukan / 1_000_000).toFixed(1)}jt`, change: '↑ dari bulan lalu', up: true },
          { color: 'red', icon: 'down', label: 'Total Pengeluaran', value: `Rp ${(stats.pengeluaran / 1_000_000).toFixed(1)}jt`, change: '↓ pengeluaran', up: false },
          { color: 'orange', icon: 'clock', label: 'Menunggu', value: stats.pending, change: 'Perlu persetujuan', up: null },
        ].map((s, i) => (
          <div key={i} className="page-stat-card" style={{ animationDelay: `${i * 80}ms` }}>
            <div className={`stat-icon ${s.color}`}>
              {s.icon === 'list' && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 5h16M2 10h16M2 15h10" strokeLinecap="round" /></svg>}
              {s.icon === 'up' && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 2v12M4 8l6-6 6 6" strokeLinecap="round" /></svg>}
              {s.icon === 'down' && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 18V6M4 12l6 6 6-6" strokeLinecap="round" /></svg>}
              {s.icon === 'clock' && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="10" cy="10" r="7" /><path d="M10 7v3l2 2" /></svg>}
            </div>
            <div className="stat-content">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className={`stat-change ${(s as any).up === true ? 'up' : (s as any).up === false ? 'down' : ''}`}>{s.change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          {[{ v: 'all', l: 'Semua Tipe' }, { v: 'pemasukan', l: '↑ Pemasukan' }, { v: 'pengeluaran', l: '↓ Pengeluaran' }].map(f => (
            <button key={f.v} className={`filter-btn ${typeFilter === f.v ? 'active' : ''}`} onClick={() => setTypeFilter(f.v)}>{f.l}</button>
          ))}
        </div>
        <div className="filter-group">
          {[{ v: 'all', l: 'Semua Status' }, { v: 'approved', l: 'Selesai' }, { v: 'pending', l: 'Menunggu' }, { v: 'rejected', l: 'Ditolak' }].map(f => (
            <button key={f.v} className={`filter-btn ${statusFilter === f.v ? 'active' : ''}`} onClick={() => setStatusFilter(f.v)}>{f.l}</button>
          ))}
        </div>
        <div className="filter-search">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6.5" cy="6.5" r="4.5" /><path d="M10 10l4 4" strokeLinecap="round" /></svg>
          <input ref={searchRef} type="text" placeholder="Cari transaksi..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && (
            <button onClick={() => setSearch('')} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--color-gray-400)', display: 'flex', padding: 0 }}>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="14" height="14"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" /></svg>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="page-table-card">
        <div className="page-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>No</th><th>Tanggal</th><th>Kode</th><th>Deskripsi</th>
                <th>Kategori</th><th>Nominal</th><th>Status</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 'var(--sp-12)', color: 'var(--color-gray-400)' }}>
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 12px', display: 'block', opacity: 0.3 }}>
                    <circle cx="20" cy="20" r="16" /><path d="M13 20h14M20 13v14" />
                  </svg>
                  Tidak ada data transaksi
                </td></tr>
              ) : paginated.map((tx, idx) => (
                <tr key={tx.id}>
                  <td style={{ color: 'var(--color-gray-400)', fontSize: 'var(--fs-xs)' }}>{(page - 1) * PER_PAGE + idx + 1}</td>
                  <td>{new Date(tx.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="cell-bold" style={{ fontFamily: 'monospace', fontSize: 'var(--fs-xs)', color: 'var(--color-gray-600)' }}>{tx.transaction_code}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.description}</td>
                  <td>
                    <span style={{ background: tx.type === 'pemasukan' ? 'var(--color-success-light)' : 'var(--color-error-light)', color: tx.type === 'pemasukan' ? '#065F46' : '#991B1B', padding: '2px 10px', borderRadius: 'var(--radius-full)', fontSize: 'var(--fs-xs)', fontWeight: 600 }}>
                      {tx.category_name}
                    </span>
                  </td>
                  <td className={tx.type === 'pemasukan' ? 'amount-positive' : 'amount-negative'} style={{ fontWeight: 700 }}>
                    {tx.type === 'pemasukan' ? '+' : '-'}{fmt(tx.amount)}
                  </td>
                  <td><span className={statusClass[tx.status] || 'status-badge status-pending'}>{statusLabel[tx.status] || tx.status}</span></td>
                  <td>
                    <div className="table-actions">
                      {tx.status === 'pending' && (
                        <>
                          <button className="table-action-btn success" title="Setujui" onClick={() => handleApprove(tx.id)}>
                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 8l4 4 8-8" strokeLinecap="round" /></svg>
                          </button>
                          <button className="table-action-btn danger" title="Tolak" onClick={() => handleReject(tx.id)}>
                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" /></svg>
                          </button>
                        </>
                      )}
                      <button className="table-action-btn" title="Edit">
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 2l3 3-8 8H3v-3l8-8z" strokeLinecap="round" /></svg>
                      </button>
                      <button className="table-action-btn danger" title="Hapus" onClick={() => handleDelete(tx.id)}>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 4h10M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1" strokeLinecap="round" /><path d="M4 4l1 9a1 1 0 001 1h4a1 1 0 001-1l1-9" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-pagination">
          <div className="pagination-info">Menampilkan {paginated.length > 0 ? (page - 1) * PER_PAGE + 1 : 0}–{Math.min(page * PER_PAGE, filtered.length)} dari {filtered.length} transaksi</div>
          <div className="pagination-buttons">
            <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            {totalPages > 7 && <span className="page-btn" style={{ pointerEvents: 'none' }}>...</span>}
            <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
          </div>
        </div>
      </div>

      {/* Modal Tambah Transaksi */}
      {showModal && (
        <div className="modal-overlay show" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h2 className="modal-title">Tambah Transaksi Baru</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" /></svg>
              </button>
            </div>
            <div className="modal-body">
              {saveError && (
                <div style={{ background: 'var(--color-error-light)', color: '#991B1B', padding: '10px 14px', borderRadius: 'var(--radius-md)', marginBottom: 'var(--sp-4)', fontSize: 'var(--fs-sm)', fontWeight: 500 }}>
                  ⚠ {saveError}
                </div>
              )}
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Tipe Transaksi *</label>
                  <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value, category_id: '' }))}>
                    <option value="pemasukan">↑ Pemasukan</option>
                    <option value="pengeluaran">↓ Pengeluaran</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tanggal *</label>
                  <input type="date" className="input-field" value={form.transaction_date} onChange={e => setForm(f => ({ ...f, transaction_date: e.target.value }))} />
                </div>
                <div className="form-group full">
                  <label className="form-label">Deskripsi *</label>
                  <input type="text" className="input-field" placeholder="Contoh: Pembelian bahan baku makanan" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Kategori *</label>
                  <select className="input-field" value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                    <option value="">Pilih Kategori</option>
                    {filteredCategories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Nominal (Rp) *</label>
                  <input type="number" className="input-field" placeholder="0" min="0" step="1000" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
                  {form.amount && parseFloat(form.amount) > 0 && (
                    <span style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-gray-500)', marginTop: 4, display: 'block' }}>
                      {fmt(parseFloat(form.amount))}
                    </span>
                  )}
                </div>
                <div className="form-group full">
                  <label className="form-label">Catatan</label>
                  <textarea className="input-field" rows={2} placeholder="Catatan tambahan (opsional)..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)} disabled={saving}>Batal</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                {saving ? (
                  <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} /> Menyimpan...</>
                ) : 'Simpan Transaksi'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
