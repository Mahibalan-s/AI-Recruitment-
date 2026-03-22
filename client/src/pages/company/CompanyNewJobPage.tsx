import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';

interface ExtraField {
  label: string;
  type: 'text' | 'url' | 'number';
}

export default function CompanyNewJobPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [description, setDescription] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [minExp, setMinExp] = useState(0);
  const [education, setEducation] = useState('');
  const [location, setLocation] = useState('');
  const [salaryMin, setSalaryMin] = useState(0);
  const [salaryMax, setSalaryMax] = useState(0);
  const [currency, setCurrency] = useState('USD');
  const [type, setType] = useState<'campus' | 'off_campus' | 'both'>('both');
  const [deadline, setDeadline] = useState('');
  const [extraFields, setExtraFields] = useState<ExtraField[]>([]);
  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldType, setFieldType] = useState<'text' | 'url' | 'number'>('text');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [publicLink, setPublicLink] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(publicLink);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const addSkill = () => {
    if (!skillsInput.trim()) return;
    setSkills((prev) => [...prev, skillsInput.trim()]);
    setSkillsInput('');
  };

  const removeSkill = (s: string) => {
    setSkills((prev) => prev.filter((x) => x !== s));
  };

  const addExtraField = () => {
    if (!fieldLabel.trim() || extraFields.length >= 5) return;
    setExtraFields((prev) => [...prev, { label: fieldLabel.trim(), type: fieldType }]);
    setFieldLabel('');
    setFieldType('text');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate required fields
    if (!title.trim()) {
      setError('Job title is required');
      return;
    }
    if (!description.trim()) {
      setError('Job description is required');
      return;
    }
    if (!deadline) {
      setError('Application deadline is required');
      return;
    }
    if (!education.trim()) {
      setError('Education requirement is required');
      return;
    }

    setLoading(true);
    try {
      const applicationFormFields = extraFields.map((f) => ({
        name: f.label.toLowerCase().replace(/\s+/g, '_'),
        label: f.label,
        type: f.type,
        required: false,
      }));

      const payload = {
        title,
        description,
        requirements: {
          skills,
          minExperience: Number(minExp),
          education,
          location,
          salaryRange: {
            min: Number(salaryMin),
            max: Number(salaryMax),
            currency,
          },
        },
        applicationForm: { fields: applicationFormFields },
        type,
        applicationDeadline: deadline,
      };

      console.log('Submitting job with payload:', payload);
      const res = await api.post('/jobs', payload);
      console.log('Response:', res);

      if (!res.data || !res.data.data) {
        throw new Error('Invalid response from server');
      }

      const job = res.data.data;
      
      if (!job.publicSlug) {
        throw new Error('Job slug not generated');
      }

      const slug = job.publicSlug;
      const url = `${window.location.origin}/apply/${slug}`;
      setPublicLink(url);
      setJobTitle(job.title || title);
      
      console.log('Job created successfully with slug:', slug);
    } catch (e: any) {
      console.error('Job creation error:', e);
      const errorMsg = e.response?.data?.message || e.message || 'Failed to create job. Please try again.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <h2 style={styles.title}>Post new job</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      {publicLink ? (
        <div style={styles.successContainer}>
          <div style={styles.successIcon}>✓</div>
          <h2 style={styles.successTitle}>Job Posted Successfully!</h2>
          <p style={styles.successText}>
            Your job "<strong>{jobTitle}</strong>" has been created and is ready for candidates to apply.
          </p>

          <div style={styles.linkSection}>
            <p style={styles.linkLabel}>Share this public application link with candidates:</p>
            <div style={styles.linkBox}>
              <input
                type="text"
                value={publicLink}
                readOnly
                style={styles.linkInput}
              />
              <button style={styles.copyBtn} onClick={copyToClipboard}>
                {copySuccess ? '✓ Copied!' : 'Copy Link'}
              </button>
            </div>
            <p style={styles.linkHint}>Candidates can use this link to apply directly without logging in</p>
          </div>

          <div style={styles.actions}>
            <button style={styles.primaryBtn} onClick={() => navigate('/company/jobs')}>
              View All Jobs
            </button>
            <button style={styles.secondaryBtn} onClick={() => window.open(publicLink, '_blank')}>
              Preview Application
            </button>
            <button
              style={{ ...styles.secondaryBtn, background: '#EEEDFE', color: '#534AB7' }}
              onClick={() => {
                setPublicLink('');
                setJobTitle('');
              }}
            >
              Create Another Job
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.errorAlert}>{error}</div>}
          
          <div style={styles.infoBox}>
            <strong>ℹ️ Required fields marked with *</strong>
            <p style={{ margin: '8px 0 0 0', fontSize: 12 }}>After creating the job, you'll get a public link to share with candidates</p>
          </div>

          <section style={styles.section}>
          <h3 style={styles.sectionTitle}>Job details</h3>
          <div style={styles.field}>
            <label style={styles.label}>Job title *</label>
            <input
              style={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Job description *</label>
            <textarea
              style={{ ...styles.input, minHeight: 100, resize: 'vertical' }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
        </section>

        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>Requirements</h3>
          <div style={styles.field}>
            <label style={styles.label}>Required skills</label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                style={{ ...styles.input, flex: 1 }}
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Type a skill and press Enter"
              />
              <button type="button" style={styles.chipAddBtn} onClick={addSkill}>
                Add
              </button>
            </div>
            <div style={styles.chipRow}>
              {skills.map((s) => (
                <span key={s} style={styles.chip} onClick={() => removeSkill(s)}>
                  {s} ✕
                </span>
              ))}
            </div>
          </div>
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Min experience (years)</label>
              <input
                type="number"
                style={styles.input}
                value={minExp}
                onChange={(e) => setMinExp(Number(e.target.value))}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Education required *</label>
              <input
                style={styles.input}
                value={education}
                onChange={(e) => setEducation(e.target.value)}
              />
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Location</label>
            <input
              style={styles.input}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Salary min</label>
              <input
                type="number"
                style={styles.input}
                value={salaryMin}
                onChange={(e) => setSalaryMin(Number(e.target.value))}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Salary max</label>
              <input
                type="number"
                style={styles.input}
                value={salaryMax}
                onChange={(e) => setSalaryMax(Number(e.target.value))}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Currency</label>
              <input
                style={styles.input}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </div>
          </div>
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Job type</label>
              <select
                style={styles.input}
                value={type}
                onChange={(e) => setType(e.target.value as any)}
              >
                <option value="campus">Campus</option>
                <option value="off_campus">Off-campus</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Application deadline *</label>
              <input
                type="date"
                style={styles.input}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
              />
            </div>
          </div>
        </section>

        <section style={styles.section}>
          <h3 style={styles.sectionTitle}>Extra application fields</h3>
          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 2 }}>
              <label style={styles.label}>Field label</label>
              <input
                style={styles.input}
                value={fieldLabel}
                onChange={(e) => setFieldLabel(e.target.value)}
                placeholder="Portfolio URL, GitHub, etc."
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Type</label>
              <select
                style={styles.input}
                value={fieldType}
                onChange={(e) => setFieldType(e.target.value as any)}
              >
                <option value="text">Text</option>
                <option value="url">URL</option>
                <option value="number">Number</option>
              </select>
            </div>
            <div style={{ ...styles.field, alignSelf: 'flex-end' }}>
              <button type="button" style={styles.chipAddBtn} onClick={addExtraField}>
                Add
              </button>
            </div>
          </div>
          <div style={styles.chipRow}>
            {extraFields.map((f, idx) => (
              <span key={idx} style={styles.chip}>
                {f.label} ({f.type})
              </span>
            ))}
          </div>
        </section>

        <button
          type="submit"
          disabled={loading}
          style={{ ...styles.primaryBtn, ...(loading ? styles.btnDisabled : {}) }}
        >
          {loading ? 'Creating...' : 'Create job'}
        </button>
        </form>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  successContainer: {
    maxWidth: 600,
    margin: '2rem auto',
    padding: '2rem',
    background: '#D1FAE5',
    borderRadius: 12,
    textAlign: 'center',
    border: '2px solid #10b981',
  },
  successIcon: {
    fontSize: 60,
    color: '#10b981',
    marginBottom: '1rem',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 600,
    color: '#065F46',
    marginBottom: '0.5rem',
  },
  successText: {
    fontSize: 14,
    color: '#047857',
    marginBottom: '1.5rem',
    lineHeight: 1.6,
  },
  linkSection: {
    background: '#fff',
    padding: '1.5rem',
    borderRadius: 8,
    marginBottom: '1.5rem',
    textAlign: 'left',
  },
  linkLabel: {
    fontSize: 13,
    fontWeight: 500,
    color: '#333',
    marginBottom: '0.75rem',
    display: 'block',
  },
  linkBox: {
    display: 'flex',
    gap: 8,
    marginBottom: '0.75rem',
  },
  linkInput: {
    flex: 1,
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d3d1c7',
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333',
    background: '#f9f9f9',
  },
  copyBtn: {
    padding: '10px 16px',
    background: '#10b981',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  linkHint: {
    fontSize: 12,
    color: '#666',
    margin: 0,
  },
  actions: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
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
  wrapper: { maxWidth: 760, margin: '0 auto' },
  title: { fontSize: 20, fontWeight: 500, marginBottom: '1rem' },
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
    alignItems: 'flex-start',
  },
  chipRow: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  chip: {
    padding: '3px 8px',
    borderRadius: 999,
    background: '#EEEDFE',
    color: '#534AB7',
    fontSize: 11,
    cursor: 'pointer',
  },
  chipAddBtn: {
    padding: '8px 10px',
    borderRadius: 8,
    border: '0.5px solid #e0ddd6',
    background: '#f8f7f4',
    fontSize: 12,
    cursor: 'pointer',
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
  secondaryBtn: {
    padding: '10px 16px',
    background: '#f0f0f0',
    color: '#333',
    border: '1px solid #d3d1c7',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 500,
    cursor: 'pointer',
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  error: {
    background: '#FCEBEB',
    color: '#791F1F',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
  },
  errorAlert: {
    background: '#FEE2E2',
    border: '2px solid #EF4444',
    color: '#991B1B',
    borderRadius: 8,
    padding: '14px 16px',
    fontSize: 14,
    marginBottom: '1.5rem',
    fontWeight: 500,
  },
  infoBox: {
    background: '#DBEAFE',
    border: '1px solid #93C5FD',
    color: '#1E40AF',
    borderRadius: 8,
    padding: '12px 14px',
    fontSize: 13,
    marginBottom: '1.5rem',
    fontWeight: 500,
  },
  notice: {
    background: '#D1FAE5',
    color: '#065F46',
    borderRadius: 8,
    padding: '16px 12px',
    fontSize: 13,
    marginBottom: '1rem',
    wordBreak: 'break-all',
    fontWeight: 500,
  },
};

