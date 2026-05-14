'use client';

import { useState, useEffect } from 'react';
import { ApiClient } from '@/lib/api';

const DUMMY_MEMBERS = [
  { id: 1, name: 'Budi Santoso', email: 'budi@mbg.id', phone: '081234567890', role: 'anggota', jabatan: 'Staff Dapur', department: 'Produksi', status: 'aktif', no_rekening: '1234567890', bank_name: 'BCA' },
  { id: 2, name: 'Dewi Lestari', email: 'dewi@mbg.id', phone: '081234567891', role: 'anggota', jabatan: 'Koordinator', department: 'Distribusi', status: 'aktif', no_rekening: '0987654321', bank_name: 'BNI' },
  { id: 3, name: 'Andi Wijaya', email: 'andi@mbg.id', phone: '081234567892', role: 'kasir', jabatan: 'Kasir', department: 'Keuangan', status: 'aktif', no_rekening: '1122334455', bank_name: 'Mandiri' },
  { id: 4, name: 'Siti Rahayu', email: 'siti@mbg.id', phone: '081234567893', role: 'anggota', jabatan: 'Staff Gizi', department: 'Produksi', status: 'aktif', no_rekening: '5566778899', bank_name: 'BRI' },
  { id: 5, name: 'Hendra Gunawan', email: 'hendra@mbg.id', phone: '081234567894', role: 'anggota', jabatan: 'Driver', department: 'Distribusi', status: 'nonaktif', no_rekening: '9988776655', bank_name: 'BCA' },
];

type Member = typeof DUMMY_MEMBERS[number];

const roleLabel: Record<string, string> = { admin: 'Administrator', kasir: 'Kasir', anggota: 'Anggota' };
const roleClass: Record<string, string> = { admin: 'status-badge status-processing', kasir: 'status-badge status-completed', anggota: 'status-badge status-pending' };

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>(DUMMY_MEMBERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState<Member | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', jabatan: '', department: '', role: 'anggota', no_rekening: '', bank_name: '', password: '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:'success'|'error'}|null>(null);

  const showToast = (msg:string, type:'success'|'error'='success') => {
    setToast({msg,type});
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    ApiClient.getMembers().then(res => {
      if (res.success && Array.isArray(res.data) && res.data.length > 0) setMembers(res.data as Member[]);
    });
  }, []);

  const filtered = members.filter(m => {
    const matchSearch = !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || m.role === roleFilter;
    return matchSearch && matchRole;
  });

  const openAdd = () => { setEditMember(null); setForm({ name: '', email: '', phone: '', jabatan: '', department: '', role: 'anggota', no_rekening: '', bank_name: '', password: '' }); setShowModal(true); };
  const openEdit = (m: Member) => { setEditMember(m); setForm({ name: m.name, email: m.email, phone: m.phone, jabatan: m.jabatan, department: m.department, role: m.role, no_rekening: m.no_rekening, bank_name: m.bank_name, password: '' }); setShowModal(true); };

  const handleSave = async () => {
    if (!form.name || !form.email) { showToast('Nama dan email wajib diisi', 'error'); return; }
    setSaving(true);
    if (editMember) {
      const res = await ApiClient.updateMember(editMember.id, form);
      setMembers(prev => prev.map(m => m.id === editMember.id ? { ...m, ...form } : m));
      showToast(res.success ? 'Anggota berhasil diperbarui!' : 'Data diperbarui (lokal)');
    } else {
      const res = await ApiClient.createMember(form);
      const newMember = (res.data as Member) || { ...form, id: Date.now(), status: 'aktif' };
      setMembers(prev => [...prev, newMember as Member]);
      showToast(res.success ? 'Anggota berhasil ditambahkan!' : 'Anggota ditambahkan (lokal)');
    }
    setSaving(false);
    setShowModal(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus anggota ini?')) return;
    await ApiClient.deleteMember(id);
    setMembers(prev => prev.filter(m => m.id !== id));
    showToast('Anggota berhasil dihapus');
  };

  const stats = {
    total: members.length,
    aktif: members.filter(m => m.status === 'aktif').length,
    anggota: members.filter(m => m.role === 'anggota').length,
    kasir: members.filter(m => m.role === 'kasir').length,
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
      <div className="content-header">
        <div>
          <h1 className="page-title">Manajemen Anggota</h1>
          <p className="page-subtitle">Kelola data anggota dan karyawan MBG</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => alert('Export data')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 2v8M3 7l4 4 4-4" strokeLinecap="round" /><path d="M2 11v1a1 1 0 001 1h8a1 1 0 001-1v-1" /></svg>
            Export
          </button>
          <button className="btn btn-primary btn-sm" onClick={openAdd}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 2v10M2 7h10" strokeLinecap="round" /></svg>
            Tambah Anggota
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="page-stats">
        {[
          { color: 'blue', label: 'Total Anggota', value: stats.total },
          { color: 'green', label: 'Anggota Aktif', value: stats.aktif },
          { color: 'orange', label: 'Role: Anggota', value: stats.anggota },
          { color: 'red', label: 'Role: Kasir', value: stats.kasir },
        ].map((s, i) => (
          <div key={i} className="page-stat-card">
            <div className={`stat-icon ${s.color}`}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="6" r="3" /><path d="M2 17c0-3 3-5 6-5s6 2 6 5" /><path d="M15 3v6M12.5 6h5" /></svg>
            </div>
            <div className="stat-content">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="filter-group">
          {[{ v: 'all', l: 'Semua' }, { v: 'anggota', l: 'Anggota' }, { v: 'kasir', l: 'Kasir' }, { v: 'admin', l: 'Admin' }].map(f => (
            <button key={f.v} className={`filter-btn ${roleFilter === f.v ? 'active' : ''}`} onClick={() => setRoleFilter(f.v)}>{f.l}</button>
          ))}
        </div>
        <div className="filter-search">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6.5" cy="6.5" r="4.5" /><path d="M10 10l4 4" strokeLinecap="round" /></svg>
          <input type="text" placeholder="Cari anggota..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="page-table-card">
        <div className="page-table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>No</th><th>Nama</th><th>Email</th><th>No. HP</th><th>Jabatan</th><th>Departemen</th><th>Role</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 'var(--sp-8)', color: 'var(--color-gray-400)' }}>Tidak ada data anggota</td></tr>
              ) : filtered.map((m, idx) => (
                <tr key={m.id}>
                  <td>{idx + 1}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-3)' }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 'var(--fs-sm)', fontWeight: 700, flexShrink: 0 }}>
                        {m.name.charAt(0)}
                      </div>
                      <span className="cell-bold">{m.name}</span>
                    </div>
                  </td>
                  <td>{m.email}</td>
                  <td>{m.phone}</td>
                  <td>{m.jabatan}</td>
                  <td>{m.department}</td>
                  <td><span className={roleClass[m.role] || 'status-badge status-pending'}>{roleLabel[m.role] || m.role}</span></td>
                  <td><span className={m.status === 'aktif' ? 'status-badge status-completed' : 'status-badge status-rejected'}>{m.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</span></td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" title="Detail"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="2" /><path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z" /></svg></button>
                      <button className="table-action-btn" title="Edit" onClick={() => openEdit(m)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 2l3 3-8 8H3v-3l8-8z" /></svg></button>
                      <button className="table-action-btn danger" title="Hapus" onClick={() => handleDelete(m.id)}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 4h10M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M6 7v5M10 7v5" /><path d="M4 4l1 9a1 1 0 001 1h4a1 1 0 001-1l1-9" /></svg></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-pagination">
          <div className="pagination-info">Menampilkan {filtered.length} dari {members.length} anggota</div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay show" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h2 className="modal-title">{editMember ? 'Edit Anggota' : 'Tambah Anggota Baru'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group full"><label className="form-label">Nama Lengkap</label><input type="text" className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Masukkan nama lengkap" /></div>
                <div className="form-group"><label className="form-label">Email</label><input type="email" className="input-field" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@mbg.id" /></div>
                <div className="form-group"><label className="form-label">No. HP</label><input type="text" className="input-field" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="08xxxxxxxxxx" /></div>
                <div className="form-group"><label className="form-label">Jabatan</label><input type="text" className="input-field" value={form.jabatan} onChange={e => setForm(f => ({ ...f, jabatan: e.target.value }))} placeholder="Staff Dapur" /></div>
                <div className="form-group"><label className="form-label">Departemen</label><input type="text" className="input-field" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="Produksi" /></div>
                <div className="form-group"><label className="form-label">Role</label><select className="input-field" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}><option value="anggota">Anggota</option><option value="kasir">Kasir</option><option value="admin">Admin</option></select></div>
                <div className="form-group"><label className="form-label">No. Rekening</label><input type="text" className="input-field" value={form.no_rekening} onChange={e => setForm(f => ({ ...f, no_rekening: e.target.value }))} placeholder="1234567890" /></div>
                <div className="form-group"><label className="form-label">Bank</label><select className="input-field" value={form.bank_name} onChange={e => setForm(f => ({ ...f, bank_name: e.target.value }))}><option>BCA</option><option>BNI</option><option>BRI</option><option>Mandiri</option></select></div>
                {!editMember && <div className="form-group full"><label className="form-label">Password</label><input type="password" className="input-field" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 8 karakter" /></div>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowModal(false)}>Batal</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave}>{editMember ? 'Simpan Perubahan' : 'Tambah Anggota'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
