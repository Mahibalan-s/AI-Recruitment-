import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface Candidate {
  _id: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  matchScore: number;
  scoreBreakdown: {
    skills: number;
    experience: number;
    education: number;
  };
  matchedSkills: string[];
  resumeUrl: string;
  status: string;
}

interface Job {
  _id: string;
  title: string;
}

export default function CompanyShortlistPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialJobId = (location.state as any)?.jobId || '';
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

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
        const res = await api.get(`/applications/job/${selectedJobId}/shortlist`);
        setCandidates(res.data.data || []);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Failed to load shortlist');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedJobId]);

  const getScoreBadgeColor = (score: number) => {
    if (score >= 85) return '#10b981'; // Green
    if (score >= 70) return '#f59e0b'; // Amber
    if (score >= 50) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  return (
    <div>
      <div style={styles.header}>
        <h2 style={styles.title}>AI-Powered Candidate Shortlist</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div style={styles.jobSelector}>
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
        <button
          style={styles.backBtn}
          onClick={() => navigate('/company/applicants', { state: { jobId: selectedJobId } })}
        >
          View All Applicants
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      {loading ? (
        <div style={styles.loading}>Loading candidates...</div>
      ) : (
        <div style={styles.container}>
          {candidates.length === 0 ? (
            <div style={styles.empty}>No candidates found for this job</div>
          ) : (
            <div style={styles.list}>
              {candidates.map((candidate, index) => (
                <div key={candidate._id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <div style={styles.rank}>#{index + 1}</div>
                    <div style={styles.candidateInfo}>
                      <h3 style={styles.name}>{candidate.candidateName}</h3>
                      <p style={styles.email}>{candidate.candidateEmail}</p>
                      <p style={styles.phone}>{candidate.candidatePhone}</p>
                    </div>
                    <div style={styles.scoreSection}>
                      <div
                        style={{
                          ...styles.scoreCircle,
                          backgroundColor: getScoreBadgeColor(candidate.matchScore),
                        }}
                      >
                        <div style={styles.scoreValue}>{candidate.matchScore}</div>
                        <div style={styles.scoreLabel}>Score</div>
                      </div>
                    </div>
                  </div>

                  <div style={styles.breakdown}>
                    <div style={styles.breakdownItem}>
                      <span style={styles.breakdownLabel}>Skills Match:</span>
                      <span style={styles.breakdownValue}>{Math.round(candidate.scoreBreakdown.skills)}%</span>
                      <div style={styles.progressBar}>
                        <div
                          style={{
                            ...styles.progress,
                            width: `${Math.min(candidate.scoreBreakdown.skills, 40)}%`,
                            backgroundColor: '#3b82f6',
                          }}
                        />
                      </div>
                    </div>
                    <div style={styles.breakdownItem}>
                      <span style={styles.breakdownLabel}>Experience Match:</span>
                      <span style={styles.breakdownValue}>{Math.round(candidate.scoreBreakdown.experience)}%</span>
                      <div style={styles.progressBar}>
                        <div
                          style={{
                            ...styles.progress,
                            width: `${Math.min(candidate.scoreBreakdown.experience, 30)}%`,
                            backgroundColor: '#8b5cf6',
                          }}
                        />
                      </div>
                    </div>
                    <div style={styles.breakdownItem}>
                      <span style={styles.breakdownLabel}>Education Match:</span>
                      <span style={styles.breakdownValue}>{Math.round(candidate.scoreBreakdown.education)}%</span>
                      <div style={styles.progressBar}>
                        <div
                          style={{
                            ...styles.progress,
                            width: `${Math.min(candidate.scoreBreakdown.education, 30)}%`,
                            backgroundColor: '#ec4899',
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {candidate.matchedSkills.length > 0 && (
                    <div style={styles.skillsSection}>
                      <strong style={styles.skillsLabel}>Matched Skills:</strong>
                      <div style={styles.skillsTags}>
                        {candidate.matchedSkills.map((skill) => (
                          <span key={skill} style={styles.skillTag}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div style={styles.actions}>
                    <a href={candidate.resumeUrl} target="_blank" rel="noreferrer" style={styles.viewBtn}>
                      View Resume
                    </a>
                    <button style={styles.selectBtn} onClick={() => console.log('Select candidate:', candidate._id)}>
                      Select Candidate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    padding: '1rem',
    background: '#f8f7f4',
    borderRadius: 12,
  },
  title: { fontSize: 24, fontWeight: 600, color: '#1a1a1a' },
  logoutBtn: {
    padding: '8px 12px',
    background: '#d9534f',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 13,
    cursor: 'pointer',
  },
  jobSelector: {
    display: 'flex',
    gap: 12,
    marginBottom: '2rem',
  },
  select: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '0.5px solid #d3d1c7',
    fontSize: 14,
    flex: 1,
    color: '#333',
  },
  backBtn: {
    padding: '10px 16px',
    background: '#f0f0f0',
    border: '1px solid #d3d1c7',
    borderRadius: 8,
    fontSize: 14,
    cursor: 'pointer',
    color: '#333',
  },
  container: { maxWidth: 1200, margin: '0 auto' },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '12px 16px',
    fontSize: 13,
    marginBottom: '1rem',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    fontSize: 16,
    color: '#666',
  },
  empty: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: 16,
    color: '#999',
  },
  list: { display: 'flex', flexDirection: 'column', gap: 16 },
  card: {
    background: '#fff',
    borderRadius: 12,
    border: '1px solid #e0ddd6',
    padding: '1.5rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  },
  cardHeader: {
    display: 'flex',
    gap: 20,
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
  },
  rank: {
    fontSize: 18,
    fontWeight: 700,
    color: '#534AB7',
    minWidth: 40,
  },
  candidateInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: 600, margin: '0 0 4px 0', color: '#1a1a1a' },
  email: { fontSize: 13, color: '#666', margin: '0 0 2px 0' },
  phone: { fontSize: 13, color: '#999', margin: 0 },
  scoreSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#fff',
  },
  scoreValue: { fontSize: 28, fontWeight: 700 },
  scoreLabel: { fontSize: 11, marginTop: 2 },
  breakdown: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 12,
    marginBottom: '1.5rem',
    padding: '1rem',
    background: '#f9f9f9',
    borderRadius: 8,
  },
  breakdownItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  breakdownLabel: { fontSize: 12, fontWeight: 500, color: '#666' },
  breakdownValue: { fontSize: 14, fontWeight: 600, color: '#1a1a1a' },
  progressBar: {
    height: 6,
    background: '#e0ddd6',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 3,
    transition: 'width 0.3s ease',
  },
  skillsSection: {
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #e0ddd6',
  },
  skillsLabel: { fontSize: 13, color: '#666' },
  skillsTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  skillTag: {
    display: 'inline-block',
    padding: '4px 10px',
    background: '#EEEDFE',
    color: '#534AB7',
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 500,
  },
  actions: {
    display: 'flex',
    gap: 10,
  },
  viewBtn: {
    padding: '8px 12px',
    background: '#f0f0f0',
    border: '1px solid #d3d1c7',
    borderRadius: 6,
    fontSize: 13,
    cursor: 'pointer',
    textDecoration: 'none',
    color: '#333',
    display: 'inline-block',
  },
  selectBtn: {
    padding: '8px 16px',
    background: '#534AB7',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    fontSize: 13,
    cursor: 'pointer',
    fontWeight: 500,
  },
};
