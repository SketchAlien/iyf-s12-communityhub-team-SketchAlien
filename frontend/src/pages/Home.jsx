import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <main style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <h1>RENTSMART</h1>
      <p>Find rentals, connect with landlords, and explore community listings.</p>
      <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
        <Link to="/listings">Browse Listings</Link>
        <Link to="/register">Get Started</Link>
      </div>
    </main>
  );
}