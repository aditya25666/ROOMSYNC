import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useApplications } from '../hooks/useApplications';
import { useAuth } from '../hooks/AuthContext';
import RatingControl, { RatingSummary } from '../components/RatingControl';

const statusColors = {
  pending: 'bg-yellow-50 text-yellow-700',
  selected: 'bg-blue-50 text-blue-700',
  confirmed: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-600',
  withdrawn: 'bg-gray-50 text-gray-600',
};

export default function MyApplications() {
  const { user } = useAuth();
  const { applications, loading, getMyApplications } = useApplications();

  useEffect(() => {
    if (user) getMyApplications();
  }, [user]);

  const withdrawApplication = async (applicationId) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await api.delete(`/applications/${applicationId}/withdraw`);
      getMyApplications();
      alert('Withdrawn!');
    } catch {
      alert('Failed to withdraw');
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 text-gray-500">
        Please <a href="/login" className="text-blue-600 hover:underline">login</a> to view your applications.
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
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Applications</h1>

      {applications.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-xl mb-2">No applications yet</p>
          <Link to="/" className="text-blue-600 hover:underline text-sm">Browse listings to apply</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <div key={app._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-semibold text-gray-900 text-lg">{app.listing?.title || 'Listing'}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {app.listing?.location?.city} | Rs {app.listing?.rent?.toLocaleString()}/mo
                  </p>
                  {app.owner && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                      <span>Owner: {app.owner.name}</span>
                      <RatingSummary rating={app.owner.rating} count={app.owner.ratingCount} compact />
                    </div>
                  )}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[app.status] || 'bg-gray-100 text-gray-600'}`}>
                  {app.status}
                </span>
              </div>

              {app.status === 'selected' && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                  <p className="text-sm text-blue-800 font-medium">Selected! Check OTP to confirm.</p>
                </div>
              )}

              {app.status === 'confirmed' && (
                <>
                  <div className="mb-4 p-3 bg-green-50 border border-green-100 rounded-lg">
                    <p className="text-sm text-green-800 font-medium">Confirmed! Check agreements.</p>
                  </div>
                  {app.owner?._id && (
                    <div className="mb-4">
                      <RatingControl
                        applicationId={app._id}
                        revieweeId={app.owner._id}
                        revieweeName={app.owner.name || 'owner'}
                        onRated={getMyApplications}
                      />
                    </div>
                  )}
                </>
              )}

              {app.status === 'pending' && (
                <div className="pt-3 border-t border-gray-100">
                  <button
                    onClick={() => withdrawApplication(app._id)}
                    className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all shadow-sm"
                  >
                    Withdraw Application
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
