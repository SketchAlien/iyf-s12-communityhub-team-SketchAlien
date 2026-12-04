import { useState } from 'react';
import './Posts.css';
import Comment from '../Comment';

const INITIAL_LISTINGS = [
  {
    id: 1,
    title: 'Spacious 2-Bedroom Apartment',
    area: 'Kilimani, Nairobi',
    price: 'Ksh 45,000 / mo',
    bedrooms: 2,
    photo: 'https://placehold.co/600x400?text=2+Bedroom+Apartment',
    description: 'Well-lit living room, reliable borehole water, 24/7 security, and dedicated parking.',
    contact: '0712 345 678',
    author: 'Grace S.',
    createdAt: '2026-11-28',
  },
  {
    id: 2,
    title: 'Modern Studio / Bedsitter',
    area: 'Roysambu, Nairobi',
    price: 'Ksh 14,000 / mo',
    bedrooms: 1,
    photo: 'https://placehold.co/600x400?text=Studio',
    description: 'Tiled floors, instant hot shower, token meter, and 5 minutes from the main stage.',
    contact: '0723 987 654',
    author: 'Datavyb Verified',
    createdAt: '2026-11-27',
  },
];

export default function PostsSection() {
  const [posts, setPosts] = useState(INITIAL_LISTINGS);
  const [searchArea, setSearchArea] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [area, setArea] = useState('');
  const [price, setPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [photo, setPhoto] = useState('');
  const [contact, setContact] = useState('');
  const [description, setDescription] = useState('');

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!title.trim() || !area.trim() || !price.trim() || !description.trim()) return;

    const newListing = {
      id: Date.now(),
      title: title.trim(),
      area: area.trim(),
      price: price.trim(),
      bedrooms: Number(bedrooms),
      photo: photo.trim() || 'https://placehold.co/600x400?text=No+Photo',
      description: description.trim(),
      contact: contact.trim() || 'DM via RentSmart',
      author: 'Community Member',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setPosts([newListing, ...posts]);

    // Reset form
    setTitle('');
    setArea('');
    setPrice('');
    setBedrooms('');
    setPhoto('');
    setContact('');
    setDescription('');
  };

  const filteredPosts = posts.filter(
    (post) =>
      post.area.toLowerCase().includes(searchArea.toLowerCase()) ||
      post.title.toLowerCase().includes(searchArea.toLowerCase())
  );

  return (
    <section className="posts-container">
      <div className="posts-header">
        <h2>RentSmart House Listings</h2>
        <p>Browse verified apartments and houses or post a vacant unit in your area.</p>
      </div>

      {/* Create Listing Form */}
      <form className="create-post-card" onSubmit={handleCreatePost}>
        <h3>Post a Vacant House / Apartment</h3>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="post-title">House Title *</label>
            <input
              id="post-title"
              type="text"
              placeholder="e.g., 1 Bedroom Apartment"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="post-area">Area / Location *</label>
            <input
              id="post-area"
              type="text"
              placeholder="e.g., Westlands, Nairobi"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="post-price">Monthly Rent *</label>
            <input
              id="post-price"
              type="text"
              placeholder="e.g., Ksh 25,000 / mo"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="post-contact">Contact Phone / Email</label>
            <input
              id="post-contact"
              type="text"
              placeholder="e.g., 0700 123 456"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </div>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="post-bedrooms">Bedrooms *</label>
            <input
              id="post-bedrooms"
              type="number"
              min="0"
              placeholder="e.g., 2"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="post-photo">Photo URL</label>
            <input
              id="post-photo"
              type="url"
              placeholder="https://..."
              value={photo}
              onChange={(e) => setPhoto(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="post-desc">House Description *</label>
          <textarea
            id="post-desc"
            rows="3"
            placeholder="Describe water availability, security, deposit terms, and nearby landmarks..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="submit-btn">
          Publish House Listing
        </button>
      </form>

      {/* Posts Feed */}
      <div className="feed-toolbar">
        <h3>Available Houses ({filteredPosts.length})</h3>
        <input
          type="text"
          className="area-filter"
          placeholder="Search by area or house type..."
          value={searchArea}
          onChange={(e) => setSearchArea(e.target.value)}
        />
      </div>

      {filteredPosts.length === 0 ? (
        <p>No listings match that area yet. Try another search or post one above!</p>
      ) : (
        <div className="posts-list">
          {filteredPosts.map((post) => (
            <article key={post.id} className="post-card">
              <img className="post-photo" src={post.photo} alt={post.title} />
              <div className="post-top">
                <h4 className="post-title">{post.title}</h4>
                <span className="post-price">{post.price}</span>
              </div>
              <p className="post-location">📍 {post.area}</p>
              <p className="post-bedrooms">
                🛏️ {post.bedrooms} {post.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
              </p>
              <p className="post-desc">{post.description}</p>
              <div className="post-footer">
                <span>
                  Posted by <strong>{post.author}</strong> • {post.createdAt}
                </span>
                <span className="contact-badge">📞 {post.contact}</span>
              </div>
              <Comment postId={post.id} />
            </article>
          ))}
        </div>
      )}
    </section>
    );
}
