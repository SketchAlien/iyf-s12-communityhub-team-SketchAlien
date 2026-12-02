import React, { useState, useEffect } from 'react';
import './App.css';
import ResponsiveUI from './ResponsiveUI';
import Profile from './Profile';
import Comment from './components/Comment.jsx';
import Auth from './Auth/LoginRegister.jsx';

const API_URL = import.meta.env.VITE_API_URL;

const INITIAL_POSTS = [
  {
    id: 1,
    title: 'Welcome to the Community Hub!',
    author: 'Community Team',
    createdAt: 'Today',
    content:
      'Share updates, ask questions, and connect with fellow members in the discussion threads below.',
  },
  {
    id: 2,
    title: 'Weekly Check-in & Project Showcase',
    author: 'Community Hub',
    createdAt: 'Yesterday',
    content:
      'What are you building or working on this week? Drop a comment with your progress or links.',
  },
];

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeView, setActiveView] = useState('feed');
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [selectedPostId, setSelectedPostId] = useState(1);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token || !API_URL) return;

    const loadCurrentUser = async () => {
      try {
        const res = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error('Session expired');

        const userData = await res.json();
        setCurrentUser(userData);
      } catch (error) {
        console.error('Failed to restore session:', error);
        localStorage.removeItem('token');
        setCurrentUser(null);
      }
    };

    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (!API_URL) return;

    const fetchPosts = async () => {
      try {
        const res = await fetch(`${API_URL}/posts`);

        if (!res.ok) return;

        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          setPosts(data);
          setSelectedPostId(data[0].id);
        }
      } catch (error) {
        console.error('Failed to load posts:', error);
      }
    };

    fetchPosts();
  }, []);

  const handleAuthSuccess = (userData, token) => {
    if (token) {
      localStorage.setItem('token', token);
    }

    setCurrentUser(userData);
    setActiveView('feed');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setActiveView('feed');
  };

  const activePost =
    posts.find((post) => post.id === selectedPostId) ||
    posts[0] ||
    null;

  return (
    <div className="app-container">
      <ResponsiveUI
        currentUser={currentUser}
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={handleLogout}
      />

      <main className="app-main">
        {activeView === 'auth' && (
          <section className="auth-wrapper">
            <Auth onAuthSuccess={handleAuthSuccess} />
          </section>
        )}

        {activeView === 'profile' && (
          <section className="profile-wrapper">
            <Profile
              user={currentUser}
              onLogout={handleLogout}
              onOpenAuth={() => setActiveView('auth')}
            />
          </section>
        )}

        {activeView === 'feed' && (
          <section className="feed-wrapper">
            {posts.length > 1 && (
              <div className="post-selector">
                {posts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    className={`post-tab-btn ${
                      post.id === selectedPostId ? 'active' : ''
                    }`}
                    onClick={() => setSelectedPostId(post.id)}
                  >
                    {post.title}
                  </button>
                ))}
              </div>
            )}

            {activePost && (
              <article className="post-card">
                <header className="post-header">
                  <h2>{activePost.title}</h2>
                  <span className="post-meta">
                    By {activePost.author} • {activePost.createdAt}
                  </span>
                </header>

                <p className="post-content">
                  {activePost.content}
                </p>
              </article>
            )}

            {activePost && (
              <Comment
                postId={activePost.id}
                currentUser={currentUser}
              />
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;