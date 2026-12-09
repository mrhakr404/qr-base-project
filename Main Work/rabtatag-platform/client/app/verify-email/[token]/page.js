'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading | success | error
  const [message, setMessage] = useState('');
  const [expired, setExpired] = useState(false);
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendMsg, setResendMsg] = useState('');

  useEffect(() => {
    fetch(`http://localhost:5000/api/verify-email/${token}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setStatus('success');
          setMessage(data.message);
        } else {
          setStatus('error');
          setMessage(data.error || 'Verification fail hui');
          setExpired(!!data.expired);
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Server se connect nahi ho saka');
      });
  }, [token]);

  const resend = async (e) => {
    e.preventDefault();
    setResending(true);
    setResendMsg('');
    try {
      const res = await fetch('http://localhost:5000/api/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resendEmail }),
      });
      const data = await res.json();
      setResendMsg(res.ok ? '✅ Naya link bhej diya gaya — inbox check karein.' : '❌ ' + data.error);
    } catch (err) {
      setResendMsg('❌ Server se connect nahi ho saka');
    } finally {
      setResending(false);
    }
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
      <link rel="preconnect" href="https://api.fontshare.com" />
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <link href="https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap" rel="stylesheet" />
      <link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet" />

      <style jsx global>{AUTH_STYLES}</style>

      <div className="rabtaqr-auth">
        <div className="auth-shell">
          <Link href="/" className="auth-brand">
            <img src="/assets/rabtaqr-icon.png" alt="RabtaQR" />
            <span>Rabta<em>QR</em></span>
          </Link>

          <div className="auth-card auth-success">
            {status === 'loading' && (
              <>
                <div className="auth-success-icon">⏳</div>
                <h1>Verifying…</h1>
                <p className="auth-sub">Ek second rukein, hum aapka email confirm kar rahe hain.</p>
              </>
            )}

            {status === 'success' && (
              <>
                <div className="auth-success-icon">✅</div>
                <span className="eyebrow">Verified</span>
                <h1>Email verify ho gaya</h1>
                <p className="auth-sub">{message}</p>
                <Link href="/login" className="btn btn-brass" style={{ display: 'inline-flex' }}>
                  Login karein
                </Link>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="auth-success-icon">⚠️</div>
                <span className="eyebrow">Link ka masla</span>
                <h1>{expired ? 'Link expire ho chuka hai' : 'Link kaam nahi kar raha'}</h1>
                <p className="auth-sub">{message}</p>

                <form onSubmit={resend} className="auth-form" style={{ textAlign: 'left' }}>
                  <label>
                    Naya link bhejne ke liye email likhein
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={resendEmail}
                      onChange={(e) => setResendEmail(e.target.value)}
                    />
                  </label>
                  <button type="submit" className="btn btn-brass" disabled={resending}>
                    {resending ? 'Sending…' : 'Naya link bhejein'}
                  </button>
                </form>
                {resendMsg && <div className="auth-note">{resendMsg}</div>}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

const AUTH_STYLES = `
  :root{
    --ink:#180B33; --ink-soft:#241246; --paper:#FAF7FF; --paper-dim:#F1E7FF;
    --brass:#8F3CFC; --brass-light:#B27CFF; --brass-deep:#44159B;
    --teal:#5B3FD6; --teal-light:#B23FD6;
    --text:#1E1533; --muted:#655D7A; --muted-on-ink:#BBA9E0;
    --line:rgba(30,21,51,0.12); --line-on-ink:rgba(255,255,255,0.14);
    --font-display:'Clash Display','General Sans',-apple-system,sans-serif;
    --font-body:'General Sans',-apple-system,sans-serif;
    --font-mono:'IBM Plex Mono',monospace;
  }
  .rabtaqr-auth *{box-sizing:border-box;}
  .rabtaqr-auth{
    min-height:100vh;
    background:radial-gradient(130% 150% at 12% 0%, #4B1A9E 0%, #180B33 55%);
    font-family:var(--font-body);
    -webkit-font-smoothing:antialiased;
    display:flex;align-items:center;justify-content:center;
    padding:40px 20px;
  }
  .rabtaqr-auth a{text-decoration:none;color:inherit;}
  .rabtaqr-auth .auth-shell{width:100%;max-width:420px;}
  .rabtaqr-auth .auth-brand{
    display:flex;align-items:center;justify-content:center;gap:10px;
    font-family:var(--font-display);font-weight:600;font-size:20px;color:#fff;
    margin-bottom:28px;
  }
  .rabtaqr-auth .auth-brand img{height:30px;width:auto;}
  .rabtaqr-auth .auth-brand em{
    font-style:normal;
    background:linear-gradient(120deg,#8F3CFC 0%,#B27CFF 55%,#fff 100%);
    -webkit-background-clip:text;background-clip:text;color:transparent;
  }
  .rabtaqr-auth .auth-card{
    background:var(--paper);
    border-radius:28px;
    padding:38px 34px;
    box-shadow:0 30px 60px -30px rgba(0,0,0,0.6);
  }
  .rabtaqr-auth .eyebrow{
    font-family:var(--font-mono);font-size:12px;letter-spacing:0.12em;text-transform:uppercase;
    color:var(--brass-deep);display:inline-flex;align-items:center;gap:7px;margin-bottom:10px;
  }
  .rabtaqr-auth .eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--brass);}
  .rabtaqr-auth h1{
    font-family:var(--font-display);font-weight:600;font-size:26px;margin:0 0 8px;color:var(--text);
  }
  .rabtaqr-auth .auth-sub{color:var(--muted);font-size:14px;margin:0 0 26px;}
  .rabtaqr-auth .auth-form{display:flex;flex-direction:column;gap:16px;margin-top:10px;}
  .rabtaqr-auth label{
    display:flex;flex-direction:column;gap:6px;
    font-size:13px;font-weight:600;color:var(--text);
  }
  .rabtaqr-auth input{
    font-family:var(--font-body);
    font-size:15px;padding:12px 14px;border-radius:12px;
    border:1px solid var(--line);background:#fff;color:var(--text);
    transition:border-color .2s ease, box-shadow .2s ease;
  }
  .rabtaqr-auth input:focus{
    outline:none;border-color:var(--brass);box-shadow:0 0 0 3px rgba(139,63,252,0.15);
  }
  .rabtaqr-auth .btn{
    display:inline-flex;align-items:center;justify-content:center;gap:10px;
    padding:13px 24px;border-radius:999px;font-weight:600;font-size:15px;border:none;
    transition:transform .22s ease, box-shadow .22s ease;
    text-decoration:none;
  }
  .rabtaqr-auth .btn:hover{transform:translateY(-2px);}
  .rabtaqr-auth .btn:disabled{opacity:0.6;cursor:not-allowed;transform:none;}
  .rabtaqr-auth .btn-brass{
    background:var(--brass);color:#fff;
    box-shadow:0 10px 24px -10px rgba(139,63,252,0.65);
    margin-top:4px;
  }
  .rabtaqr-auth .btn-brass:hover:not(:disabled){background:var(--brass-light);}
  .rabtaqr-auth .auth-note{
    background:var(--paper-dim);border:1px solid var(--line);color:var(--text);
    padding:10px 13px;border-radius:10px;font-size:13px;margin-top:12px;
  }
  .rabtaqr-auth .auth-success{text-align:center;}
  .rabtaqr-auth .auth-success-icon{font-size:38px;margin-bottom:10px;}
  .rabtaqr-auth .auth-success .eyebrow{justify-content:center;}
`;
