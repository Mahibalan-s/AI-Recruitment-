import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import api from '../../lib/api';

interface UploadItem {
  file: File;
  name: string;
  size: number;
}

export default function CollegeDriveUploadPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [files, setFiles] = useState<UploadItem[]>([]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };
  const [uploading, setUploading] = useState(false);
  const [summary, setSummary] = useState<{ uploaded: number; failed: number } | null>(null);
  const [error, setError] = useState('');

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    const items: UploadItem[] = [];
    for (let i = 0; i < list.length; i++) {
      const f = list.item(i)!;
      items.push({ file: f, name: f.name, size: f.size });
    }
    setFiles(items);
  };

  const handleUpload = async () => {
    if (!id || files.length === 0) return;
    setUploading(true);
    setError('');
    setSummary(null);
    try {
      const form = new FormData();
      files.forEach((f) => form.append('files', f.file));
      const res = await api.post(`/drives/${id}/upload-resumes`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSummary(res.data.data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <div style={styles.header}>
        <h2 style={styles.title}>Bulk upload resumes</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
      <div style={styles.dropZone}>
        <input type="file" multiple accept="application/pdf" onChange={onFileChange} />
        <p style={styles.dropText}>Select multiple PDF resumes to upload.</p>
      </div>
      <ul style={styles.list}>
        {files.map((f) => (
          <li key={f.name} style={styles.listItem}>
            {f.name} ({(f.size / 1024).toFixed(1)} KB)
          </li>
        ))}
      </ul>
      {error && <div style={styles.error}>{error}</div>}
      {summary && (
        <div style={styles.notice}>
          {summary.uploaded} resumes uploaded, {summary.failed} failed.
        </div>
      )}
      <button
        disabled={uploading || files.length === 0}
        style={{ ...styles.primaryBtn, ...(uploading ? styles.btnDisabled : {}) }}
        onClick={handleUpload}
      >
        {uploading ? 'Uploading...' : 'Start upload'}
      </button>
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
  dropZone: {
    border: '0.5px dashed #d3d1c7',
    borderRadius: 16,
    padding: '1.5rem',
    background: '#f8f7f4',
    textAlign: 'center',
    marginBottom: '0.75rem',
    color: '#333',
  },
  dropText: { fontSize: 13, color: '#555' },
  list: { listStyle: 'none', padding: 0, margin: '0.5rem 0 1rem' },
  listItem: { fontSize: 13, padding: '2px 0', color: '#333' },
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
  notice: {
    background: '#FAEEDA',
    color: '#633806',
    borderRadius: 8,
    padding: '10px 12px',
    fontSize: 13,
    marginBottom: '0.75rem',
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
  },
  btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
};

