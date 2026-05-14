'use client';

import { useState, useEffect, useCallback } from 'react';
import { ApiClient } from '@/lib/api';

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const MONTHS_FULL = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

const DUMMY = [
  { id:1, employee_name:'Budi Santoso', employee_id:1, month:3, year:2024, basic_salary:5_000_000, allowances:1_500_000, deductions:750_000, net_salary:5_750_000, status:'paid', bank:'BCA', no_rekening:'1234567890', jabatan:'Staff Dapur', department:'Produksi' },
  { id:2, employee_name:'Dewi Lestari', employee_id:2, month:3, year:2024, basic_salary:4_500_000, allowances:1_200_000, deductions:650_000, net_salary:5_050_000, status:'published', bank:'BNI', no_rekening:'0987654321', jabatan:'Koordinator', department:'Distribusi' },
  { id:3, employee_name:'Andi Wijaya', employee_id:3, month:3, year:2024, basic_salary:6_000_000, allowances:2_000_000, deductions:950_000, net_salary:7_050_000, status:'draft', bank:'Mandiri', no_rekening:'1122334455', jabatan:'Kasir', department:'Keuangan' },
  { id:4, employee_name:'Siti Rahayu', employee_id:4, month:3, year:2024, basic_salary:4_000_000, allowances:1_000_000, deductions:550_000, net_salary:4_450_000, status:'paid', bank:'BRI', no_rekening:'5566778899', jabatan:'Staff Gizi', department:'Produksi' },
  { id:5, employee_name:'Hendra Gunawan', employee_id:5, month:3, year:2024, basic_salary:3_500_000, allowances:800_000, deductions:450_000, net_salary:3_850_000, status:'draft', bank:'BCA', no_rekening:'9988776655', jabatan:'Driver', department:'Distribusi' },
];

type Payroll = typeof DUMMY[number];
const DEFAULT_FORM = { employee_id:'', employee_name:'', month: new Date().getMonth()+1, year: new Date().getFullYear(), basic_salary:'', allowances:'', deductions:'' };

const statusClass: Record<string,string> = { draft:'status-badge status-pending', published:'status-badge status-processing', paid:'status-badge status-completed' };
const statusLabel: Record<string,string> = { draft:'Draft', published:'Diterbitkan', paid:'Sudah Dibayar' };

export default function PayrollPage() {
  const [payrolls, setPayrolls] = useState<Payroll[]>(DUMMY);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showSlip, setShowSlip] = useState<Payroll|null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:'success'|'error'}|null>(null);

  useEffect(() => {
    ApiClient.getPayroll().then(res => {
      if (res.success && Array.isArray(res.data) && res.data.length > 0) setPayrolls(res.data as Payroll[]);
    });
  }, []);

  const showToast = useCallback((msg: string, type: 'success'|'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const filtered = payrolls.filter(p => {
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    const matchSearch = !search || p.employee_name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const stats = {
    total: payrolls.length,
    paid: payrolls.filter(p => p.status === 'paid').length,
    published: payrolls.filter(p => p.status === 'published').length,
    totalNett: payrolls.reduce((s,p) => s + p.net_salary, 0),
  };

  const handlePublish = async (id: number) => {
    await ApiClient.publishPayroll(id);
    setPayrolls(prev => prev.map(p => p.id === id ? {...p, status:'published'} : p));
    showToast('Slip gaji diterbitkan');
  };

  const handleMarkPaid = async (id: number) => {
    await ApiClient.markPayrollPaid(id);
    setPayrolls(prev => prev.map(p => p.id === id ? {...p, status:'paid'} : p));
    showToast('Status diubah menjadi Sudah Dibayar ✓');
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus data penggajian ini?')) return;
    await ApiClient.deletePayroll(id);
    setPayrolls(prev => prev.filter(p => p.id !== id));
    showToast('Data dihapus');
  };

  const netSalary = form.basic_salary && form.allowances && form.deductions
    ? parseFloat(form.basic_salary) + parseFloat(form.allowances) - parseFloat(form.deductions)
    : null;

  const handleSave = async () => {
    if (!form.employee_name || !form.basic_salary) {
      showToast('Lengkapi nama karyawan dan gaji pokok', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        employee_id: form.employee_id || null,
        month: form.month, year: form.year,
        basic_salary: parseFloat(form.basic_salary),
        allowances: parseFloat(form.allowances || '0'),
        deductions: parseFloat(form.deductions || '0'),
      };
      const res = await ApiClient.createPayroll(payload);
      const newItem: Payroll = (res.data as Payroll) || {
        id: Date.now(), employee_name: form.employee_name,
        employee_id: parseInt(form.employee_id) || Date.now(),
        month: form.month, year: form.year,
        basic_salary: parseFloat(form.basic_salary),
        allowances: parseFloat(form.allowances||'0'),
        deductions: parseFloat(form.deductions||'0'),
        net_salary: netSalary || 0,
        status:'draft', bank:'', no_rekening:'', jabatan:'', department:'',
      };
      setPayrolls(prev => [newItem, ...prev]);
      setShowAddModal(false);
      setForm(DEFAULT_FORM);
      showToast('Data penggajian berhasil ditambahkan ✓');
    } finally {
      setSaving(false);
    }
  };

  const printSlip = (p: Payroll) => {
    const html = `<html><head><title>Slip Gaji - ${p.employee_name}</title>
    <style>body{font-family:sans-serif;max-width:480px;margin:0 auto;padding:20px}
    .header{background:#1D4ED8;color:white;padding:20px;border-radius:8px 8px 0 0}
    .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #eee}
    .total{font-weight:700;font-size:18px;color:#1D4ED8;border-top:2px solid #e2e8f0;padding-top:12px}
    </style></head><body>
    <div class="header"><strong>Slip Gaji Digital — MBG Finance</strong><br>
    Periode: ${MONTHS_FULL[p.month-1]} ${p.year}</div>
    <div style="padding:20px;border:1px solid #e2e8f0;border-top:none">
    <div class="row"><span>Nama Karyawan</span><strong>${p.employee_name}</strong></div>
    <div class="row"><span>Jabatan</span><span>${p.jabatan||'-'}</span></div>
    <div class="row"><span>Departemen</span><span>${p.department||'-'}</span></div>
    <div class="row"><span>No Rekening</span><span>${p.bank||''} ${p.no_rekening||'-'}</span></div>
    <br>
    <div class="row"><span>Gaji Pokok</span><span>${fmt(p.basic_salary)}</span></div>
    <div class="row"><span>Tunjangan</span><span style="color:green">+${fmt(p.allowances)}</span></div>
    <div class="row"><span>Potongan</span><span style="color:red">-${fmt(p.deductions)}</span></div>
    <div class="row total"><span>TOTAL GAJI BERSIH</span><span>${fmt(p.net_salary)}</span></div>
    </div></body></html>`;
    const w = window.open('', '_blank');
    if (w) { w.document.write(html); w.document.close(); w.print(); }
  };

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)' }}>
      {toast && (
        <div style={{ position:'fixed', top:24, right:24, zIndex:9999,
          background: toast.type==='success' ? 'var(--color-success)' : 'var(--color-error)',
          color:'white', padding:'12px 20px', borderRadius:'var(--radius-lg)',
          boxShadow:'var(--shadow-xl)', fontSize:'var(--fs-sm)', fontWeight:600,
          animation:'fade-in-up 0.3s var(--ease-spring)', display:'flex', alignItems:'center', gap:8 }}>
          {toast.type==='success'
            ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2"><path d="M2 8l4 4 8-8" strokeLinecap="round"/></svg>
            : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="2"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round"/></svg>}
          {toast.msg}
        </div>
      )}

      <div className="content-header">
        <div>
          <h1 className="page-title">Manajemen Penggajian</h1>
          <p className="page-subtitle">Kelola slip gaji dan pembayaran karyawan MBG</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => alert('Generate bulk payroll untuk semua karyawan')}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="1" width="5" height="5" rx="1"/><rect x="8" y="1" width="5" height="5" rx="1"/><rect x="1" y="8" width="5" height="5" rx="1"/><rect x="8" y="8" width="5" height="5" rx="1"/></svg>
            Generate Bulk
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => { setShowAddModal(true); setForm(DEFAULT_FORM); }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 2v10M2 7h10" strokeLinecap="round"/></svg>
            Tambah Data Gaji
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="page-stats">
        {[
          { color:'blue', label:'Total Data', value:stats.total },
          { color:'green', label:'Sudah Dibayar', value:stats.paid },
          { color:'orange', label:'Diterbitkan', value:stats.published },
          { color:'red', label:'Total Penggajian', value:`Rp ${(stats.totalNett/1_000_000).toFixed(1)}jt` },
        ].map((s,i) => (
          <div key={i} className="page-stat-card">
            <div className={`stat-icon ${s.color}`}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M2 7h16M6 11h3M6 14h5" strokeLinecap="round"/></svg>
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
          {[{v:'all',l:'Semua'},{v:'draft',l:'Draft'},{v:'published',l:'Diterbitkan'},{v:'paid',l:'Dibayar'}].map(f => (
            <button key={f.v} className={`filter-btn ${statusFilter===f.v?'active':''}`} onClick={() => setStatusFilter(f.v)}>{f.l}</button>
          ))}
        </div>
        <div className="filter-search">
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4 4" strokeLinecap="round"/></svg>
          <input type="text" placeholder="Cari karyawan..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="page-table-card">
        <div className="page-table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>No</th><th>Karyawan</th><th>Periode</th><th>Gaji Pokok</th><th>Tunjangan</th><th>Potongan</th><th>Gaji Bersih</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={9} style={{textAlign:'center',padding:'var(--sp-12)',color:'var(--color-gray-400)'}}>Tidak ada data penggajian</td></tr>
              ) : filtered.map((p, idx) => (
                <tr key={p.id}>
                  <td style={{color:'var(--color-gray-400)',fontSize:'var(--fs-xs)'}}>{idx+1}</td>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:'var(--sp-3)'}}>
                      <div style={{width:32,height:32,borderRadius:'50%',background:'var(--gradient-primary)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:'var(--fs-sm)',fontWeight:700,flexShrink:0}}>
                        {p.employee_name.charAt(0)}
                      </div>
                      <div>
                        <div className="cell-bold">{p.employee_name}</div>
                        <div style={{fontSize:'var(--fs-xs)',color:'var(--color-gray-400)'}}>{p.jabatan}</div>
                      </div>
                    </div>
                  </td>
                  <td>{MONTHS[p.month-1]} {p.year}</td>
                  <td>{fmt(p.basic_salary)}</td>
                  <td className="amount-positive">+{fmt(p.allowances)}</td>
                  <td className="amount-negative">-{fmt(p.deductions)}</td>
                  <td className="cell-bold" style={{color:'var(--color-primary)',fontSize:'var(--fs-sm)'}}>{fmt(p.net_salary)}</td>
                  <td><span className={statusClass[p.status]}>{statusLabel[p.status]}</span></td>
                  <td>
                    <div className="table-actions">
                      <button className="table-action-btn" title="Lihat Slip" onClick={() => setShowSlip(p)}>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="2"/><path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z"/></svg>
                      </button>
                      {p.status==='draft' && (
                        <button className="table-action-btn success" title="Publish" onClick={() => handlePublish(p.id)}>
                          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 2v8M4 6l4-4 4 4" strokeLinecap="round"/><path d="M2 14h12" strokeLinecap="round"/></svg>
                        </button>
                      )}
                      {p.status==='published' && (
                        <button className="table-action-btn success" title="Tandai Sudah Dibayar" onClick={() => handleMarkPaid(p.id)}>
                          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 8l4 4 8-8" strokeLinecap="round"/></svg>
                        </button>
                      )}
                      <button className="table-action-btn danger" title="Hapus" onClick={() => handleDelete(p.id)}>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 4h10M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1" strokeLinecap="round"/><path d="M4 4l1 9a1 1 0 001 1h4a1 1 0 001-1l1-9"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-pagination">
          <div className="pagination-info">Menampilkan {filtered.length} dari {payrolls.length} data penggajian</div>
        </div>
      </div>

      {/* Modal Tambah Data Gaji */}
      {showAddModal && (
        <div className="modal-overlay show" onClick={e => e.target===e.currentTarget && setShowAddModal(false)}>
          <div className="modal" style={{maxWidth:520}}>
            <div className="modal-header">
              <h2 className="modal-title">Tambah Data Penggajian</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Nama Karyawan *</label>
                  <input type="text" className="input-field" placeholder="Nama karyawan" value={form.employee_name} onChange={e => setForm(f => ({...f, employee_name: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Bulan *</label>
                  <select className="input-field" value={form.month} onChange={e => setForm(f => ({...f, month: parseInt(e.target.value)}))}>
                    {MONTHS_FULL.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tahun *</label>
                  <select className="input-field" value={form.year} onChange={e => setForm(f => ({...f, year: parseInt(e.target.value)}))}>
                    {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Gaji Pokok (Rp) *</label>
                  <input type="number" className="input-field" placeholder="5000000" min="0" step="100000" value={form.basic_salary} onChange={e => setForm(f => ({...f, basic_salary: e.target.value}))} />
                  {form.basic_salary && <small style={{color:'var(--color-gray-500)',display:'block',marginTop:4}}>{fmt(parseFloat(form.basic_salary)||0)}</small>}
                </div>
                <div className="form-group">
                  <label className="form-label">Total Tunjangan (Rp)</label>
                  <input type="number" className="input-field" placeholder="1500000" min="0" step="100000" value={form.allowances} onChange={e => setForm(f => ({...f, allowances: e.target.value}))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Total Potongan (Rp)</label>
                  <input type="number" className="input-field" placeholder="750000" min="0" step="100000" value={form.deductions} onChange={e => setForm(f => ({...f, deductions: e.target.value}))} />
                </div>
                {netSalary !== null && (
                  <div className="form-group full">
                    <div style={{background:'var(--blue-50)',border:'1.5px solid var(--blue-200)',borderRadius:'var(--radius-lg)',padding:'var(--sp-4)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <span style={{fontWeight:600,color:'var(--color-gray-700)'}}>Estimasi Gaji Bersih:</span>
                      <span style={{fontWeight:800,fontSize:'var(--fs-lg)',color:'var(--color-primary)'}}>{fmt(netSalary)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)} disabled={saving}>Batal</button>
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan Data Gaji'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slip Gaji Modal */}
      {showSlip && (
        <div className="modal-overlay show" onClick={e => e.target===e.currentTarget && setShowSlip(null)}>
          <div className="modal" style={{maxWidth:480}}>
            <div className="modal-header">
              <h2 className="modal-title">Slip Gaji Digital</h2>
              <button className="modal-close" onClick={() => setShowSlip(null)}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="16" height="16"><path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round"/></svg>
              </button>
            </div>
            <div className="modal-body" style={{padding:0}}>
              <div style={{background:'var(--gradient-primary)',padding:'var(--sp-6)',color:'white'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                  <div>
                    <div style={{fontSize:'var(--fs-lg)',fontWeight:800}}>MBG Finance</div>
                    <div style={{fontSize:'var(--fs-xs)',opacity:0.7}}>Slip Gaji Digital</div>
                  </div>
                  <div style={{textAlign:'right'}}>
                    <div style={{fontSize:'var(--fs-base)',fontWeight:700}}>{showSlip.employee_name}</div>
                    <div style={{fontSize:'var(--fs-xs)',opacity:0.7}}>{showSlip.jabatan||'Karyawan'}</div>
                  </div>
                </div>
                <div style={{marginTop:'var(--sp-3)',background:'rgba(255,255,255,0.15)',borderRadius:'var(--radius-md)',padding:'var(--sp-2) var(--sp-4)',display:'inline-block',fontSize:'var(--fs-xs)',fontWeight:600}}>
                  Periode: {MONTHS_FULL[showSlip.month-1]} {showSlip.year}
                </div>
              </div>
              <div style={{padding:'var(--sp-5)'}}>
                {[
                  {label:'Gaji Pokok', value:fmt(showSlip.basic_salary), positive:true},
                  {label:'Tunjangan Makan', value:fmt(Math.round(showSlip.allowances*0.33)), positive:true},
                  {label:'Tunjangan Transport', value:fmt(Math.round(showSlip.allowances*0.33)), positive:true},
                  {label:'Tunjangan Lainnya', value:fmt(Math.round(showSlip.allowances*0.34)), positive:true},
                  {label:'BPJS Kesehatan (1%)', value:`-${fmt(Math.round(showSlip.deductions*0.4))}`, positive:false},
                  {label:'PPh 21', value:`-${fmt(Math.round(showSlip.deductions*0.6))}`, positive:false},
                ].map((row,i) => (
                  <div key={i} className="slip-row">
                    <span className="slip-row-label" style={{color:row.positive?undefined:'var(--color-error)'}}>{row.label}</span>
                    <span className="slip-row-value" style={{color:row.positive?undefined:'var(--color-error)'}}>{row.value}</span>
                  </div>
                ))}
                <div className="slip-row total">
                  <span className="slip-row-label" style={{fontWeight:700,fontSize:'var(--fs-base)'}}>TOTAL GAJI BERSIH</span>
                  <span className="slip-row-value" style={{color:'var(--color-primary)',fontSize:'var(--fs-lg)',fontWeight:800}}>{fmt(showSlip.net_salary)}</span>
                </div>
                {showSlip.no_rekening && (
                  <div style={{marginTop:'var(--sp-4)',background:'var(--color-gray-50)',borderRadius:'var(--radius-md)',padding:'var(--sp-3)',fontSize:'var(--fs-xs)',color:'var(--color-gray-600)'}}>
                    💳 Transfer ke: <strong>{showSlip.bank}</strong> {showSlip.no_rekening}
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowSlip(null)}>Tutup</button>
              <button className="btn btn-secondary btn-sm" onClick={() => printSlip(showSlip)}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="4" width="10" height="7" rx="1"/><path d="M4 4V2a1 1 0 011-1h4a1 1 0 011 1v2"/><path d="M4 9h6M4 11h4" strokeLinecap="round"/></svg>
                Cetak PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
