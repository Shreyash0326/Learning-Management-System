import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpenCheck, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
export default function DashboardPage() {
  const { user, logout } = useAuth();
  const roleName = user.role[0].toUpperCase() + user.role.slice(1);
  return <main className="dashboard"><header className="dash-nav"><Link to="/" className="brand"><span className="brand-icon"><BookOpenCheck size={21}/></span> northstar<span className="brand-dot">.</span></Link><button className="logout-button" onClick={logout}><LogOut size={16}/> Sign out</button></header>
    <section className="dash-welcome"><span className="eyebrow"><Sparkles size={14}/> YOUR {roleName.toUpperCase()} SPACE</span><h1>Good to see you,<br/><em>{user.name.split(' ')[0]}.</em></h1><p>Your next small step can take you somewhere new.</p></section>
    <section className="dash-card"><span className="dash-card-icon"><BookOpenCheck size={22}/></span><div><strong>Your learning space is ready</strong><p>Course discovery and your {user.role} dashboard are coming in the next build phase.</p></div><span className="role-pill">{roleName}</span></section>
    <div className="dash-bottom"><span>Keep showing up. It adds up.</span><ArrowUpRight size={17}/></div>
  </main>;
}
