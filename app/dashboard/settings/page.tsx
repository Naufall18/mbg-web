'use client';

import { useState } from 'react';
import { ApiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'system'>('profile');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    name: user?.name || 'Admin MBG',
    email: user?.email || 'admin@mbg.id',
    phone: '',
    jabatan: '',
    department: '',
  });

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });

  const handleSaveProfile = async () => {
    setSaving(true); setSuccess(''); setError('');
    const res = await ApiClient.updateProfile(profile);
    setSaving(false);
    if (res.success) setSuccess('Profil berhasil diperbarui!');
    else setError(res.error || 'Gagal menyimpan profil');
  };

  const handleChangePassword = async () => {
    if (passwords.new_password !== passwords.new_password_confirmation) {
      setError('Konfirmasi password tidak cocok'); return;
    }
    setSaving(true); setSuccess(''); setError('');
    const res = await ApiClient.changePassword(passwords);
    setSaving(false);
    if (res.success) { setSuccess('Password berhasil diubah!'); setPasswords({ current_password: '', new_password: '', new_password_confirmation: '' }); }
    else setError(res.error || 'Gagal mengubah password');
  };

  const initials = (profile.name || 'A').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)', maxWidth: 800 }}>
      <div className="content-header">
        <div>
          <h1 className="page-title">Pengaturan</h1>
          <p className="page-subtitle">Kelola informasi akun dan preferensi sistem</p>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="filter-group" style={{ marginBottom: 'var(--sp-6)' }}>
        {[{ v: 'profile', l: '👤 Profil Saya' }, { v: 'password', l: '🔒 Ubah Password' }, { v: 'system', l: '⚙️ Sistem' }].map(t => (
          <button key={t.v} className={`filter-btn ${activeTab === t.v ? 'active' : ''}`} onClick={() => { setActiveTab(t.v as typeof activeTab); setSuccess(''); setError(''); }}>{t.l}</button>
        ))}
      </div>

      {/* Alert */}
      {success && <div style={{ padding: 'var(--sp-4)', marginBottom: 'var(--sp-4)', borderRadius: 'var(--radius-lg)', background: 'var(--color-success-light)', color: '#065F46', fontSize: 'var(--fs-sm)' }}>✅ {success}</div>}
      {error && <div style={{ padding: 'var(--sp-4)', marginBottom: 'var(--sp-4)', borderRadius: 'var(--radius-lg)', background: 'var(--color-error-light)', color: '#991B1B', fontSize: 'var(--fs-sm)' }}>❌ {error}</div>}

      {/* ── Profile Tab ── */}
      {activeTab === 'profile' && (
        <div className="card">
          {/* Avatar section */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-6)', marginBottom: 'var(--sp-8)', paddingBottom: 'var(--sp-6)', borderBottom: '1px solid var(--color-gray-200)' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, fontWeight: 800, color: 'white', flexShrink: 0 }}>
              {initials}
            </div>
            <div>
              <div style={{ fontSize: 'var(--fs-xl)', fontWeight: 700, color: 'var(--color-gray-800)' }}>{profile.name}</div>
              <div style={{ color: 'var(--color-gray-500)', fontSize: 'var(--fs-sm)' }}>{profile.email}</div>
              <div style={{ marginTop: 'var(--sp-2)' }}><span className="status-badge status-completed">Aktif</span></div>
            </div>
            <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }} onClick={() => alert('Upload foto profil')}>
              📷 Ubah Foto
            </button>
          </div>

          {/* Form */}
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Nama Lengkap</label>
              <input type="text" className="input-field" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="input-field" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">No. HP</label>
              <input type="text" className="input-field" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="08xxxxxxxxxx" />
            </div>
            <div className="form-group">
              <label className="form-label">Jabatan</label>
              <input type="text" className="input-field" value={profile.jabatan} onChange={e => setProfile(p => ({ ...p, jabatan: e.target.value }))} placeholder="Administrator" />
            </div>
            <div className="form-group">
              <label className="form-label">Departemen</label>
              <input type="text" className="input-field" value={profile.department} onChange={e => setProfile(p => ({ ...p, department: e.target.value }))} placeholder="Keuangan" />
            </div>
          </div>
          <div style={{ marginTop: 'var(--sp-6)', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleSaveProfile} disabled={saving}>
              {saving ? '⏳ Menyimpan...' : '💾 Simpan Profil'}
            </button>
          </div>
        </div>
      )}

      {/* ── Password Tab ── */}
      {activeTab === 'password' && (
        <div className="card">
          <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, marginBottom: 'var(--sp-6)', color: 'var(--color-gray-800)' }}>Ubah Password</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-5)', maxWidth: 400 }}>
            <div className="form-group">
              <label className="form-label">Password Saat Ini</label>
              <input type="password" className="input-field" value={passwords.current_password} onChange={e => setPasswords(p => ({ ...p, current_password: e.target.value }))} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label className="form-label">Password Baru</label>
              <input type="password" className="input-field" value={passwords.new_password} onChange={e => setPasswords(p => ({ ...p, new_password: e.target.value }))} placeholder="Min 8 karakter" />
            </div>
            <div className="form-group">
              <label className="form-label">Konfirmasi Password Baru</label>
              <input type="password" className="input-field" value={passwords.new_password_confirmation} onChange={e => setPasswords(p => ({ ...p, new_password_confirmation: e.target.value }))} placeholder="Ulangi password baru" />
            </div>
            <button className="btn btn-primary" onClick={handleChangePassword} disabled={saving} style={{ width: 'fit-content' }}>
              {saving ? '⏳ Mengubah...' : '🔒 Ubah Password'}
            </button>
          </div>
        </div>
      )}

      {/* ── System Tab ── */}
      {activeTab === 'system' && (
        <div className="card">
          <h2 style={{ fontSize: 'var(--fs-lg)', fontWeight: 700, marginBottom: 'var(--sp-6)', color: 'var(--color-gray-800)' }}>Informasi Sistem</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-4)' }}>
            {[
              { label: 'Versi Aplikasi', value: 'MBG Finance v1.0.0' },
              { label: 'Backend API', value: 'Laravel 11 + Sanctum' },
              { label: 'Frontend', value: 'Next.js 16 (App Router)' },
              { label: 'Database', value: 'MySQL 8.x' },
              { label: 'Server', value: 'Laragon (Development)' },
              { label: 'API Endpoint', value: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--sp-3) 0', borderBottom: '1px solid var(--color-gray-100)' }}>
                <span style={{ color: 'var(--color-gray-500)', fontSize: 'var(--fs-sm)' }}>{item.label}</span>
                <span style={{ color: 'var(--color-gray-800)', fontWeight: 600, fontSize: 'var(--fs-sm)' }}>{item.value}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 'var(--sp-6)', padding: 'var(--sp-4)', background: 'var(--blue-50)', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ fontSize: 'var(--fs-xs)', color: 'var(--color-primary)', margin: 0 }}>
              💡 <strong>MBG Finance</strong> — Sistem Kasir Digital untuk Program Makan Bergizi Gratis. Dikembangkan untuk memudahkan pengelolaan keuangan program MBG secara transparan dan akuntabel.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
