"use client";

import { useEffect, useState } from "react";

type Review = {
  id: string;
  product_name: string;
  author: string;
  avatar_url: string | null;
  rating: number;
  comment: string;
  created_at: string;
};

type ReviewsResponse = {
  reviews?: Review[];
  average?: number;
  count?: number;
};

function ReviewAvatar({
  author,
  avatarUrl,
}: {
  author: string;
  avatarUrl: string | null;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const safeAvatarUrl = avatarUrl?.startsWith("https://") || avatarUrl?.startsWith("http://")
    ? avatarUrl
    : null;

  return (
    <span className="bp-review-avatar">
      {safeAvatarUrl && !imageFailed ? (
        <img
          src={safeAvatarUrl}
          alt={`${author}'s profile`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{author.trim().charAt(0).toUpperCase() || "B"}</span>
      )}
    </span>
  );
}

export default function ProductReviewShowcase() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadReviews = async () => {
      const response = await fetch("/api/store/reviews", {
        cache: "no-store",
      });
      const body = (await response.json()) as ReviewsResponse & { error?: string };
      if (!response.ok) {
        throw new Error(body.error ?? `Reviews request failed with status ${response.status}.`);
      }
      if (!active) return;
      const latestReviews = (body.reviews ?? []).slice(0, 10);
      setReviews(latestReviews);
      setAverage(body.average ?? 0);
      setTotalCount(body.count ?? latestReviews.length);
    };

    void loadReviews()
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Reviews could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bp-screen bp-reviews bp-white" aria-labelledby="bp-reviews-title">
      <div className="bp-reviews-heading">
        <div className="bp-head">
          <p className="bp-kicker">CUSTOMER VOICE</p>
          <h2 id="bp-reviews-title">Steps worth talking about.</h2>
        </div>
        {reviews.length > 0 && (
          <div className="bp-reviews-summary">
            <strong>{average.toFixed(1)}</strong>
            <span aria-label={`${average.toFixed(1)} out of 5 stars`}>
              {"★".repeat(Math.round(average))}
              {"☆".repeat(5 - Math.round(average))}
            </span>
            <small>
              Latest {reviews.length} review{reviews.length === 1 ? "" : "s"}
              {totalCount > reviews.length ? ` · ${totalCount} total` : ""}
            </small>
          </div>
        )}
      </div>

      {loading ? (
        <p className="bp-reviews-message" role="status">Loading customer reviews…</p>
      ) : error ? (
        <p className="bp-reviews-message" role="status">{error}</p>
      ) : reviews.length === 0 ? (
        <p className="bp-reviews-message">Customer reviews will appear here.</p>
      ) : (
        <div className="bp-review-grid">
          {reviews.map((review) => (
            <article className="bp-review-card" key={review.id}>
              <div className="bp-review-author">
                <ReviewAvatar author={review.author} avatarUrl={review.avatar_url} />
                <div>
                  <strong>{review.author}</strong>
                  <span>{review.product_name}</span>
                </div>
              </div>
              <span className="bp-review-rating" aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
              </span>
              <p>{review.comment}</p>
              <time dateTime={review.created_at}>
                {new Date(review.created_at).toLocaleDateString("en-PH", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}