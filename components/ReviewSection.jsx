"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STAR_PATH =
  "M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z";

function Stars({ value, size = "h-4 w-4" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`${size} ${n <= Math.round(value) ? "text-[#BF9A3A]" : "text-black/15"}`}
          fill="currentColor"
        >
          <path d={STAR_PATH} />
        </svg>
      ))}
    </span>
  );
}

const RATING_WORDS = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very good", 5: "Excellent" };

function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function ReviewSection({ productId, reviews }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const count = reviews.length;
  const avg = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({
    n,
    c: reviews.filter((r) => r.rating === n).length,
  }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/account/login");
          return;
        }
        throw new Error(data.error || "Could not submit review");
      }
      setComment("");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const shown = hover || rating;

  return (
    <div className="grid gap-10 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-14">
      {/* ---------- summary + form ---------- */}
      <div className="space-y-6 lg:sticky lg:top-32 lg:self-start">
        <div className="rounded-2xl bg-[#141414] p-6 text-white sm:p-7">
          <div className="flex items-end gap-3">
            <span className="text-[52px] font-medium leading-none tracking-[-0.02em]">
              {count ? avg.toFixed(1) : "–"}
            </span>
            <span className="pb-1.5 text-[14px] text-white/50">/ 5</span>
          </div>
          <div className="mt-3">
            <Stars value={avg} size="h-[18px] w-[18px]" />
          </div>
          <p className="mt-2 text-[13.5px] text-white/60">
            {count ? `Based on ${count} review${count > 1 ? "s" : ""}` : "No reviews yet"}
          </p>

          <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
            {dist.map(({ n, c }) => (
              <li key={n} className="flex items-center gap-3 text-[12.5px]">
                <span className="w-3 text-white/70">{n}</span>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5 text-[#DBAF36]">
                  <path d={STAR_PATH} />
                </svg>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full bg-[#DBAF36]"
                    style={{ width: count ? `${(c / count) * 100}%` : 0 }}
                  />
                </span>
                <span className="w-6 text-right text-white/50">{c}</span>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-black/[0.09] bg-white p-6 sm:p-7">
          <h3 className="text-[17px] font-medium text-[#141414]">Write a review</h3>
          <p className="mt-1 text-[13px] text-[#8A8A8A]">Share your experience with this piece.</p>

          <div className="mt-5">
            <span className="mb-2 block text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#8A8A8A]">
              Your rating
            </span>
            <div className="flex items-center gap-3" onMouseLeave={() => setHover(0)}>
              <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    onClick={() => setRating(n)}
                    onMouseEnter={() => setHover(n)}
                    className="transition-transform hover:scale-110"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className={`h-7 w-7 ${n <= shown ? "text-[#BF9A3A]" : "text-black/15"}`}
                    >
                      <path d={STAR_PATH} />
                    </svg>
                  </button>
                ))}
              </div>
              <span className="text-[13px] font-medium text-[#6B6B6B]">{RATING_WORDS[shown]}</span>
            </div>
          </div>

          <label className="mt-5 block">
            <span className="mb-2 block text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#8A8A8A]">
              Your review
            </span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="w-full resize-y rounded-lg border border-black/10 bg-white px-3.5 py-2.5 text-[14.5px] text-[#141414] outline-none transition-all placeholder:text-[#A5A5A5] focus:border-[#BF9A3A] focus:ring-2 focus:ring-[#BF9A3A]/20"
              placeholder="What did you love about it?"
            />
          </label>

          {error && (
            <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#141414] py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#BF9A3A] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {submitting ? "Submitting..." : "Submit review"}
          </button>
        </form>
      </div>

      {/* ---------- review list ---------- */}
      <div>
        {count === 0 ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 bg-[#FAF8F4] px-6 py-12 text-center">
            <Stars value={0} size="h-6 w-6" />
            <p className="mt-4 text-[17px] font-medium text-[#141414]">No reviews yet</p>
            <p className="mt-1.5 max-w-xs text-[14px] text-[#8A8A8A]">
              Be the first to share your thoughts on this piece.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {reviews.map((r) => (
              <li
                key={r._id}
                className="flex flex-col rounded-2xl border border-black/[0.08] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(0,0,0,0.3)] sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F7F1E5] text-[15px] font-semibold uppercase text-[#8A6E1F]">
                    {(r.userName || "?").charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-medium text-[#141414]">{r.userName}</p>
                    <p className="text-[12px] text-[#9A9A9A]">{formatDate(r.createdAt)}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <Stars value={r.rating} />
                </div>
                {r.comment && (
                  <p className="mt-3 text-[14.5px] leading-[1.7] text-[#4A4A4A]">{r.comment}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
