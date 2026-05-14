'use client';

import { useState, useEffect } from 'react';
import { ApiClient } from '@/lib/api';

const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const MONTHS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

const CATEGORY_COLORS = ['#1D4ED8','#3B82F6','#10B981','#F59E0B','#EF4444','#8B5CF6'];

const DUMMY_SUMMARY = {
  total_pemasukan: 125_500_000,
  total_pengeluaran: 85_250_000,
  saldo: 40_250_000,
  total_transaksi: 156,
  total_penggajian: 26_250_000,
  pending_transactions: 8,
};

const DUMMY_TRX = [
  { category:'Dana MBG Pusat', type:'pemasukan', total:75_000_000, count:3 },
  { category:'Dana Operasional', type:'pemasukan', total:50_500_000, count:8 },
  { category:'Gaji Karyawan', type:'pengeluaran', total:26_250_000, count:5 },
  { category:'Bahan Baku', type:'pengeluaran', total:32_000_000, count:12 },
  { category:'Operasional', type:'pengeluaran', total:15_000_000, count:7 },
  { category:'Distribusi', type:'pengeluaran', total:12_000_000, count:4 },
];

export default function ReportsPage() {
  const [period, setPeriod] = useState('monthly');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [summary, setSummary] = useState(DUMMY_SUMMARY);
  const [trxData, setTrxData] = useState(DUMMY_TRX);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, any> = { year };
    if (period === 'monthly') params.month = month;
    ApiClient.getReportSummary(params).then(res => {
      if (res.success && res.data) {
        setSummary({ ...DUMMY_SUMMARY, ...res.data });
      }
    }).finally(() => setLoading(false));
  }, [period, month, year]);

  const pengeluaranItems = trxData.filter(t => t.type === 'pengeluaran');
  const pemasukanItems = trxData.filter(t => t.type === 'pemasukan');
  const totalPengeluaran = pengeluaranItems.reduce((s, t) => s + t.total, 0);

  const profitMargin = summary.total_pemasukan > 0
    ? ((summary.saldo / summary.total_pemasukan) * 100).toFixed(1)
    : '0';

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)' }}>
      {/* Header */}
      <div className="content-header">
        <div>
          <h1 className="page-title">Laporan Keuangan</h1>
          <p className="page-subtitle">Ringkasan dan analisis keuangan MBG</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => {
            const params: Record<string, string> = { start_date: `${year}-${String(month).padStart(2,'0')}-01`, end_date: `${year}-${String(month).padStart(2,'0')}-31` };
            const url = ApiClient.getReportExportUrl('pdf', params);
            const token = ApiClient.getAuthToken();
            if (token) {
              window.open(`${url}&token=${token}`, '_blank');
            } else {
              window.open(url, '_blank');
            }
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 2h7l3 3v7a1 1 0 01-1 1H2a1 1 0 01-1-1V3a1 1 0 011-1z"/><path d="M9 2v4h3M4 8h6M4 10h4" strokeLinecap="round"/></svg>
            Export PDF
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => {
            const params: Record<string, string> = { start_date: `${year}-${String(month).padStart(2,'0')}-01`, end_date: `${year}-${String(month).padStart(2,'0')}-31` };
            const url = ApiClient.getReportExportUrl('excel', params);
            const token = ApiClient.getAuthToken();
            if (token) {
              window.open(`${url}&token=${token}`, '_blank');
            } else {
              window.open(url, '_blank');
            }
          }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 2v8M3 7l4 4 4-4" strokeLinecap="round"/><path d="M2 11v1a1 1 0 001 1h8a1 1 0 001-1v-1"/></svg>
            Export Excel
          </button>
        </div>
      </div>

      {/* Period Filter */}
      <div className="card" style={{ marginBottom: 'var(--sp-6)', display: 'flex', alignItems: 'center', gap: 'var(--sp-4)', flexWrap: 'wrap' }}>
        <div className="filter-group">
          {[{v:'monthly',l:'Bulanan'},{v:'yearly',l:'Tahunan'}].map(f => (
            <button key={f.v} className={`filter-btn ${period===f.v?'active':''}`} onClick={() => setPeriod(f.v)}>{f.l}</button>
          ))}
        </div>
        {period === 'monthly' && (
          <select className="input-field" style={{width:'auto',padding:'var(--sp-2) var(--sp-4)'}} value={month} onChange={e => setMonth(Number(e.target.value))}>
            {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
          </select>
        )}
        <select className="input-field" style={{width:'auto',padding:'var(--sp-2) var(--sp-4)'}} value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        {loading && <span style={{fontSize:'var(--fs-xs)',color:'var(--color-gray-400)'}}>Memuat...</span>}
      </div>

      {/* Summary Cards */}
      <div className="page-stats" style={{ marginBottom: 'var(--sp-8)' }}>
        {[
          { color:'green', label:'Total Pemasukan', value: fmt(summary.total_pemasukan), change:'↑ Pemasukan', up:true },
          { color:'red', label:'Total Pengeluaran', value: fmt(summary.total_pengeluaran), change:'↓ Pengeluaran', up:false },
          { color:'blue', label:'Saldo Akhir', value: fmt(summary.saldo), change:`Margin ${profitMargin}%`, up: summary.saldo >= 0 },
          { color:'orange', label:'Total Transaksi', value:`${summary.total_transaksi}`, change:`${summary.pending_transactions} pending`, up: null },
        ].map((s,i) => (
          <div key={i} className="page-stat-card">
            <div className={`stat-icon ${s.color}`}>
              {i===0 && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 2v12M4 8l6-6 6 6" strokeLinecap="round"/><path d="M2 17h16" strokeLinecap="round"/></svg>}
              {i===1 && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 18V6M4 12l6 6 6-6" strokeLinecap="round"/><path d="M2 3h16" strokeLinecap="round"/></svg>}
              {i===2 && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="5" width="16" height="10" rx="2"/><path d="M2 9h16"/><circle cx="5" cy="13" r="1.5"/></svg>}
              {i===3 && <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 5h16M2 10h16M2 15h10" strokeLinecap="round"/></svg>}
            </div>
            <div className="stat-content">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize:'var(--fs-lg)' }}>{s.value}</div>
              <div className={`stat-change ${(s as any).up===true?'up':(s as any).up===false?'down':''}`}>{s.change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--sp-6)', marginBottom:'var(--sp-6)' }}>
        {/* Pemasukan Table */}
        <div className="card">
          <h2 className="chart-title" style={{ marginBottom:'var(--sp-4)', display:'flex', alignItems:'center', gap:'var(--sp-2)' }}>
            <span style={{ width:10, height:10, borderRadius:'50%', background:'var(--color-success)', display:'inline-block' }} />
            Rincian Pemasukan
          </h2>
          <table className="data-table">
            <thead><tr><th>Kategori</th><th>Jml</th><th>Total</th><th>%</th></tr></thead>
            <tbody>
              {pemasukanItems.map((t,i) => {
                const pct = summary.total_pemasukan > 0 ? Math.round(t.total/summary.total_pemasukan*100) : 0;
                return (
                  <tr key={i}>
                    <td className="cell-bold">{t.category}</td>
                    <td>{t.count}x</td>
                    <td className="amount-positive">+{fmt(t.total)}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <div style={{ flex:1, height:4, background:'var(--color-gray-100)', borderRadius:2 }}>
                          <div style={{ width:`${pct}%`, height:'100%', background:CATEGORY_COLORS[i%CATEGORY_COLORS.length], borderRadius:2 }} />
                        </div>
                        <span style={{ fontSize:'var(--fs-xs)', color:'var(--color-gray-500)', minWidth:28 }}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              <tr style={{ borderTop:'2px solid var(--color-gray-200)', fontWeight:700 }}>
                <td>TOTAL</td><td>{pemasukanItems.reduce((s,t)=>s+t.count,0)}x</td>
                <td className="amount-positive">+{fmt(summary.total_pemasukan)}</td><td>100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Pengeluaran Table */}
        <div className="card">
          <h2 className="chart-title" style={{ marginBottom:'var(--sp-4)', display:'flex', alignItems:'center', gap:'var(--sp-2)' }}>
            <span style={{ width:10, height:10, borderRadius:'50%', background:'var(--color-error)', display:'inline-block' }} />
            Rincian Pengeluaran
          </h2>
          <table className="data-table">
            <thead><tr><th>Kategori</th><th>Jml</th><th>Total</th><th>%</th></tr></thead>
            <tbody>
              {pengeluaranItems.map((t,i) => {
                const pct = summary.total_pengeluaran > 0 ? Math.round(t.total/summary.total_pengeluaran*100) : 0;
                return (
                  <tr key={i}>
                    <td className="cell-bold">{t.category}</td>
                    <td>{t.count}x</td>
                    <td className="amount-negative">-{fmt(t.total)}</td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <div style={{ flex:1, height:4, background:'var(--color-gray-100)', borderRadius:2 }}>
                          <div style={{ width:`${pct}%`, height:'100%', background:CATEGORY_COLORS[i%CATEGORY_COLORS.length], borderRadius:2 }} />
                        </div>
                        <span style={{ fontSize:'var(--fs-xs)', color:'var(--color-gray-500)', minWidth:28 }}>{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              <tr style={{ borderTop:'2px solid var(--color-gray-200)', fontWeight:700 }}>
                <td>TOTAL</td><td>{pengeluaranItems.reduce((s,t)=>s+t.count,0)}x</td>
                <td className="amount-negative">-{fmt(summary.total_pengeluaran)}</td><td>100%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Distribution Bar Chart */}
      <div className="card">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'var(--sp-6)' }}>
          <h2 className="chart-title">Distribusi Pengeluaran per Kategori</h2>
          <div style={{ fontSize:'var(--fs-xs)', color:'var(--color-gray-500)' }}>Total: {fmt(totalPengeluaran)}</div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'var(--sp-5)' }}>
          {pengeluaranItems.map((t,i) => {
            const pct = totalPengeluaran > 0 ? Math.round(t.total/totalPengeluaran*100) : 0;
            const color = CATEGORY_COLORS[i % CATEGORY_COLORS.length];
            return (
              <div key={i}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'var(--sp-2)', fontSize:'var(--fs-sm)' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'var(--sp-2)' }}>
                    <div style={{ width:10, height:10, borderRadius:'50%', background:color, flexShrink:0 }} />
                    <span style={{ fontWeight:600, color:'var(--color-gray-700)' }}>{t.category}</span>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:'var(--sp-4)' }}>
                    <span style={{ color:'var(--color-gray-500)' }}>{fmt(t.total)}</span>
                    <span style={{ fontWeight:700, color, minWidth:36, textAlign:'right' }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ height:10, background:'var(--color-gray-100)', borderRadius:5 }}>
                  <div style={{
                    height:'100%', width:`${pct}%`, background:color,
                    borderRadius:5, transition:'width 1s var(--ease-out)',
                    boxShadow:`0 2px 8px ${color}40`
                  }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Donut-style legend summary */}
        <div style={{ marginTop:'var(--sp-8)', display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'var(--sp-4)', borderTop:'1px solid var(--color-gray-100)', paddingTop:'var(--sp-6)' }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'var(--fs-xs)', color:'var(--color-gray-500)', marginBottom:4 }}>Total Penggajian</div>
            <div style={{ fontWeight:700, fontSize:'var(--fs-base)', color:'var(--color-gray-800)' }}>{fmt(summary.total_penggajian)}</div>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'var(--fs-xs)', color:'var(--color-gray-500)', marginBottom:4 }}>Profit Margin</div>
            <div style={{ fontWeight:700, fontSize:'var(--fs-base)', color: parseFloat(profitMargin) >= 0 ? 'var(--color-success)' : 'var(--color-error)' }}>
              {profitMargin}%
            </div>
          </div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'var(--fs-xs)', color:'var(--color-gray-500)', marginBottom:4 }}>Pending Transaksi</div>
            <div style={{ fontWeight:700, fontSize:'var(--fs-base)', color:'var(--color-warning)' }}>{summary.pending_transactions}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
