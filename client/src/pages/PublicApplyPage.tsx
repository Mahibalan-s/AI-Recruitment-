import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../lib/api';

interface Job {
  title: string;
  description: string;
  companyName: string;
  requirements?: {
    skills?: string[];
    location?: string;
  };
  applicationForm?: { fields: { name: string; label: string; type: string; required?: boolean }[] };
  status: string;
}

export default function PublicApplyPage() {
  const { slug } = useParams();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/jobs/public/${slug}`);
        setJob(res.data.data);
      } catch (e: any) {
        setError(e.response?.data?.message || 'Job not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  const handleExtraChange = (nameKey: string, value: string) => {
    setExtraValues((prev) => ({ ...prev, [nameKey]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile || !slug) return;
    setSubmitting(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('file', resumeFile);
      const uploadRes = await api.post('/upload/resume-public', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const { url, filename } = uploadRes.data.data;

      await api.post(`/applications/apply/${slug}`, {
        candidateName: name,
        candidateEmail: email,
        candidatePhone: phone,
        resumeUrl: url,
        resumeFilename: filename,
        formData: extraValues,
      });
      setSuccess(true);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={styles.page}>Loading job...</div>;
  if (error) return <div style={styles.page}>{error}</div>;
  if (!job) return <div style={styles.page}>Job not found.</div>;

  if (job.status === 'closed') {
    return <div style={styles.page}>This job is no longer accepting applications.</div>;
  }

  if (success) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <h2 style={styles.title}>Application submitted!</h2>
          <p style={styles.text}>We&apos;ll be in touch with next steps.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>{job.title}</h1>
        <p style={styles.subtitle}>{job.companyName}</p>
        <p style={styles.text}>{job.description}</p>
        {job.requirements?.skills && job.requirements.skills.length > 0 && (
          <div style={{ marginTop: '0.5rem' }}>
            <strong style={{ fontSize: 13 }}>Skills:</strong>{' '}
            {job.requirements.skills.join(', ')}
          </div>
        )}
      </div>

      <div style={{ ...styles.card, marginTop: '1rem' }}>
        <h2 style={styles.sectionTitle}>Apply for this job</h2>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Full name</label>
            <input
              style={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              style={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Phone</label>
            <input
              style={styles.input}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Resume (PDF)</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              required
            />
          </div>

          {job.applicationForm?.fields?.map((f) => (
            <div key={f.name} style={styles.field}>
              <label style={styles.label}>{f.label}</label>
              <input
                style={styles.input}
                type={f.type === 'url' ? 'url' : f.type === 'number' ? 'number' : 'text'}
                required={!!f.required}
                value={extraValues[f.name] || ''}
                onChange={(e) => handleExtraChange(f.name, e.target.value)}
              />
            </div>
          ))}

          {error && <div style={styles.error}>{error}</div>}

          <button
            type="submit"
            disabled={submitting}
            style={{ ...styles.primaryBtn, ...(submitting ? styles.btnDisabled : {}) }}
          >
            {submitting ? 'Submitting...' : 'Submit application'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: '#f8f7f4',
    padding: '2rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 720,
    background: '#ffffff',
    borderRadius: 12,
    border: '0.5px solid #e0ddd6',
    padding: '1.5rem',
  },
  title: { fontSize: 22, fontWeight: 500, marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#77756b', marginBottom: '0.5rem' },
  text: { fontSize: 14, color: '#3d3d3a' },
  sectionTitle: { fontSize: 18, fontWeight: 500, marginBottom: '0.75rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  field: { display: 'flex', flexDirection: 'column', gap: 4 },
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
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
  },
  primaryBtn: {
    marginTop: '0.5rem',
    padding: '10px 12px',
    background: '#534AB7',
    color: '#fff',
    borderRadius: 8,
    border: 'none',
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
};

