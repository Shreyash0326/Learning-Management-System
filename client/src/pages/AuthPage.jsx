import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, ready, login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (ready && user) return <Navigate to="/dashboard" replace />;
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { if (isSignup) await signup(form.name, form.email, form.password); else await login(form.email, form.password); navigate('/dashboard'); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="auth-layout">
    <section className="auth-side">
      <Link to="/" className="brand"><span className="brand-icon"><BookOpenCheck size={21}/></span> northstar<span className="brand-dot">.</span></Link>
      <div className="auth-copy"><span className="eyebrow"><Sparkles size={14}/> A little progress, every day</span><h1>Make room for<br/><em>what’s next.</em></h1><p>Build useful skills with thoughtful courses, practical lessons, and a learning path made for you.</p>
        <div className="proof-list"><span><CheckCircle2 size={17}/> Learn at your own pace</span><span><CheckCircle2 size={17}/> Pick up right where you left off</span></div>
      </div>
      <span className="side-foot">A brighter way to keep growing.</span>
      <span className="decor decor-one"/><span className="decor decor-two"/>
    </section>
    <section className="auth-main"><div className="form-wrap">
      <div className="mobile-brand"><BookOpenCheck size={21}/> northstar<span>.</span></div>
      <div className="form-heading"><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2><p>{isSignup ? 'Join a community that loves to learn.' : 'Good to have you back. Let’s keep going.'}</p></div>
      <form onSubmit={submit}>
        {isSignup && <label>Full name<input autoComplete="name" required minLength="2" maxLength="80" placeholder="e.g. Alex Morgan" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/></label>}
        <label>Email address<input type="email" autoComplete="email" required placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/></label>
        <label>Password<input type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} required minLength={isSignup ? 8 : 1} maxLength="128" placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/>{isSignup && <small>Use at least 8 characters.</small>}</label>
        {error && <div role="alert" className="form-error">{error}</div>}
        <button className="submit-button" disabled={busy}>{busy ? 'One moment…' : isSignup ? 'Create account' : 'Sign in'} <ArrowRight size={17}/></button>
      </form>
      <div className="switch-auth">{isSignup ? 'Already have an account?' : 'New to Northstar?'} <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Sign in' : 'Create an account'}</Link></div>
      <div className="form-note">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</div>
    </div><span className="mobile-foot">A brighter way to keep growing.</span></section>
  </main>;
}
