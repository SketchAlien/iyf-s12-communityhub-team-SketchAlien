import { useState } from 'react';
import './Comment.css';
import Comment from '../components/Comment';

function Comment({ postId, currentUser }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');

  const username = currentUser?.username || 'Guest';

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!newComment.trim()) {
      return;
    }

    const comment = {
      id: Date.now(),
      postId,
      author: username,
      text: newComment.trim(),
      createdAt: new Date().toLocaleString(),
    };

    setComments((previousComments) => [
      ...previousComments,
      comment,
    ]);

    setNewComment('');
  };

  const handleDelete = (commentId) => {
    setComments((previousComments) =>
      previousComments.filter(
        (comment) => comment.id !== commentId
      )
    );
  };

  return (
    <section className="comment-section">
      <h3 className="comment-heading">Comments</h3>

      <form className="comment-form" onSubmit={handleSubmit}>
        <textarea
          className="comment-input"
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />

        <div className="comment-form-actions">
          <button
            type="submit"
            className="comment-submit-btn"
            disabled={!newComment.trim()}
          >
            Post Comment
          </button>
        </div>
      </form>

      <div className="comment-list">
        {comments.length === 0 ? (
          <p className="comment-empty">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <article className="comment-card" key={comment.id}>
              <div className="comment-body">
                <div className="comment-header">
                  <span className="comment-author">
                    {comment.author}
                  </span>

                  <span className="comment-date">
                    {comment.createdAt}
                  </span>
                </div>

                <p className="comment-text">
                  {comment.text}
                </p>

                {currentUser?.username === comment.author &&
                  comment.author !== 'Guest' && (
                    <button
                      type="button"
                      className="comment-action-btn delete"
                      onClick={() => handleDelete(comment.id)}
                    >
                      Delete
                    </button>
                  )}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default Comment;
