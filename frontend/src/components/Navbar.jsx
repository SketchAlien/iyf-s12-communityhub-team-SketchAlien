import { NavLink, Link} from 'react-router-dom';
import './styles.css';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-links">
        <NavLink to="/" className="navbar-link" end>
          Home
        </NavLink>
        <NavLink to="/listings" className="navbar-link">
          Listings
        </NavLink>
        <NavLink to="/comments" className="navbar-link">
          Comments
        </NavLink>
        <NavLink to="/profile" className="navbar-link">
          Profile
        </NavLink>
        <NavLink to="/login" className="navbar-link">
          Login
        </NavLink>
        <Link to="/register" className="navbar-btn">
          Register
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;