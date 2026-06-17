import React from 'react';

const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150';

export default function HostProfileCard({ property }) {
  const host = {
    name: property.hostName || 'Property Owner',
    avatar: property.hostAvatar || FALLBACK_AVATAR,
    phone: property.hostPhone,
    email: property.hostEmail,
    verified: property.hostVerified ?? true,
    joined: property.hostJoined,
    responseRate: property.hostResponseRate,
    responseTime: property.hostResponseTime,
    totalProperties: property.hostTotalProperties,
    rating: property.hostRating,
    bio: property.hostBio,
    languages: property.hostLanguages,
    reviews: property.hostReviews,
    socialMedia: property.hostSocialMedia,
    preferredContact: property.hostPreferredContact,
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Hosted by</h2>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start gap-4">
          <div className="relative flex-shrink-0">
            <img
              src={host.avatar}
              alt={host.name}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-100"
            />
            {host.verified && (
              <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white rounded-full p-0.5 shadow" title="Verified host">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-gray-900">{host.name}</h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
              {host.rating && (
                <span className="flex items-center gap-1">
                  <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  {host.rating}
                </span>
              )}
              {host.responseRate && (
                <span>Response rate: {host.responseRate}</span>
              )}
              {host.responseTime && (
                <span>Response time: {host.responseTime}</span>
              )}
              {host.joined && (
                <span>Joined {host.joined}</span>
              )}
              {host.totalProperties && (
                <span>{host.totalProperties} properties</span>
              )}
            </div>
            {host.bio && (
              <p className="text-sm text-gray-600 mt-2">{host.bio}</p>
            )}
            {host.languages && (
              <p className="text-xs text-gray-400 mt-1">
                Speaks {Array.isArray(host.languages) ? host.languages.join(', ') : host.languages}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            Contact Host
          </button>
          {host.phone && (
            <a href={`tel:${host.phone}`} className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors text-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
              Call
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
