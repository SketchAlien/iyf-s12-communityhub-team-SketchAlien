import './Navbar.css';

function Navbar() {
  return (
    <nav>
      <a href="/">Home</a> |{' '}
      <a href="/register">Register</a> |{' '}
      <a href="/login">Login</a> |{' '}
      <a href="/profile">Profile</a> |{' '}
      <a href="/listings">Listings</a>
    </nav>
  );
}

export default Navbar;