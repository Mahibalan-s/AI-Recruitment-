import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface Drive {
  _id: string;
  name: string;
  status: string;
  totalStudentsUploaded: number;
  driveDate: string;
}

export default function CollegeDrivesPage() {
  const navigate = useNavigate();
  const [drives, setDrives] = useState<Drive[]>([]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/drives');
        setDrives(res.data.data || []);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load drives');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div>Loading drives...</div>;

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>Campus drives</h2>
        <div style={styles.actions}>
          <button style={styles.primaryBtn} onClick={() => navigate('/college/drives/new')}>
            Create new drive
          </button>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      {error && <div style={styles.error}>{error}</div>}
      <div style={styles.grid}>
        {drives.map((d) => (
          <div key={d._id} style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.name}>{d.name}</div>
              <span style={styles.badge}>{d.status}</span>
            </div>
            <div style={styles.metaRow}>
              <span>{new Date(d.driveDate).toLocaleDateString()}</span>
              <span>{d.totalStudentsUploaded} students uploaded</span>
            </div>
            <button
              style={styles.secondaryBtn}
              onClick={() => navigate(`/college/drives/${d._id}/upload`)}
            >
              Upload resumes
            </button>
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
  actions: {
    display: 'flex',
    gap: '8px',
  },
  title: { fontSize: 20, fontWeight: 500, color: '#333' },
  primaryBtn: {
    padding: '8px 12px',
    background: '#534AB7',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))',
    gap: 12,
  },
  card: {
    background: '#fff',
    borderRadius: 12,
    border: '0.5px solid #e0ddd6',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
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
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: { fontSize: 15, fontWeight: 500, color: '#333' },
  badge: {
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 11,
    textTransform: 'capitalize',
    background: '#EEEDFE',
    color: '#534AB7',
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
    color: '#77756b',
  },
  secondaryBtn: {
    marginTop: 6,
    padding: '7px 8px',
    borderRadius: 8,
    border: '0.5px solid #e0ddd6',
    background: '#f8f7f4',
    fontSize: 12,
    cursor: 'pointer',
  },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
    marginBottom: '0.75rem',
  },
};

