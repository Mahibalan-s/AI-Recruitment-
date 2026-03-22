import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface JobOption {
  _id: string;
  title: string;
}

interface Application {
  _id: string;
  candidateName: string;
  candidateEmail: string;
  status: string;
  createdAt: string;
  resumeUrl: string;
  aiScore?: number | null;
}

export default function CompanyApplicantsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialJobId = (location.state as any)?.jobId || '';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [apps, setApps] = useState<Application[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | string>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await api.get('/jobs');
        setJobs(res.data.data || []);
        if (!initialJobId && res.data.data?.[0]?._id) {
          setSelectedJobId(res.data.data[0]._id);
        }
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load jobs');
      }
    };
    loadJobs();
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/applications/job/${selectedJobId}`);
        setApps(res.data.data || []);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load applicants');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedJobId]);

  const filtered = statusFilter === 'all' ? apps : apps.filter((a) => a.status === statusFilter);

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>Applicants</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
      <div style={styles.controls}>
        <select
          style={styles.select}
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
        >
          <option value="">Select job</option>
          {jobs.map((j) => (
            <option key={j._id} value={j._id}>
              {j.title}
            </option>
          ))}
        </select>
        <div style={styles.tabs}>
          {['all', 'applied', 'shortlisted', 'test_invited', 'final_round'].map((s) => (
            <button
              key={s}
              style={{
                ...styles.tab,
                ...(statusFilter === s ? styles.tabActive : {}),
              }}
              onClick={() => setStatusFilter(s as any)}
            >
              {s === 'all' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>
      {error && <div style={styles.error}>{error}</div>}
      {loading ? (
        <div>Loading applicants...</div>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Applied</th>
              <th style={styles.th}>Resume</th>
              <th style={styles.th}>AI score</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => (
              <tr key={a._id}>
                <td style={styles.td}>{a.candidateName}</td>
                <td style={styles.td}>{a.candidateEmail}</td>
                <td style={styles.td}>
                  <span style={styles.statusBadge}>{a.status}</span>
                </td>
                <td style={styles.td}>{new Date(a.createdAt).toLocaleDateString()}</td>
                <td style={styles.td}>
                  <a href={a.resumeUrl} target="_blank" rel="noreferrer">
                    View resume
                  </a>
                </td>
                <td style={styles.td}>{a.aiScore ?? 'Pending'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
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
  logoutBtn: {
    padding: '8px 12px',
    background: '#d9534f',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer',
  },
  controls: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
    gap: 8,
  },
  select: {
    padding: '7px 10px',
    borderRadius: 8,
    border: '0.5px solid #d3d1c7',
    fontSize: 13,
    background: '#fff',
    color: '#333',
  },
  tabs: { display: 'flex', gap: 6 },
  tab: {
    padding: '6px 10px',
    borderRadius: 999,
    border: '0.5px solid #e0ddd6',
    background: '#f8f7f4',
    fontSize: 12,
    cursor: 'pointer',
  },
  tabActive: {
    background: '#534AB7',
    color: '#fff',
    borderColor: '#534AB7',
  },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
    marginBottom: '0.75rem',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    background: '#ffffff',
    borderRadius: 12,
    border: '0.5px solid #e0ddd6',
    overflow: 'hidden',
    fontSize: 13,
  },
  th: {
    textAlign: 'left',
    padding: '8px 10px',
    borderBottom: '0.5px solid #e0ddd6',
    background: '#f8f7f4',
    color: '#333',
    fontWeight: 500,
  },
  td: {
    padding: '8px 10px',
    borderBottom: '0.5px solid #f1f0ea',
    color: '#333',
  },
  statusBadge: {
    padding: '2px 8px',
    borderRadius: 12,
    background: '#EEEDFE',
    color: '#534AB7',
    fontSize: 11,
    textTransform: 'capitalize',
  },
};

