import { useState } from 'react';
import './Profile.css';

function Profile() {
  const [activeTab, setActiveTab] = useState('posts');

  return (
    <div className="profile-container">
      <div className="profile-header">
        <div className="avatar">I</div>
        <div>
          <h2>Ivy</h2>
          <p>Student at Zetech | Looking for a bedsitter near Juja</p>
          <p>📞 0712345678 | ✉️ ivy@example.com | 📍 Juja</p>
        </div>
        <button>Edit Profile</button>
      </div>

      <div className="tabs">
        <button onClick={() => setActiveTab('posts')}>My Posts</button>
        <button onClick={() => setActiveTab('saved')}>Saved</button>
      </div>

      {activeTab === 'posts' && (
        <div>
          <div className="post-card"><h3>🏠 1 Bedroom - Juja</h3></div>
          <div className="post-card"><h3>🏠 Bedsitter - Juja</h3></div>
        </div>
      )}

      {activeTab === 'saved' && (
        <div>
          <div className="post-card"><h3>❤️ 2 Bedroom - Kilimani</h3></div>
          <div className="post-card"><h3>❤️ 1 Bedroom - Kileleshwa</h3></div>
        </div>
      )}
    </div>
  );
}

export default Profile;