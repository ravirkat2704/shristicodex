import { useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Quote, Send, Star } from 'lucide-react';
import { usePublicData } from '../context/PublicDataContext';

export function ReviewsSection() {
  const { reviews, reviewStats } = usePublicData();
  const [activeIndex, setActiveIndex] = useState(0);

  const [clientName, setClientName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const safeIndex = reviews.length > 0 ? activeIndex % reviews.length : 0;
  const activeReview = reviews[safeIndex] ?? null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientName, projectName, rating, message, website }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: 'err', text: data.error || 'Could not submit review.' });
        return;
      }
      setFeedback({
        type: 'ok',
        text: data.message || 'Thank you! Your review will appear once approved.',
      });
      setClientName('');
      setProjectName('');
      setRating(5);
      setMessage('');
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section reviews-section" aria-label="Client Reviews">
      <div className="container">
        <div className="reviews-grid">
          {/* Left: Unique Spotlight Review Deck */}
          <div className="reviews-spotlight-card">
            <div className="reviews-spotlight-top">
              <div>
                <span className="eyebrow eyebrow-light">Verified Client Stories</span>
                <h2 className="display-md" style={{ marginTop: 10 }}>
                  What Clients Say
                </h2>
              </div>

              {reviews.length > 1 && (
                <div className="reviews-nav-arrows">
                  <button
                    type="button"
                    className="reviews-arrow-btn"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length)
                    }
                    aria-label="Previous review"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="reviews-arrow-btn"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % reviews.length)}
                    aria-label="Next review"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>

            {activeReview ? (
              <div className="reviews-spotlight-body">
                <Quote size={28} className="reviews-quote-icon" />
                <div className="reviews-stars-row" aria-label={`${activeReview.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={17}
                      fill={idx < activeReview.rating ? '#eab308' : 'transparent'}
                      color={idx < activeReview.rating ? '#eab308' : 'currentColor'}
                    />
                  ))}
                </div>

                <p className="reviews-spotlight-quote">“{activeReview.message}”</p>

                <div className="reviews-author-row">
                  <div className="reviews-avatar">
                    {activeReview.client_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="reviews-author-name">{activeReview.client_name}</div>
                    <div className="reviews-project-tag">Project: {activeReview.project_name}</div>
                  </div>
                </div>

                {reviews.length > 1 && (
                  <div className="reviews-chips-row">
                    {reviews.slice(0, 6).map((r, idx) => (
                      <button
                        key={r.id}
                        type="button"
                        className={`reviews-chip ${idx === safeIndex ? 'is-active' : ''}`}
                        onClick={() => setActiveIndex(idx)}
                      >
                        {r.client_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="reviews-empty-state">
                <Quote size={28} style={{ opacity: 0.45, marginBottom: 10 }} />
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  Approved client reviews will appear here. Worked with ShristiCodex? Share your
                  feedback on the right!
                </p>
              </div>
            )}
          </div>

          {/* Right: Average Star Summary + Review Submission Form */}
          <div className="reviews-submit-card">
            <div className="reviews-rating-summary">
              <div className="reviews-avg-score">
                {reviewStats.total > 0 ? reviewStats.average.toFixed(1) : '5.0'}
              </div>
              <div>
                <div className="reviews-stars-row">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const filled =
                      reviewStats.total > 0 ? idx < Math.round(reviewStats.average) : true;
                    return (
                      <Star
                        key={idx}
                        size={16}
                        fill={filled ? '#eab308' : 'transparent'}
                        color={filled ? '#eab308' : 'currentColor'}
                      />
                    );
                  })}
                </div>
                <div className="reviews-avg-meta">
                  {reviewStats.total > 0
                    ? `Average across ${reviewStats.total} approved review${
                        reviewStats.total === 1 ? '' : 's'
                      }`
                    : 'No approved reviews yet — be the first!'}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="reviews-form">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }}
                aria-hidden="true"
              />

              <div className="reviews-form-row">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Your Name *"
                  className="reviews-input"
                />
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Project / Business Name *"
                  className="reviews-input"
                />
              </div>

              <div className="reviews-picker-row">
                <span style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Your Rating:</span>
                <div className="reviews-star-picker" role="radiogroup" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating || rating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        className="reviews-star-btn"
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      >
                        <Star
                          size={20}
                          fill={active ? '#eab308' : 'transparent'}
                          color={active ? '#eab308' : 'var(--text-muted)'}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <textarea
                rows={3}
                required
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your experience working with ShristiCodex... *"
                className="reviews-input"
              />

              {feedback && (
                <div
                  className={`reviews-feedback ${
                    feedback.type === 'ok' ? 'is-ok' : 'is-err'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={15} /> {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
