import { useState } from 'react';
import { useListings } from '../hooks/useListings';
import { useAuth } from '../hooks/AuthContext';
import { Link } from 'react-router-dom';
import { applicationsAPI } from '../services/api';
import { toast } from 'react-hot-toast';
import { RatingSummary } from '../components/RatingControl';

const AMENITY_ICONS = {
  'WiFi':'📶','AC':'❄️','Parking':'🚗','Laundry':'🧺','Kitchen':'🍳',
  'Gym':'💪','Security':'🔒','Power Backup':'⚡','Water 24/7':'💧',
  'CCTV':'📷','Furnished':'🛋️','Geyser':'🚿','Lift':'🛗','Housekeeping':'🧹'
};

const ROOM_SIZE_LABELS = {
  '1rk':'1 RK','studio':'Studio','1bhk':'1 BHK','2bhk':'2 BHK',
  '3bhk':'3 BHK','4bhk':'4 BHK','villa':'Villa'
};

const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='220'%3E%3Crect width='400' height='220' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='40' fill='%23cbd5e1'%3E🏠%3C/text%3E%3C/svg%3E";

function ImageCarousel({ images }) {
  const [idx, setIdx] = useState(0);
  const imgs = images?.length ? images : [PLACEHOLDER];
  return (
    <div className="relative h-48 bg-gray-100 overflow-hidden group">
      <img src={imgs[idx]} alt="" className="w-full h-full object-cover transition-opacity duration-300" onError={e => { e.target.src = PLACEHOLDER; }} />
      {imgs.length > 1 && (
        <>
          <button onClick={e => { e.preventDefault(); setIdx(i => (i - 1 + imgs.length) % imgs.length); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-black bg-opacity-40 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center">‹</button>
          <button onClick={e => { e.preventDefault(); setIdx(i => (i + 1) % imgs.length); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 bg-black bg-opacity-40 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center">›</button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {imgs.map((_, i) => <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === idx ? 'bg-white' : 'bg-white bg-opacity-50'}`} />)}
          </div>
        </>
      )}
      <div className="absolute top-2 right-2">
        {imgs[0] !== PLACEHOLDER && <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-0.5 rounded-full">{imgs.length} 📷</span>}
      </div>
    </div>
  );
}

function OccupancyWidget({ total, occupied }) {
  const available = total - occupied;
  const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;
  const color = available === 0 ? 'bg-red-400' : pct >= 70 ? 'bg-orange-400' : 'bg-green-400';
  return (
    <div className="bg-gray-50 rounded-xl p-3 ring-1 ring-gray-100 dark:ring-gray-700">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Occupancy</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${available > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
          {available > 0 ? `${available} free` : 'Full'}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 flex gap-1">
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} className={`flex-1 h-2.5 rounded-full ${i < occupied ? 'bg-orange-400' : 'bg-green-400'}`} />
          ))}
        </div>
        <span className="text-sm font-bold text-gray-700 shrink-0">{occupied}/{total}</span>
      </div>
    </div>
  );
}

function ListingCard({ listing, onApply }) {
  const { user } = useAuth();
  const available = (listing.totalSlots || 0) - (listing.occupiedSlots || 0);
  const userId = user?.id || user?._id;
  const ownerId = listing.owner?._id || listing.owner?.id;
  const isOwn = userId && ownerId && ownerId.toString() === userId.toString();
  const isFeatured = listing.featuredUntil && new Date(listing.featuredUntil) > new Date();
  const ownerBadge = listing.owner?.planBadge;

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden dark:bg-gray-900 dark:border-gray-800">
      {/* Photo carousel */}
      <ImageCarousel images={listing.images} />

      <div className="p-4 flex flex-col flex-1">
        {(isFeatured || listing.owner?.isVerified || ownerBadge === 'special' || ownerBadge === 'pro') && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {isFeatured && (
              <span className="bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-amber-100">
                Featured
              </span>
            )}
            {ownerBadge === 'pro' && (
              <span className="bg-gray-950 text-white text-xs font-semibold px-2.5 py-1 rounded-lg border border-gray-800">
                Pro priority
              </span>
            )}
            {ownerBadge === 'special' && (
              <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-blue-100">
                Special user
              </span>
            )}
            {listing.owner?.isVerified && (
              <span className="bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-100">
                Verified owner
              </span>
            )}
          </div>
        )}

        {/* Title + Rent */}
        <div className="flex items-start justify-between gap-2 mb-1">
          <h2 className="font-bold text-gray-900 text-base leading-tight line-clamp-2 flex-1">{listing.title}</h2>
          <div className="text-right shrink-0">
            <p className="text-lg font-bold text-blue-600">₹{listing.rent?.toLocaleString()}</p>
            <p className="text-xs text-gray-400">/{listing.pricingType === 'weekly' ? 'week' : 'month'}</p>
          </div>
        </div>

        {/* Location */}
        <p className="text-xs text-gray-500 mb-3 flex items-center gap-1">
          📍 {[listing.location?.address, listing.location?.city].filter(Boolean).join(', ') || 'Location not specified'}
        </p>

        {/* Key specs row */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {listing.roomSize && (
            <span className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-blue-100">
              🏠 {ROOM_SIZE_LABELS[listing.roomSize] || listing.roomSize}
            </span>
          )}
          {listing.roomType && (
            <span className="bg-purple-50 text-purple-700 text-xs font-medium px-2.5 py-1 rounded-lg border border-purple-100">
              {listing.roomType} room
            </span>
          )}
          {listing.genderPreference && listing.genderPreference !== 'any' && (
            <span className="bg-pink-50 text-pink-700 text-xs font-medium px-2.5 py-1 rounded-lg border border-pink-100">
              {listing.genderPreference === 'male' ? '👨 Male' : '👩 Female'} only
            </span>
          )}
          {listing.genderPreference === 'any' && (
            <span className="bg-teal-50 text-teal-700 text-xs font-medium px-2.5 py-1 rounded-lg border border-teal-100">👥 Co-ed</span>
          )}
          {listing.stayType && (
            <span className="bg-orange-50 text-orange-700 text-xs font-medium px-2.5 py-1 rounded-lg border border-orange-100">
              {listing.stayType === 'short' ? '📅 Short-term' : '🗓️ Long-term'}
            </span>
          )}
        </div>

        {/* Occupancy widget */}
        {listing.totalSlots > 0 && (
          <div className="mb-3">
            <OccupancyWidget total={listing.totalSlots} occupied={listing.occupiedSlots || 0} />
          </div>
        )}

        {/* Amenities */}
        {listing.amenities?.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Amenities</p>
            <div className="flex flex-wrap gap-1">
              {listing.amenities.slice(0, 6).map(a => (
                <span key={a} className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 border border-gray-100 px-2 py-1 rounded-lg">
                  {AMENITY_ICONS[a] || '✓'} {a}
                </span>
              ))}
              {listing.amenities.length > 6 && (
                <span className="text-xs text-blue-500 bg-blue-50 border border-blue-100 px-2 py-1 rounded-lg">+{listing.amenities.length - 6} more</span>
              )}
            </div>
          </div>
        )}

        {/* Rules preview */}
        {listing.rules?.length > 0 && (
          <p className="text-xs text-gray-400 mb-3 line-clamp-1">📜 {listing.rules.slice(0, 2).join(' · ')}</p>
        )}

        {/* Owner contact */}
        <div className="mt-auto pt-3 border-t border-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {listing.owner?.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800 leading-tight">{listing.owner?.name || 'Owner'}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs text-gray-400">{listing.owner?.organization || listing.owner?.activityType || 'Verified user'}</p>
                  <RatingSummary rating={listing.owner?.rating} count={listing.owner?.ratingCount} compact />
                </div>
              </div>
            </div>
            {listing.owner?.phone && (
              <a href={`tel:${listing.owner.phone}`} onClick={e => e.stopPropagation()}
                className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-100 px-3 py-1.5 rounded-full hover:bg-green-100 transition font-medium">
                📞 {listing.owner.phone}
              </a>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Link to={`/listing/${listing._id}`}
              className="flex-1 text-center text-sm py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition font-medium dark:border-gray-700 dark:hover:bg-gray-800">
              View Details
            </Link>
            {!isOwn && user && available > 0 && (
              <button onClick={() => onApply(listing._id)}
                className="flex-1 text-sm py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition font-semibold">
                Apply Now
              </button>
            )}
            {!user && (
              <Link to="/login" className="flex-1 text-center text-sm py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition font-medium">
                Login to Apply
              </Link>
            )}
            {!isOwn && user && available === 0 && (
              <span className="flex-1 text-center text-sm py-2.5 rounded-xl bg-gray-100 text-gray-400 font-medium cursor-not-allowed">
                Fully Occupied
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse dark:bg-gray-900 dark:border-gray-800">
      <div className="h-48 bg-gray-100" />
      <div className="p-4 space-y-3">
        <div className="flex justify-between"><div className="h-4 bg-gray-100 rounded w-2/3"/><div className="h-4 bg-gray-100 rounded w-16"/></div>
        <div className="h-3 bg-gray-100 rounded w-1/2"/>
        <div className="flex gap-2">{[1,2,3].map(i=><div key={i} className="h-5 bg-gray-100 rounded-lg w-16"/>)}</div>
        <div className="h-10 bg-gray-100 rounded-xl"/>
        <div className="h-8 bg-gray-100 rounded-xl"/>
        <div className="h-10 bg-gray-100 rounded-xl"/>
      </div>
    </div>
  );
}

export default function Home() {
  const { listings, loading, filters, setFilters, pagination, fetchListings, applyFilters, clearFilters } = useListings();
  const { user } = useAuth();
  const [city, setCity] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filterCount = Object.entries(filters).filter(([k, v]) => v && !['page','limit'].includes(k)).length;

  const handleApply = async (listingId) => {
    if (!user) { toast.error('Please login to apply'); return; }
    try {
      await applicationsAPI.apply(listingId);
      toast.success('Application submitted!');
    } catch (e) { toast.error(e.response?.data?.error || 'Already applied or error occurred'); }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters('city', city);
    setTimeout(applyFilters, 50);
  };

  return (
    <div className="mx-auto max-w-[1500px]">
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-3xl p-8 mb-6 text-white relative overflow-hidden shadow-xl shadow-blue-100 dark:shadow-black/30">
        <div className="absolute inset-0 opacity-10" style={{backgroundImage:'radial-gradient(circle at 70% 50%, white 1px, transparent 1px)', backgroundSize:'30px 30px'}}/>
        <div className="relative">
          <h1 className="text-3xl font-bold mb-1">Find your perfect room 🏡</h1>
          <p className="text-blue-200 mb-6 text-sm">Browse verified listings — see photos, occupancy & owner contact directly</p>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input value={city} onChange={e => setCity(e.target.value)}
              placeholder="Search by city (Mumbai, Pune, Bangalore...)"
              className="flex-1 px-5 py-3 rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-white shadow" />
            <button type="submit" className="bg-white text-blue-700 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition text-sm shadow">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6 overflow-hidden dark:bg-gray-900 dark:border-gray-800">
        <button onClick={() => setFiltersOpen(o => !o)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition">
          <div className="flex items-center gap-3">
            <span className="text-base">🎛️</span>
            <span className="font-semibold text-gray-800 text-sm">Filters</span>
            {filterCount > 0 && <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">{filterCount} active</span>}
          </div>
          <span className={`text-gray-400 text-xs transition-transform inline-block ${filtersOpen ? 'rotate-180' : ''}`}>▼</span>
        </button>

        {filtersOpen && (
          <div className="px-6 pb-5 border-t border-gray-50">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {[
                { label: 'Max Rent', key: 'maxRent', opts: [['','Any price'],['5000','Under ₹5K'],['10000','Under ₹10K'],['15000','Under ₹15K'],['25000','Under ₹25K'],['50000','Under ₹50K']] },
                { label: 'Gender', key: 'genderPreference', opts: [['','Any'],['male','Male only'],['female','Female only'],['any','Co-ed']] },
                { label: 'Room Type', key: 'roomType', opts: [['','All types'],['single','Single'],['double','Double'],['triple','Triple'],['family','Family']] },
                { label: 'Stay Type', key: 'stayType', opts: [['','Any'],['short','Short-term'],['long','Long-term']] },
              ].map(({ label, key, opts }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{label}</label>
                  <select value={filters[key] || ''} onChange={e => setFilters(key, e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-4 justify-end">
              <button onClick={clearFilters} className="px-5 py-2 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-50 transition">Clear all</button>
              <button onClick={applyFilters} className="px-5 py-2 text-sm bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-semibold">Apply filters</button>
            </div>
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {loading ? 'Searching...' : `${pagination.total ?? listings.length} listing${(pagination.total ?? listings.length) !== 1 ? 's' : ''} found`}
        </p>
        {filterCount > 0 && <button onClick={clearFilters} className="text-xs text-blue-600 hover:underline">Clear filters</button>}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-6xl mb-4">🏠</p>
          <p className="text-xl font-bold text-gray-700 mb-2">No listings found</p>
          <p className="text-gray-400 text-sm mb-6">Try a different city or clear your filters</p>
          <button onClick={clearFilters} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map(l => <ListingCard key={l._id} listing={l} onApply={handleApply} />)}
          </div>
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => fetchListings(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-semibold transition ${pagination.page === p ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
