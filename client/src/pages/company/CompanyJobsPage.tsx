import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface Job {
  _id: string;
  title: string;
  status: 'draft' | 'active' | 'closed';
  totalApplications: number;
  createdAt: string;
  publicSlug: string;
}

export default function CompanyJobsPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);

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
        const res = await api.get('/jobs');
        setJobs(res.data.data || []);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleShare = (slug: string) => {
    const url = `${window.location.origin}/apply/${slug}`;
    navigator.clipboard.writeText(url);
    alert('Public link copied to clipboard');
  };

  if (loading) return <div>Loading jobs...</div>;

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>Jobs</h2>
        <div style={styles.actions}>
          <button style={styles.primaryBtn} onClick={() => navigate('/company/jobs/new')}>
            Post new job
          </button>
          <button style={styles.logoutBtn} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      {error && <div style={styles.error}>{error}</div>}
      <div style={styles.grid}>
        {jobs.map((job) => (
          <div key={job._id} style={styles.card}>
            <div style={styles.cardHeader}>
              <div style={styles.jobTitle}>{job.title}</div>
              <span style={{ ...styles.badge, ...badgeStyles[job.status] }}>{job.status}</span>
            </div>
            <div style={styles.metaRow}>
              <span>{job.totalApplications} applications</span>
              <span>{new Date(job.createdAt).toLocaleDateString()}</span>
            </div>
            <div style={styles.actions}>
              <button
                style={styles.secondaryBtn}
                onClick={() => navigate('/company/applicants', { state: { jobId: job._id } })}
              >
                View applicants
              </button>
              <button
                style={{ ...styles.secondaryBtn, ...styles.shortlistBtn }}
                onClick={() => navigate('/company/shortlist', { state: { jobId: job._id } })}
              >
                AI Shortlist
              </button>
              <button style={styles.secondaryBtn} onClick={() => handleShare(job.publicSlug)}>
                Share link
              </button>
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
  title: {
    fontSize: 20,
    fontWeight: 500,
    color: '#333',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  primaryBtn: {
    padding: '8px 12px',
    background: '#534AB7',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer',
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
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobTitle: { fontSize: 15, fontWeight: 500, color: '#333' },
  badge: {
    padding: '2px 8px',
    borderRadius: 12,
    fontSize: 11,
    textTransform: 'capitalize',
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: 12,
    color: '#77756b',
  },
  actions: {
    display: 'flex',
    gap: 8,
    marginTop: 8,
  },
  secondaryBtn: {
    flex: 1,
    padding: '7px 8px',
    borderRadius: 8,
    border: '0.5px solid #e0ddd6',
    background: '#f8f7f4',
    fontSize: 12,
    cursor: 'pointer',
  },
  shortlistBtn: {
    background: '#EEEDFE',
    color: '#534AB7',
    fontWeight: 500,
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
};

const badgeStyles: Record<string, React.CSSProperties> = {
  active: { background: '#EAF3DE', color: '#27500A' },
  draft: { background: '#FAEEDA', color: '#633806' },
  closed: { background: '#FCEBEB', color: '#791F1F' },
};

