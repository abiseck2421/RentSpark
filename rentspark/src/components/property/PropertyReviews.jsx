import React from 'react';

const MOCK_REVIEWS = [
  {
    id: 1,
    author: 'Rahul S.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
    rating: 5,
    date: '2 months ago',
    text: 'Amazing property! The location was perfect and the host was very responsive. Would definitely recommend.',
  },
  {
    id: 2,
    author: 'Priya M.',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
    rating: 4,
    date: '3 months ago',
    text: 'Great place to stay. Clean and well-maintained. The amenities were exactly as described.',
  },
];

export default function PropertyReviews({ property }) {
  const rating = property.rating || 0;
  const reviewCount = property.reviewCount || MOCK_REVIEWS.length;
  const reviews = property.reviews || MOCK_REVIEWS;

  const renderStars = (count) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-4 h-4 ${i < count ? 'text-yellow-400' : 'text-gray-700'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  return (
    <div>
      <h2 className="text-xl md:text-2xl font-bold text-white mb-4">Reviews</h2>
      <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-700">
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-black text-white">{rating}</div>
            <div className="flex mt-1">{renderStars(Math.round(rating))}</div>
            <p className="text-sm text-gray-300 mt-1">{reviewCount} reviews</p>
          </div>
          <div className="flex-1">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter((r) => Math.round(r.rating) === star).length;
              const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-sm">
                  <span className="text-gray-300 w-3 text-right">{star}</span>
                  <svg className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-gray-500 w-6 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          {reviews.map((review) => (
            <div key={review.id} className="pb-5 border-b border-gray-700 last:border-0 last:pb-0">
              <div className="flex items-start gap-3">
                <img
                  src={review.avatar}
                  alt={review.author}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-700"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-white">{review.author}</h4>
                    <span className="text-xs text-gray-500">{review.date}</span>
                  </div>
                  <div className="flex mt-0.5">{renderStars(review.rating)}</div>
                  <p className="text-sm text-gray-400 mt-2 leading-relaxed">{review.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {(!property.reviews || property.reviews.length === 0) && (
          <p className="text-center text-gray-400 py-6">No reviews yet. Be the first to review this property!</p>
        )}
      </div>
    </div>
  );
}