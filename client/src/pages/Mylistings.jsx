import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/AuthContext';

export default function MyListings() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyListings = async () => {
    try {
      const { data } = await listingsAPI.myListings();
      setListings(data.listings);
    } catch {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchMyListings();
  }, [user]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await listingsAPI.delete(id);
      toast.success('Listing deleted');
      setListings(p => p.filter(l => l._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 text-gray-500">
        Please <a href="/login" className="text-blue-600 hover:underline">login</a> to view your listings.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My listings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Current plan: {user.subscriptionName || 'Free'} | Listing limit: {user.listingLimit || 0}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/upgrade" className="bg-gray-950 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-800 transition">
            Upgrade plan
          </Link>
          <Link to="/create-listing" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm hover:bg-blue-700 transition">
            + New listing
          </Link>
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-xl mb-2">No listings yet</p>
          <Link to="/create-listing" className="text-blue-600 hover:underline text-sm">Create your first listing</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map(listing => {
            const isFeatured = listing.featuredUntil && new Date(listing.featuredUntil) > new Date();

            return (
              <div key={listing._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900">{listing.title}</h2>
                  <p className="text-sm text-gray-500">
                    {listing.location?.city} | Rs {listing.rent?.toLocaleString()}/mo | {listing.roomType}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full inline-block ${listing.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {listing.isActive ? 'Active' : 'Inactive'}
                    </span>
                    {isFeatured && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                        Featured until {new Date(listing.featuredUntil).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/listing/${listing._id}`} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200">View</Link>
                  <button onClick={() => handleDelete(listing._id)} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-100">Delete</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
