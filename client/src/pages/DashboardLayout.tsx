import { useAuth } from '../contexts/AuthContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const links =
    user?.role === 'company_hr'
      ? [
          { to: '/company/dashboard', label: 'Dashboard' },
          { to: '/company/jobs', label: 'Jobs' },
          { to: '/company/applicants', label: 'Applicants' },
        ]
      : user?.role === 'college_admin'
        ? [
            { to: '/college/dashboard', label: 'Dashboard' },
            { to: '/college/drives', label: 'Drives' },
          ]
        : user?.role === 'candidate'
          ? [
              { to: '/candidate/dashboard', label: 'Dashboard' },
              { to: '/candidate/applications', label: 'My applications' },
            ]
          : [{ to: '/admin/dashboard', label: 'Dashboard' }];

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>HireFlow</div>
        {user ? (
          <>
            <div style={styles.userBlock}>
              <div style={styles.userName}>{user.name}</div>
              <div style={styles.userRole}>{user.role}</div>
            </div>
            <nav style={styles.nav}>
              {links.map((l) => {
                const active = location.pathname.startsWith(l.to);
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    style={{
                      ...styles.navLink,
                      ...(active ? styles.navLinkActive : {}),
                    }}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </nav>
            <button
              style={styles.logoutBtn}
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <div style={styles.userBlock}>
              <div style={styles.userName}>Not signed in</div>
              <div style={styles.userRole}>Guest</div>
            </div>
            <nav style={styles.nav}>
              <Link to="/login" style={styles.navLink}>
                Login
              </Link>
              <Link to="/register" style={styles.navLink}>
                Register
              </Link>
            </nav>
          </>
        )}
      </aside>
      <main style={styles.main}>{children}</main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    background: '#f8f7f4',
  },
  sidebar: {
    width: 220,
    padding: '1.5rem 1rem',
    borderRight: '0.5px solid #e0ddd6',
    background: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  logo: {
    fontSize: 20,
    fontWeight: 600,
    color: '#534AB7',
  },
  userBlock: {
    padding: '0.75rem',
    borderRadius: 12,
    background: '#f3f2ff',
  },
  userName: {
    fontSize: 14,
    fontWeight: 500,
    color: '#1a1a1a',
  },
  userRole: {
    fontSize: 12,
    color: '#77756b',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  navLink: {
    padding: '8px 10px',
    borderRadius: 10,
    textDecoration: 'none',
    color: '#1a1a1a',
    fontSize: 13,
    border: '0.5px solid transparent',
  },
  navLinkActive: {
    background: '#EEEDFE',
    borderColor: '#CFCBFF',
    color: '#534AB7',
    fontWeight: 500,
  },
  logoutBtn: {
    marginTop: 'auto',
    padding: '0.6rem 0.9rem',
    borderRadius: 8,
    border: '0.5px solid #e0ddd6',
    background: '#fff',
    cursor: 'pointer',
    fontSize: 13,
  },
  main: {
    flex: 1,
    padding: '1.5rem',
  },
};

