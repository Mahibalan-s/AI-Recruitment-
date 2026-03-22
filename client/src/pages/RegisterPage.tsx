import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getDashboardPath } from '../components/ProtectedRoute';

const roles = [
  {
    value: 'candidate',
    label: 'Candidate',
    desc: 'Looking for a job',
  },
  {
    value: 'college_admin',
    label: 'College Admin',
    desc: 'Manage campus recruitment',
  },
  {
    value: 'company_hr',
    label: 'Company HR',
    desc: 'Post jobs and hire candidates',
  },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'candidate',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form as any);
      // Candidates are auto-logged in; others see a pending message
      if (form.role === 'candidate') {
        navigate(getDashboardPath(form.role));
      } else {
        navigate('/login?registered=true');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>🎓 HireFlow</div>
        <h1 style={styles.title}>Create your account</h1>

        {/* Role selector */}
        <div style={styles.roleGrid}>
          {roles.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setForm((p) => ({ ...p, role: r.value }))}
              style={{
                ...styles.roleCard,
                ...(form.role === r.value ? styles.roleCardActive : {}),
              }}
            >
              <span style={styles.roleLabel}>{r.label}</span>
              <span style={styles.roleDesc}>{r.desc}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Full name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Your full name"
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Email address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Minimum 8 characters"
              style={styles.input}
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          {(form.role === 'college_admin' || form.role === 'company_hr') && (
            <div style={styles.notice}>
              Your account will require admin approval before you can log in.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ ...styles.btn, ...(loading ? styles.btnDisabled : {}) }}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: '#f8f7f4',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1rem',
  },
  card: {
    background: '#ffffff',
    border: '0.5px solid #e0ddd6',
    borderRadius: 16,
    padding: '2rem',
    width: '100%',
    maxWidth: 440,
  },
  logo: {
    fontSize: 22,
    fontWeight: 500,
    marginBottom: '1rem',
    color: '#1a1a1a',
  },
  title: {
    fontSize: 20,
    fontWeight: 500,
    marginBottom: '1.25rem',
    color: '#1a1a1a',
  },
  roleGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: 8,
    marginBottom: '1.25rem',
  },
  roleCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    padding: '10px 8px',
    border: '0.5px solid #e0ddd6',
    borderRadius: 10,
    background: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'border-color 0.15s',
  },
  roleCardActive: {
    border: '1.5px solid #534AB7',
    background: '#EEEDFE',
  },
  roleLabel: {
    fontSize: 12,
    fontWeight: 500,
    color: '#1a1a1a',
  },
  roleDesc: {
    fontSize: 11,
    color: '#888',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: 5 },
  label: { fontSize: 13, fontWeight: 500, color: '#3d3d3a' },
  input: {
    padding: '9px 12px',
    border: '0.5px solid #d3d1c7',
    borderRadius: 8,
    fontSize: 14,
    outline: 'none',
    background: '#fff',
    color: '#1a1a1a',
  },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
  },
  notice: {
    background: '#FAEEDA',
    color: '#633806',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
  },
  btn: {
    padding: '11px',
    background: '#534AB7',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  footer: { textAlign: 'center', marginTop: '1.25rem', fontSize: 13, color: '#888' },
  link: { color: '#534AB7', textDecoration: 'none', fontWeight: 500 },
};