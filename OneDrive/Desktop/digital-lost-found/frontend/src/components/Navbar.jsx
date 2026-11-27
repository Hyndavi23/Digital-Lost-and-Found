import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <NavLink to="/" className="brand">
        <span className="brand-mark">LF</span>
        Digital Lost & Found
      </NavLink>
      <nav className="nav-links">
        <NavLink to="/search">Search</NavLink>
        <NavLink to="/report/lost">Report lost</NavLink>
        <NavLink to="/report/found">Report found</NavLink>
        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register" className="btn btn-primary">
              Join campus
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
