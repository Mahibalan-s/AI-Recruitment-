export function AdminDashboard() {
  return <div style={styles.card}>Super Admin dashboard (approval flows TBD).</div>;
}

export function CollegeDashboard() {
  return <div style={styles.card}>College dashboard overview.</div>;
}

export function CompanyDashboard() {
  return <div style={styles.card}>Company dashboard overview.</div>;
}

export function CandidateDashboard() {
  return <div style={styles.card}>Candidate dashboard overview.</div>;
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: '#ffffff',
    borderRadius: 12,
    border: '0.5px solid #e0ddd6',
    padding: '1.5rem',
    fontSize: 14,
  },
};

