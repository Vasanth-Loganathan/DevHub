import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Zap, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { RoleBadge } from '../components/Badge';
import { toast } from 'sonner';

const validToken = 'valid-invite-token';
const inviteData = { teamName: 'Team Alpha', role: 'Developer', invitedBy: 'Arjun Kumar', inviterEmail: 'arjun@devhub.com', email: 'priya@devhub.com' };

export default function Invite() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode, setMode] = useState('register');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});

  const isValid = token === validToken || token === 'abc123';
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  if (!isValid) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle size={24} className="text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Invalid Invitation</h2>
          <p className="text-sm text-gray-500 mb-6">This invitation link is invalid or has expired. Please ask your Project Manager to send a new invite.</p>
          <Link to="/login" className="btn-primary inline-block">Go to login</Link>
        </div>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    if (mode === 'register') {
      if (!form.name.trim()) e.name = 'Full name is required';
      if (!form.password) e.password = 'Password is required';
      else if (form.password.length < 8) e.password = 'Minimum 8 characters';
      if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    } else {
      if (!form.password) e.password = 'Password is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    if (mode === 'register') register(form.name, inviteData.email, form.password);
    else login(inviteData.email, form.password);
    setLoading(false);
    toast.success(`Welcome to ${inviteData.teamName}!`);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-xl mb-4">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">You've been invited to join a team</h1>
        </div>
        <div className="card">
          <div className="text-center mb-6">
            <p className="text-sm text-gray-600">You have been invited to join <span className="font-semibold text-gray-900">{inviteData.teamName}</span> as a</p>
            <div className="mt-2"><RoleBadge role={inviteData.role} /></div>
            <p className="text-xs text-gray-400 mt-3">Invited by {inviteData.invitedBy} ({inviteData.inviterEmail})</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input className="input-field bg-gray-50" value={inviteData.email} readOnly />
            </div>
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input className={`input-field ${errors.name ? 'border-red-400' : ''}`} placeholder="Your full name" value={form.name} onChange={e => set('name', e.target.value)} />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} className={`input-field pr-10 ${errors.password ? 'border-red-400' : ''}`} placeholder={mode === 'register' ? 'Min 8 characters' : 'Enter your password'} value={form.password} onChange={e => set('password', e.target.value)} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <input type="password" className={`input-field ${errors.confirm ? 'border-red-400' : ''}`} value={form.confirm} onChange={e => set('confirm', e.target.value)} />
                {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm}</p>}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center">
              {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : mode === 'register' ? 'Create account and join team' : 'Login and join team'}
            </button>
          </form>
          <p className="text-sm text-center text-gray-500 mt-4">
            {mode === 'register' ? (
              <>Already have an account? <button onClick={() => setMode('login')} className="text-indigo-600 font-medium">Login instead</button></>
            ) : (
              <>New to DevHub? <button onClick={() => setMode('register')} className="text-indigo-600 font-medium">Create an account</button></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
