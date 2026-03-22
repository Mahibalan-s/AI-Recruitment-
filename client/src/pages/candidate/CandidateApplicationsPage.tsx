import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface Application {
  _id: string;
  jobTitle: string;
  companyName: string;
  createdAt: string;
  status: string;
}

export default function CandidateApplicationsPage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/applications/my');
        setApps(res.data.data || []);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load applications');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div>Loading applications...</div>;

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>My applications</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
      {error && <div style={styles.error}>{error}</div>}
      <div style={styles.list}>
        {apps.map((a) => (
          <div key={a._id} style={styles.card}>
            <div style={styles.rowTop}>
              <div>
                <div style={styles.job}>{a.jobTitle}</div>
                <div style={styles.company}>{a.companyName}</div>
              </div>
              <span style={styles.badge}>{a.status}</span>
            </div>
            <div style={styles.rowBottom}>
              <span>Applied: {new Date(a.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  title: { fontSize: 20, fontWeight: 500, color: '#333' },
  list: { display: 'flex', flexDirection: 'column', gap: 8 },
  card: {
    background: '#ffffff',
    borderRadius: 12,
    border: '0.5px solid #e0ddd6',
    padding: '0.9rem',
    fontSize: 13,
  },
  rowTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  job: { fontSize: 14, fontWeight: 500, color: '#333' },
  company: { fontSize: 12, color: '#666' },
  rowBottom: { marginTop: 4, fontSize: 12, color: '#666' },
  badge: {
    padding: '2px 8px',
    borderRadius: 12,
    background: '#EEEDFE',
    color: '#534AB7',
    fontSize: 11,
    textTransform: 'capitalize',
  },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
    marginBottom: '0.75rem',
  },
  logoutBtn: {
    padding: '8px 12px',
    background: '#d9534f',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer',
  },
};

