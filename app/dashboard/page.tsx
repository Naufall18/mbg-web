'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ApiClient } from '@/lib/api';

// ── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const fmtCompact = (n: number) => {
  if (n >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1)}M`;
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1)}jt`;
  if (n >= 1_000) return `Rp ${(n / 1_000).toFixed(0)}K`;
  return `Rp ${n}`;
};

// ── Dummy fallback data ───────────────────────────────────────────────────────
const DUMMY_SUMMARY = {
  total_pemasukan: 125_500_000,
  total_pengeluaran: 85_250_000,
  saldo: 40_250_000,
  jumlah_anggota: 248,
  pending_transactions: 8,
};

const DUMMY_CASHFLOW = [
  { period: 1, pemasukan: 18_000_000, pengeluaran: 12_000_000 },
  { period: 2, pemasukan: 22_000_000, pengeluaran: 15_000_000 },
  { period: 3, pemasukan: 19_000_000, pengeluaran: 13_500_000 },
  { period: 4, pemasukan: 30_000_000, pengeluaran: 18_000_000 },
  { period: 5, pemasukan: 25_000_000, pengeluaran: 16_000_000 },
];

const DUMMY_CATEGORIES = [
  { name: 'Gaji Karyawan', emoji: '👥', spent: 38_500_000, budget: 50_000_000, gradient: 'blue' },
  { name: 'Operasional', emoji: '⚡', spent: 21_500_000, budget: 30_000_000, gradient: 'green' },
  { name: 'Bahan Baku', emoji: '🍚', spent: 17_000_000, budget: 20_000_000, gradient: 'orange' },
  { name: 'Distribusi', emoji: '🚗', spent: 8_250_000, budget: 10_000_000, gradient: 'blue' },
];

const DUMMY_TRANSACTIONS = [
  { id: 1, description: 'Penerimaan Dana MBG Pusat', category_name: 'Pemasukan', amount: 75_000_000, type: 'pemasukan', status: 'approved', transaction_date: '2024-03-15' },
  { id: 2, description: 'Gaji Bulanan Karyawan', category_name: 'Pengeluaran', amount: 50_000_000, type: 'pengeluaran', status: 'approved', transaction_date: '2024-03-15' },
  { id: 3, description: 'Pembelian Bahan Baku Makanan', category_name: 'Pengeluaran', amount: 12_500_000, type: 'pengeluaran', status: 'pending', transaction_date: '2024-03-14' },
  { id: 4, description: 'Pembayaran Listrik & Air', category_name: 'Pengeluaran', amount: 5_000_000, type: 'pengeluaran', status: 'approved', transaction_date: '2024-03-13' },
  { id: 5, description: 'Dana Operasional Cabang', category_name: 'Pemasukan', amount: 25_000_000, type: 'pemasukan', status: 'processing', transaction_date: '2024-03-12' },
];

const DUMMY_ACTIVITY = [
  { text: 'Gaji karyawan bulan Maret telah dibayarkan', time: '2 jam yang lalu', dot: 'success' },
  { text: 'Dana MBG sebesar Rp 75.000.000 diterima', time: '5 jam yang lalu', dot: 'default' },
  { text: 'Pengajuan pembelian bahan baku menunggu persetujuan', time: '1 hari yang lalu', dot: 'warning' },
  { text: 'Anggota baru: Dewi Lestari bergabung', time: '2 hari yang lalu', dot: 'success' },
  { text: 'Pembayaran utilitas gagal - perlu verifikasi', time: '3 hari yang lalu', dot: 'error' },
];

// ── SVG Cash Flow Chart ───────────────────────────────────────────────────────
function CashFlowChart({ data }: { data: { period: number; pemasukan: number; pengeluaran: number }[] }) {
  const W = 640, H = 200, PAD_L = 44, PAD_B = 30, PAD_T = 20, PAD_R = 10;
  const gW = W - PAD_L - PAD_R;
  const gH = H - PAD_T - PAD_B;

  const maxVal = Math.max(...data.flatMap(d => [d.pemasukan, d.pengeluaran]), 1);
  const n = data.length;

  const px = (i: number) => PAD_L + (i / (n - 1)) * gW;
  const py = (v: number) => PAD_T + gH - (v / maxVal) * gH;

  const incPts = data.map((d, i) => `${px(i)},${py(d.pemasukan)}`).join(' ');
  const expPts = data.map((d, i) => `${px(i)},${py(d.pengeluaran)}`).join(' ');

  const incArea = `M${px(0)},${py(data[0].pemasukan)} ` +
    data.map((d, i) => `L${px(i)},${py(d.pemasukan)}`).join(' ') +
    ` L${px(n - 1)},${PAD_T + gH} L${px(0)},${PAD_T + gH} Z`;

  const expArea = `M${px(0)},${py(data[0].pengeluaran)} ` +
    data.map((d, i) => `L${px(i)},${py(d.pengeluaran)}`).join(' ') +
    ` L${px(n - 1)},${PAD_T + gH} L${px(0)},${PAD_T + gH} Z`;

  const yLabels = [0, 0.25, 0.5, 0.75, 1].map(f => ({
    y: PAD_T + gH * (1 - f),
    label: fmtCompact(maxVal * f),
  }));

  const xLabels = data.map((d, i) => ({ x: px(i), label: `M${d.period}` }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto' }}>
      <defs>
        <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F87171" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#F87171" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Grid */}
      {yLabels.map((yl, i) => (
        <g key={i}>
          <line x1={PAD_L} y1={yl.y} x2={W - PAD_R} y2={yl.y} stroke="#E2E8F0" strokeWidth={i === yLabels.length - 1 ? 1.5 : 0.5} strokeDasharray={i === yLabels.length - 1 ? '0' : '4'} />
          <text x={PAD_L - 4} y={yl.y + 4} textAnchor="end" fontSize="9" fill="#94A3B8">{yl.label}</text>
        </g>
      ))}
      {/* Areas */}
      <path d={incArea} fill="url(#ig)" />
      <path d={expArea} fill="url(#eg)" />
      {/* Lines */}
      <polyline points={incPts} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={expPts} fill="none" stroke="#F87171" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Dots */}
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={px(i)} cy={py(d.pemasukan)} r="4" fill="#3B82F6" stroke="white" strokeWidth="2" />
          <circle cx={px(i)} cy={py(d.pengeluaran)} r="4" fill="#F87171" stroke="white" strokeWidth="2" />
        </g>
      ))}
      {/* X Labels */}
      {xLabels.map((xl, i) => (
        <text key={i} x={xl.x} y={H - 4} textAnchor="middle" fontSize="10" fill="#94A3B8">{xl.label}</text>
      ))}
      {/* Legend */}
      <circle cx={W - 130} cy={12} r="5" fill="#3B82F6" />
      <text x={W - 122} y={16} fontSize="10" fill="#64748B">Pemasukan</text>
      <circle cx={W - 60} cy={12} r="5" fill="#F87171" />
      <text x={W - 52} y={16} fontSize="10" fill="#64748B">Pengeluaran</text>
    </svg>
  );
}

// ── SVG Donut Chart ───────────────────────────────────────────────────────────
function DonutChart({ categories }: { categories: { name: string; spent: number; budget: number; gradient: string }[] }) {
  const total = categories.reduce((s, c) => s + c.spent, 0);
  const COLORS = ['#1D4ED8', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'];
  const R = 60, CX = 80, CY = 80, SW = 20;
  const CIRC = 2 * Math.PI * R;

  let offset = 0;
  const slices = categories.map((cat, i) => {
    const pct = total > 0 ? cat.spent / total : 0;
    const dash = pct * CIRC;
    const slice = { dash, offset, color: COLORS[i % COLORS.length] };
    offset += dash;
    return slice;
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-6)' }}>
      <svg viewBox="0 0 160 160" style={{ width: 160, flexShrink: 0 }}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#DBEAFE" strokeWidth={SW} />
        {slices.map((s, i) => (
          <circle
            key={i}
            cx={CX} cy={CY} r={R}
            fill="none"
            stroke={s.color}
            strokeWidth={SW}
            strokeDasharray={`${s.dash} ${CIRC}`}
            strokeDashoffset={-s.offset}
            transform={`rotate(-90 ${CX} ${CY})`}
          />
        ))}
        <text x={CX} y={CY - 6} textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E293B">
          {fmtCompact(total).replace('Rp ', '')}
        </text>
        <text x={CX} y={CY + 10} textAnchor="middle" fontSize="9" fill="#94A3B8">Total</text>
      </svg>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--sp-2)' }}>
        {categories.map((cat, i) => {
          const pct = total > 0 ? Math.round(cat.spent / total * 100) : 0;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-2)', fontSize: 'var(--fs-xs)' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
              <span style={{ flex: 1, color: 'var(--color-gray-600)' }}>{cat.name}</span>
              <span style={{ fontWeight: 700, color: 'var(--color-gray-700)' }}>{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [summary, setSummary] = useState(DUMMY_SUMMARY);
  const [cashflow, setCashflow] = useState(DUMMY_CASHFLOW);
  const [categories, setCategories] = useState(DUMMY_CATEGORIES);
  const [transactions] = useState(DUMMY_TRANSACTIONS);
  const [activity] = useState(DUMMY_ACTIVITY);

  useEffect(() => {
    (async () => {
      const [sRes, cfRes, catRes] = await Promise.allSettled([
        ApiClient.getDashboardSummary(),
        ApiClient.getDashboardCashflow('monthly'),
        ApiClient.getDashboardCategories(),
      ]);
      if (sRes.status === 'fulfilled' && sRes.value.success && sRes.value.data) setSummary(sRes.value.data as typeof DUMMY_SUMMARY);
      if (cfRes.status === 'fulfilled' && cfRes.value.success && cfRes.value.data) setCashflow(cfRes.value.data as typeof DUMMY_CASHFLOW);
      if (catRes.status === 'fulfilled' && catRes.value.success && catRes.value.data) setCategories(catRes.value.data as typeof DUMMY_CATEGORIES);
    })();
  }, []);

  // Count-up animation — use ref to prevent React Strict Mode double-fire
  const countedRef = useRef(false);
  const [displaySummary, setDisplaySummary] = useState({
    pemasukan: summary.total_pemasukan,
    pengeluaran: summary.total_pengeluaran,
    saldo: summary.saldo,
    anggota: summary.jumlah_anggota,
  });

  useEffect(() => {
    if (countedRef.current) return;
    countedRef.current = true;
    // Reset to 0 then animate
    setDisplaySummary({ pemasukan: 0, pengeluaran: 0, saldo: 0, anggota: 0 });
    const dur = 1400;
    const startTime = Date.now();
    const target = {
      pemasukan: summary.total_pemasukan,
      pengeluaran: summary.total_pengeluaran,
      saldo: summary.saldo,
      anggota: summary.jumlah_anggota,
    };
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / dur, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplaySummary({
        pemasukan: Math.round(target.pemasukan * eased),
        pengeluaran: Math.round(target.pengeluaran * eased),
        saldo: Math.round(target.saldo * eased),
        anggota: Math.round(target.anggota * eased),
      });
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const statusClass: Record<string, string> = {
    approved: 'status-badge status-completed',
    pending: 'status-badge status-pending',
    processing: 'status-badge status-processing',
    rejected: 'status-badge status-rejected',
  };
  const statusLabel: Record<string, string> = {
    approved: 'Selesai', pending: 'Menunggu', processing: 'Diproses', rejected: 'Ditolak',
  };

  return (
    <div style={{ animation: 'fade-in-up 0.4s var(--ease-out)' }}>
      {/* ── Header ── */}
      <div className="content-header">
        <div>
          <h1 className="page-title">Ringkasan Keuangan</h1>
          <p className="page-subtitle">Pantau pemasukan dan pengeluaran keuangan MBG</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="1" y="2" width="12" height="10" rx="1.5" /><path d="M1 5h12M4 1v2M10 1v2" />
            </svg>
            Filter Periode
          </button>
          <Link href="/dashboard/transactions" className="btn btn-primary btn-sm">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M7 2v10M2 7h10" strokeLinecap="round" />
            </svg>
            Tambah Transaksi
          </Link>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="summary-cards">
        {[
          { icon: 'up', title: 'Total Pemasukan', value: displaySummary.pemasukan, formatted: fmt(displaySummary.pemasukan), trend: '+12.5% dari bulan lalu', up: true },
          { icon: 'down', title: 'Total Pengeluaran', value: displaySummary.pengeluaran, formatted: fmt(displaySummary.pengeluaran), trend: '-3.2% dari bulan lalu', up: false },
          { icon: 'wallet', title: 'Saldo Akhir', value: displaySummary.saldo, formatted: fmt(displaySummary.saldo), trend: 'Sehat • Surplus', up: true },
          { icon: 'users', title: 'Total Anggota', value: displaySummary.anggota, formatted: displaySummary.anggota.toLocaleString('id-ID'), trend: `+${summary.pending_transactions} pending`, up: true },
        ].map((card, idx) => (
          <div key={idx} className="summary-card" style={{ animationDelay: `${idx * 60}ms` }}>
            <div className="card-icon-wrapper">
              {card.icon === 'up' && <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 2v18M6 6l5-4 5 4" /></svg>}
              {card.icon === 'down' && <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 20V2M6 16l5 4 5-4" /></svg>}
              {card.icon === 'wallet' && <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="16" height="12" rx="2" /><path d="M3 9h16" /><circle cx="7" cy="14" r="1.5" /></svg>}
              {card.icon === 'users' && <svg viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="8" r="4" /><path d="M3 19c0-3.3 2.7-6 6-6s6 2.7 6 6" /><path d="M16 6v5M13.5 8.5h5" /></svg>}
            </div>
            <div className="card-title">{card.title}</div>
            <div className="card-value">{card.formatted}</div>
            <div className="card-trend" style={{ color: card.up ? 'var(--color-success)' : 'var(--color-error)' }}>
              {card.up
                ? <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 10l4-4 3 3 5-5" /><path d="M9 4h4v4" /></svg>
                : <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 4l4 4 3-3 5 5" /><path d="M9 10h4V6" /></svg>
              }
              {card.trend}
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="charts-activity-section">
        <div className="chart-card card">
          <h2 className="chart-title">Tren Arus Kas</h2>
          <p className="chart-subtitle">Pemasukan vs Pengeluaran per bulan</p>
          <div className="chart-container">
            <CashFlowChart data={cashflow} />
          </div>
        </div>

        <div className="donut-card card">
          <h2 className="chart-title">Distribusi Pengeluaran</h2>
          <p className="chart-subtitle">Berdasarkan kategori bulan ini</p>
          <div className="donut-container">
            <DonutChart categories={categories} />
          </div>
        </div>
      </div>

      {/* ── Table + Activity ── */}
      <div className="stats-row">
        {/* Recent Transactions */}
        <div className="table-card card">
          <div className="table-header">
            <h2 className="table-title">Transaksi Kasir Terbaru</h2>
            <Link href="/dashboard/transactions" className="btn btn-ghost btn-sm">Lihat Semua →</Link>
          </div>
          <div className="table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Deskripsi</th>
                  <th>Kategori</th>
                  <th>Nominal</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => (
                  <tr key={tx.id}>
                    <td>{new Date(tx.transaction_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td>{tx.description}</td>
                    <td>{tx.category_name}</td>
                    <td className={tx.type === 'pemasukan' ? 'amount-positive' : 'amount-negative'}>
                      {tx.type === 'pemasukan' ? '+' : '-'} {fmt(tx.amount)}
                    </td>
                    <td><span className={statusClass[tx.status] || 'status-badge status-pending'}>{statusLabel[tx.status] || tx.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="activity-timeline-card card">
          <h2 className="timeline-title">Aktivitas Terbaru</h2>
          <div className="timeline-list">
            {activity.map((act, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot-wrapper">
                  <div className={`timeline-dot ${act.dot}`} />
                  {i < activity.length - 1 && <div className="timeline-line" />}
                </div>
                <div className="timeline-content">
                  <div className="timeline-text">{act.text}</div>
                  <div className="timeline-time">{act.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
