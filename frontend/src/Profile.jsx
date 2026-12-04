import { useState, useEffect } from 'react';
import './Profile.css';

const DEFAULT_PROFILE = {
  name: 'Ivy - RentSmart User',
  bio: 'House hunter in Nairobi | Looking for a 1-bedroom',
};

function Profile() {
  const [activeTab, setActiveTab] = useState('posts');
  const [editing, setEditing] = useState(false);

  // Issue 2 fix: load from localStorage, fallback to default
  const [name, setName] = useState(() => localStorage.getItem('profile-name') || DEFAULT_PROFILE.name);
  const [bio, setBio] = useState(() => localStorage.getItem('profile-bio') || DEFAULT_PROFILE.bio);

  // Issue 2 fix: persist on change
  useEffect(() => {
    localStorage.setItem('profile-name', name);
    localStorage.setItem('profile-bio', bio);
  }, [name, bio]);

  const handleSave = () => {
    setEditing(false);
    // already saved via useEffect, just confirm
    alert('Profile updated and saved!');
  };

  return (
    <div className="profile-page">
      <nav className="navbar">
        <h2>Community Hub</h2>
        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/posts">Posts</a>
          <a href="/profile" className="active">Profile</a>
        </div>
      </nav>

      <div className="container">
        <div className="profile-card">
          <div className="avatar">👤</div>
          <h2>{name}</h2>
          <p className="role">User</p>
          <p className="bio">{bio}</p>
          <div className="stats">
            <span>4 Posts</span>
            <span>12 Saved</span>
            <span>3 Following</span>
          </div>
          <button className="edit-btn" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : 'Edit Profile'}
          </button>

          {editing && (
            <div className="edit-form">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" />
              <input value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Your Bio" />
              <button className="save-btn" onClick={handleSave}>Save</button>
            </div>
          )}
        </div>

        <div className="tabs">
          <button className={activeTab === 'posts' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('posts')}>My Posts</button>
          <button className={activeTab === 'saved' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('saved')}>Saved</button>
          <button className={activeTab === 'team' ? 'tab-btn active' : 'tab-btn'} onClick={() => setActiveTab('team')}>Team</button>
        </div>

        {activeTab === 'posts' && (
          <div>
            <div className="post-card"><h3>🏠 1 Bedroom - Westlands</h3><p>Ksh 25,000 / month • Verified</p></div>
            <div className="post-card"><h3>🏠 Bedsitter - Roysambu</h3><p>Ksh 18,000 / month • Verified</p></div>
          </div>
        )}
        {activeTab === 'saved' && (
          <div>
            <div className="post-card"><h3>❤️ 2 Bedroom - Kilimani</h3><p>Ksh 55,000 / month • Saved</p></div>
            <div className="post-card"><h3>❤️ 1 Bedroom - Kileleshwa</h3><p>Ksh 30,000 / month • Saved</p></div>
          </div>
        )}
        {activeTab === 'team' && (
          <div className="team-grid">
            <div className="member"><strong>Benny - Leader</strong><br />Project Setup / Layout / Navigation</div>
            <div className="member"><strong>Philken</strong><br />Responsive Design</div>
            <div className="member"><strong>Hannah</strong><br />Authentication</div>
            <div className="member"><strong>Beatrice</strong><br />Comment UI</div>
            <div className="member"><strong>Eunice</strong><br />Profile API + User Model</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;