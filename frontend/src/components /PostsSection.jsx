import { useEffect, useState } from 'react';
import './Posts.css';
import Comment from '../components/Comment';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function PostsSection() {
    const [posts, setPosts] = useState([]);
    const [searchArea, setSearchArea] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Form states
    const [title, setTitle] = useState('');
    const [area, setArea] = useState('');
    const [price, setPrice] = useState('');
    const [bedrooms, setBedrooms] = useState('');
    const [photo, setPhoto] = useState('');
    const [contact, setContact] = useState('');
    const [description, setDescription] = useState('');

    // Fetch listings from MongoDB through the backend
    useEffect(() => {
        const fetchListings = async () => {
            try {
                setError('');
                const response = await fetch(`${API_URL}/api/listings`);
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || 'Failed to load listings');
                }

                setPosts(result.data);
            } catch (err) {
                setError(err.message || 'Could not connect to the server.');
            } finally {
                setLoading(false);
            }
        };

        fetchListings();
    }, []);

    // Save a new listing to MongoDB
    const handleCreatePost = async (e) => {
        e.preventDefault();

        if (
            !title.trim() ||
            !area.trim() ||
            !price.trim() ||
            bedrooms === '' ||
            !description.trim()
        ) {
            return;
        }

        try {
            setSubmitting(true);
            setError('');

            const newListing = {
                title: title.trim(),
                area: area.trim(),
                price: price.trim(),
                bedrooms: Number(bedrooms),
                photo: photo.trim(),
                contact: contact.trim(),
                description: description.trim(),
                author: 'Community Member',
            };

            const response = await fetch(`${API_URL}/api/listings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newListing),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Failed to publish listing');
            }

            setPosts((previousPosts) => [
                result.data,
                ...previousPosts,
            ]);

            // Reset form after successful save
            setTitle('');
            setArea('');
            setPrice('');
            setBedrooms('');
            setPhoto('');
            setContact('');
            setDescription('');
        } catch (err) {
            setError(err.message || 'Could not publish listing.');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredPosts = posts.filter(
        (post) =>
            post.area?.toLowerCase().includes(searchArea.toLowerCase()) ||
            post.title?.toLowerCase().includes(searchArea.toLowerCase())
    );

    return (
        <section className="posts-container">
            <div className="posts-header">
                <h2>RentSmart House Listings</h2>
                <p>
                    Browse verified apartments and houses or post a vacant unit
                    in your area.
                </p>
            </div>

            {error && (
                <p role="alert" className="error-message">
                    {error}
                </p>
            )}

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

                <button
                    type="submit"
                    className="submit-btn"
                    disabled={submitting}
                >
                    {submitting ? 'Publishing...' : 'Publish House Listing'}
                </button>
            </form>

            {/* Listings Feed */}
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

            {loading ? (
                <p>Loading listings...</p>
            ) : filteredPosts.length === 0 ? (
                <p>
                    No listings match that area yet. Try another search or post one above!
                </p>
            ) : (
                <div className="posts-list">
                    {filteredPosts.map((post) => (
                        <article key={post._id} className="post-card">
                            <img
                                className="post-photo"
                                src={
                                    post.photo ||
                                    'https://placeholder.co/600x400?text=No+Photo'
                                }
                                alt={post.title}
                            />
                            <div className="post-top">
                                <h4 className="post-title">{post.title}</h4>
                                <span className="post-price">{post.price}</span>
                            </div>

                            <p className="post-location">📍 {post.area}</p>

                            <p className="post-bedrooms">
                                🛏️ {post.bedrooms}{' '}
                                {post.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
                            </p>

                            <p className="post-desc">{post.description}</p>

                            <div className="post-footer">
                                <span>
                                    Posted by <strong>{post.author}</strong>
                                    {' · '}
                                    {post.createdAt
                                        ? new Date(post.createdAt).toLocaleDateString()
                                        : ''}
                                </span>
                                <span className="contact-badge">
                                    📞 {post.contact || 'Contact unavailable'}
                                </span>
                            </div>

                            <Comment postId={post._id} />
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
