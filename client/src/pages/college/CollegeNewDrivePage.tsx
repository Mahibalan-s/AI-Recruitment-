import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface Job {
  _id: string;
  title: string;
  status: string;
}

export default function CollegeNewDrivePage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [jobId, setJobId] = useState('');
  const [name, setName] = useState('');
  const [coordinatorName, setCoordinatorName] = useState('');
  const [coordinatorEmail, setCoordinatorEmail] = useState('');
  const [driveDate, setDriveDate] = useState('');
  const [minCGPA, setMinCGPA] = useState(0);
  const [branchesInput, setBranchesInput] = useState('');
  const [allowedBranches, setAllowedBranches] = useState<string[]>([]);
  const [maxBacklogs, setMaxBacklogs] = useState(0);
  const [graduationYear, setGraduationYear] = useState(new Date().getFullYear());
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await api.get('/jobs');
        const active = (res.data.data || []).filter((j: Job) => j.status === 'active');
        setJobs(active);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load jobs');
      }
    };
    loadJobs();
  }, []);

  const addBranch = () => {
    if (!branchesInput.trim()) return;
    setAllowedBranches((prev) => [...prev, branchesInput.trim()]);
    setBranchesInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/drives', {
        jobId,
        name,
        coordinatorName,
        coordinatorEmail,
        driveDate,
        eligibilityCriteria: {
          minCGPA: Number(minCGPA),
          allowedBranches,
          maxBacklogs: Number(maxBacklogs),
          graduationYear: Number(graduationYear),
        },
      });
      navigate('/college/drives');
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to create drive');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={styles.header}>
        <h2 style={styles.title}>Create new campus drive</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
      <form onSubmit={handleSubmit} style={{ ...styles.form, marginTop: '1rem' }}>
        <div style={styles.section}>
          <div style={styles.field}>
            <label style={styles.label}>Linked job</label>
            <select
              style={styles.input}
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
              required
            >
              <option value="">Select job</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Drive name</label>
            <input
              style={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Coordinator name</label>
              <input
                style={styles.input}
                value={coordinatorName}
                onChange={(e) => setCoordinatorName(e.target.value)}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Coordinator email</label>
              <input
                style={styles.input}
                value={coordinatorEmail}
                onChange={(e) => setCoordinatorEmail(e.target.value)}
              />
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Drive date</label>
            <input
              type="date"
              style={styles.input}
              value={driveDate}
              onChange={(e) => setDriveDate(e.target.value)}
            />
          </div>
        </div>

        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Eligibility</h3>
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Min CGPA</label>
              <input
                type="number"
                style={styles.input}
                value={minCGPA}
                onChange={(e) => setMinCGPA(Number(e.target.value))}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Max backlogs</label>
              <input
                type="number"
                style={styles.input}
                value={maxBacklogs}
                onChange={(e) => setMaxBacklogs(Number(e.target.value))}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Graduation year</label>
              <input
                type="number"
                style={styles.input}
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
              />
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Allowed branches</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                style={{ ...styles.input, flex: 1 }}
                value={branchesInput}
                onChange={(e) => setBranchesInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addBranch();
                  }
                }}
                placeholder="CSE, IT, ECE..."
              />
              <button type="button" style={styles.addBtn} onClick={addBranch}>
                Add
              </button>
            </div>
            <div style={styles.chipRow}>
              {allowedBranches.map((b) => (
                <span key={b} style={styles.chip}>
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button
          type="submit"
          disabled={loading}
          style={{ ...styles.primaryBtn, ...(loading ? styles.btnDisabled : {}) }}
        >
          {loading ? 'Creating...' : 'Create drive'}
        </button>
      </form>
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
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  section: {
    background: '#ffffff',
    borderRadius: 12,
    border: '0.5px solid #e0ddd6',
    padding: '1rem',
  },
  sectionTitle: { fontSize: 15, fontWeight: 500, marginBottom: 8, color: '#333' },
  field: { display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 },
  label: { fontSize: 13, fontWeight: 500, color: '#333' },
  input: {
    padding: '8px 10px',
    borderRadius: 8,
    border: '0.5px solid #d3d1c7',
    fontSize: 13,
    background: '#fff',
    color: '#333',
    fontFamily: 'inherit',
  },
  row: {
    display: 'flex',
    gap: 8,
  },
  addBtn: {
    padding: '8px 10px',
    borderRadius: 8,
    border: '0.5px solid #e0ddd6',
    background: '#f8f7f4',
    fontSize: 12,
    cursor: 'pointer',
  },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  chip: {
    padding: '3px 8px',
    borderRadius: 999,
    background: '#EEEDFE',
    color: '#534AB7',
    fontSize: 11,
  },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
  },
  primaryBtn: {
    padding: '10px 12px',
    background: '#534AB7',
    color: '#fff',
    borderRadius: 8,
    border: 'none',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
    alignSelf: 'flex-end',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
};

