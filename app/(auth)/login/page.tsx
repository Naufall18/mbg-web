'use client';

import { FormEvent, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const router = useRouter();
  const { login, loading, error, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({ email: 'admin@mbg.test', password: 'password123' });
  const [localError, setLocalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (isAuthenticated) router.push('/dashboard'); }, [isAuthenticated, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setLocalError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError('');
    if (!formData.email || !formData.password) { setLocalError('Email dan password harus diisi'); return; }
    const success = await login(formData.email, formData.password);
    if (success) router.push('/dashboard');
    else setLocalError(error || 'Login gagal. Periksa email dan password Anda.');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(135deg, #0F172A 0%, #1D4ED8 50%, #3B82F6 100%)',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background orbs */}
      <div style={{ position:'absolute', top:'-10%', right:'-5%', width:500, height:500, borderRadius:'50%', background:'rgba(59,130,246,0.15)', filter:'blur(80px)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', bottom:'-10%', left:'-5%', width:400, height:400, borderRadius:'50%', background:'rgba(29,78,216,0.2)', filter:'blur(60px)', pointerEvents:'none' }} />
      <div style={{ position:'absolute', top:'40%', left:'30%', width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.05)', filter:'blur(40px)', pointerEvents:'none' }} />

      {/* Left panel — branding */}
      <div style={{
        flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        padding:'3rem', color:'white',
      }} className="login-left-panel">
        <div style={{ maxWidth:420, opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateY(20px)', transition:'all 0.6s ease' }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:48 }}>
            <div style={{
              width:56, height:56, background:'rgba(255,255,255,0.15)',
              borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center',
              backdropFilter:'blur(10px)', border:'1px solid rgba(255,255,255,0.2)',
            }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" style={{width:28,height:28}}>
                <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize:24, fontWeight:800, letterSpacing:'-0.02em' }}>MBG Finance</div>
              <div style={{ fontSize:13, opacity:0.7 }}>Dashboard Keuangan Digital</div>
            </div>
          </div>

          <h1 style={{ fontSize:36, fontWeight:800, letterSpacing:'-0.03em', lineHeight:1.2, marginBottom:16 }}>
            Kelola Keuangan<br />
            <span style={{ color:'#93C5FD' }}>MBG dengan Mudah</span>
          </h1>
          <p style={{ fontSize:16, opacity:0.7, lineHeight:1.6, marginBottom:48 }}>
            Pantau transaksi, penggajian, dan laporan keuangan program Makan Bergizi Gratis secara real-time.
          </p>

          {/* Feature highlights */}
          {[
            { icon:'📊', text:'Dashboard analitik real-time' },
            { icon:'💰', text:'Manajemen transaksi otomatis' },
            { icon:'📋', text:'Slip gaji digital & laporan PDF' },
          ].map((f,i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16,
              opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateX(-20px)',
              transition: `all 0.5s ease ${0.2 + i*0.1}s` }}>
              <div style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>
                {f.icon}
              </div>
              <span style={{ fontSize:15, opacity:0.85 }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width:'100%', maxWidth:460,
        display:'flex', alignItems:'center', justifyContent:'center',
        padding:'2rem',
        background:'rgba(255,255,255,0.04)',
        backdropFilter:'blur(20px)',
        borderLeft:'1px solid rgba(255,255,255,0.08)',
      }} className="login-right-panel">
        <div style={{
          width:'100%', maxWidth:380,
          background:'white', borderRadius:24, padding:40,
          boxShadow:'0 25px 60px rgba(0,0,0,0.3)',
          opacity: mounted ? 1 : 0, transform: mounted ? 'none' : 'translateY(30px)',
          transition:'all 0.5s ease 0.1s',
        }}>
          <div style={{ textAlign:'center', marginBottom:32 }}>
            <h2 style={{ fontSize:22, fontWeight:800, color:'#0F172A', marginBottom:6, letterSpacing:'-0.02em' }}>Selamat Datang 👋</h2>
            <p style={{ fontSize:14, color:'#64748B' }}>Masuk ke akun MBG Finance Anda</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom:20 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:6 }}>Email</label>
              <div style={{ position:'relative' }}>
                <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#9CA3AF', display:'flex' }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 6l7 4 7-4"/>
                  </svg>
                </div>
                <input
                  type="email" name="email"
                  style={{
                    width:'100%', padding:'11px 14px 11px 40px',
                    border:'1.5px solid #E5E7EB', borderRadius:12, fontSize:14,
                    fontFamily:'inherit', outline:'none', boxSizing:'border-box',
                    transition:'border-color 0.2s',
                    background: loading ? '#F9FAFB' : 'white',
                  }}
                  placeholder="admin@mbg.test"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={loading}
                  onFocus={e => e.target.style.borderColor='#1D4ED8'}
                  onBlur={e => e.target.style.borderColor='#E5E7EB'}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom:20 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#374151', marginBottom:6 }}>Password</label>
              <div style={{ position:'relative' }}>
                <div style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'#9CA3AF', display:'flex' }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="3" y="7" width="10" height="8" rx="1"/><path d="M5 7V5a3 3 0 016 0v2"/>
                  </svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'} name="password"
                  style={{
                    width:'100%', padding:'11px 44px 11px 40px',
                    border:'1.5px solid #E5E7EB', borderRadius:12, fontSize:14,
                    fontFamily:'inherit', outline:'none', boxSizing:'border-box',
                    transition:'border-color 0.2s',
                    background: loading ? '#F9FAFB' : 'white',
                  }}
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  onFocus={e => e.target.style.borderColor='#1D4ED8'}
                  onBlur={e => e.target.style.borderColor='#E5E7EB'}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} disabled={loading}
                  style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#9CA3AF', display:'flex', padding:0 }}>
                  {showPassword
                    ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z"/><circle cx="8" cy="8" r="2"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9.88 9.88a3 3 0 11-3.76-3.76M14.12 14.12A7 7 0 012.88 2.88M1 1l14 14" strokeLinecap="round"/></svg>}
                </button>
              </div>
            </div>

            {/* Error */}
            {(error || localError) && (
              <div style={{ padding:'10px 14px', borderRadius:10, background:'#FEF2F2', color:'#991B1B', fontSize:13, marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="7" cy="7" r="6"/><path d="M7 4v3M7 10v.5" strokeLinecap="round"/></svg>
                {error || localError}
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading} style={{
              width:'100%', padding:'13px', borderRadius:12, border:'none',
              background: loading ? '#93C5FD' : 'linear-gradient(135deg, #1D4ED8, #3B82F6)',
              color:'white', fontSize:15, fontWeight:700, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily:'inherit', transition:'all 0.2s', boxShadow:'0 4px 14px rgba(29,78,216,0.35)',
              display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            }}
            onMouseEnter={e => { if (!loading) { (e.target as HTMLButtonElement).style.transform='translateY(-1px)'; (e.target as HTMLButtonElement).style.boxShadow='0 6px 20px rgba(29,78,216,0.45)'; } }}
            onMouseLeave={e => { (e.target as HTMLButtonElement).style.transform='none'; (e.target as HTMLButtonElement).style.boxShadow='0 4px 14px rgba(29,78,216,0.35)'; }}>
              {loading && <span style={{ width:16, height:16, border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'white', borderRadius:'50%', display:'inline-block', animation:'spin 0.8s linear infinite' }} />}
              {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
            </button>
          </form>

          {/* Demo credentials */}
          <div style={{ marginTop:24, padding:16, background:'#F8FAFC', borderRadius:12, border:'1px solid #E2E8F0' }}>
            <div style={{ fontSize:12, fontWeight:600, color:'#475569', marginBottom:8 }}>🔑 Demo Credentials</div>
            <div style={{ fontSize:12, color:'#64748B', display:'flex', flexDirection:'column', gap:4 }}>
              <div><span style={{color:'#94A3B8'}}>Email:</span> <strong style={{color:'#334155'}}>admin@mbg.test</strong></div>
              <div><span style={{color:'#94A3B8'}}>Password:</span> <strong style={{color:'#334155'}}>password123</strong></div>
            </div>
          </div>

          <p style={{ textAlign:'center', fontSize:12, color:'#94A3B8', marginTop:20, marginBottom:0 }}>
            © 2024 MBG Finance — Makan Bergizi Gratis
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          .login-left-panel { display: none !important; }
          .login-right-panel { max-width: 100% !important; border-left: none !important; }
        }
      `}</style>
    </div>
  );
}
