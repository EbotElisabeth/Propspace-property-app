import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          PropSpace
        </Link>

        <nav className="navbar-links">
          <Link to="/">Browse</Link>
          {isAuthenticated && <Link to="/dashboard">My Listings</Link>}
          {isAuthenticated && <Link to="/properties/new">Add Listing</Link>}
          {isAuthenticated && <Link to="/profile">Profile</Link>}
        </nav>

        <div className="navbar-auth">
          {isAuthenticated ? (
            <>
              <span className="navbar-user">Hi, {user.username}</span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
