import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { ratingsAPI } from '../services/api';

export const RatingSummary = ({ rating = 0, count = 0, compact = false }) => {
  const score = Number(rating || 0);

  return (
    <span className={`inline-flex items-center gap-1 ${compact ? 'text-xs' : 'text-sm'} font-semibold text-amber-600 dark:text-amber-300`}>
      <span aria-hidden="true">★</span>
      <span>{score > 0 ? score.toFixed(1) : 'New'}</span>
      {count > 0 && <span className="font-medium text-gray-400">({count})</span>}
    </span>
  );
};

export default function RatingControl({ applicationId, revieweeId, revieweeName = 'user', onRated }) {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const submitRating = async () => {
    if (!score) {
      toast.error('Select a rating first');
      return;
    }

    try {
      setSaving(true);
      const { data } = await ratingsAPI.createOrUpdate({
        applicationId,
        revieweeId,
        score,
        comment
      });
      toast.success(`Rated ${revieweeName}`);
      setComment('');
      onRated?.(data);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to save rating');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 dark:border-amber-400/30 dark:bg-amber-500/10">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">Rate {revieweeName}</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(value => (
            <button
              key={value}
              type="button"
              onClick={() => setScore(value)}
              className={`text-2xl leading-none transition ${value <= score ? 'text-amber-500' : 'text-gray-300 dark:text-gray-600'}`}
              aria-label={`${value} star rating`}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <textarea
        value={comment}
        onChange={e => setComment(e.target.value)}
        rows={2}
        maxLength={500}
        placeholder="Optional feedback"
        className="mb-2 w-full resize-none rounded-lg border border-amber-100 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-gray-700 dark:bg-gray-900"
      />
      <button
        type="button"
        onClick={submitRating}
        disabled={saving}
        className="w-full rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-600 disabled:opacity-50"
      >
        {saving ? 'Saving...' : 'Submit rating'}
      </button>
    </div>
  );
}
