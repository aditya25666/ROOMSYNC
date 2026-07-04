import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/AuthContext';
import api from '../services/api';
import RatingControl, { RatingSummary } from '../components/RatingControl';

function OtpModal({ application, otp: generatedOtp, onSuccess, onClose }) {
  const [otp, setOtp] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationMonths, setDurationMonths] = useState(12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const { data } = await api.post(`/applications/${application._id}/owner-confirm`, {
        otp,
        startDate,
        durationMonths
      });
      onSuccess(data);
    } catch (err) {
      setError(err.response?.data?.error || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">#</div>
              <div>
                <h2 className="text-white font-bold text-lg">Confirm Tenant</h2>
                <p className="text-blue-100 text-sm">OTP Verification Required</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/70 hover:text-white text-2xl font-bold">x</button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <p className="text-sm font-semibold text-blue-800 mb-1">Confirming Tenant</p>
            <p className="text-blue-900 font-bold text-lg">{application.applicant?.name}</p>
            <p className="text-blue-700 text-sm">{application.applicant?.phone || 'N/A'} - {application.listing?.title}</p>
          </div>

          {generatedOtp && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Demo Mode OTP</p>
              <p className="text-3xl font-mono font-bold text-amber-800 tracking-widest">{generatedOtp}</p>
              <p className="text-xs text-amber-600 mt-1">Valid for 15 minutes</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Enter 6-Digit OTP</label>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="------"
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-2xl font-mono tracking-widest focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Duration</label>
              <select
                value={durationMonths}
                onChange={e => setDurationMonths(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {[3, 6, 11, 12, 18, 24].map(months => (
                  <option key={months} value={months}>{months} months</option>
                ))}
              </select>
            </div>
          </div>

          {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-700 text-sm">{error}</div>}

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50">Cancel</button>
            <button
              onClick={handleSubmit}
              disabled={loading || otp.length !== 6}
              className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Confirming...' : 'Confirm Tenant'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SuccessModal({ result, onClose }) {
  const canDownload = !!result.agreement?._id;

  const handleDownload = async () => {
    try {
      const { data } = await api.get(`/agreements/${result.agreement._id}/download`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `roomsync-agreement-${result.agreement._id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to download PDF');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">OK</div>
            <div>
              <h2 className="text-white font-bold text-xl">Tenant Confirmed!</h2>
              <p className="text-green-100 text-sm">Agreement created successfully</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-green-50 rounded-xl p-4 border border-green-100 text-sm text-green-800 space-y-1">
            <p><strong>Property:</strong> {result.agreement?.listing?.title}</p>
            <p><strong>Tenant:</strong> {result.agreement?.tenant?.name}</p>
            <p><strong>Rent:</strong> Rs. {result.agreement?.terms?.rent?.toLocaleString('en-IN')}/month</p>
          </div>

          {canDownload ? (
            <Link
              to="/agreements"
              className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700"
            >
              Pay PDF Fee & Download
            </Link>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-700 text-sm text-center">
              Agreement created. PDF will be available shortly.
            </div>
          )}

          <button onClick={onClose} className="w-full border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-semibold hover:bg-gray-50">Close</button>
        </div>
      </div>
    </div>
  );
}

export default function OwnerApplications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [otpModal, setOtpModal] = useState(null);
  const [successModal, setSuccessModal] = useState(null);
  const [actionLoading, setActionLoading] = useState({});

  const fetchApplications = () => {
    setLoading(true);
    api.get('/applications/owner')
      .then(({ data }) => {
        setApplications(data.applications || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    if (user?.id || user?._id) fetchApplications();
  }, [user]);

  const handleConfirmTenant = async (app) => {
    setActionLoading(prev => ({ ...prev, [app._id]: 'selecting' }));
    try {
      const { data } = await api.patch(`/applications/${app._id}/select`);
      setOtpModal({ application: app, otp: data.otp });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to initiate confirmation');
    } finally {
      setActionLoading(prev => ({ ...prev, [app._id]: null }));
    }
  };

  const handleOtpSuccess = (result) => {
    setOtpModal(null);
    setSuccessModal(result);
    fetchApplications();
  };

  const handleReject = async (app) => {
    if (!window.confirm(`Reject ${app.applicant?.name}'s application?`)) return;
    setActionLoading(prev => ({ ...prev, [app._id]: 'rejecting' }));
    try {
      await api.patch(`/applications/${app._id}/reject`);
      fetchApplications();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to reject');
    } finally {
      setActionLoading(prev => ({ ...prev, [app._id]: null }));
    }
  };

  const statusColor = (status) => ({
    pending: 'bg-yellow-100 text-yellow-800',
    selected: 'bg-blue-100 text-blue-800',
    confirmed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-700'
  }[status] || 'bg-gray-100 text-gray-600');

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please login</h2>
          <Link to="/login" className="px-6 py-2 bg-blue-600 text-white rounded-xl">Go to Login</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <>
      {otpModal && (
        <OtpModal
          application={otpModal.application}
          otp={otpModal.otp}
          onSuccess={handleOtpSuccess}
          onClose={() => setOtpModal(null)}
        />
      )}
      {successModal && <SuccessModal result={successModal} onClose={() => setSuccessModal(null)} />}

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Applications Received <span className="text-lg font-normal text-gray-400">({applications.length})</span>
          </h1>
          <Link to="/my-listings" className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium">My Listings</Link>
        </div>

        {applications.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm border p-12">
            <div className="text-5xl mb-6">--</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No applications yet</h3>
            <p className="text-gray-500 mb-8">When tenants apply to your listings, they will appear here.</p>
            <Link to="/create-listing" className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium">Post Your First Listing</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map(app => (
              <div key={app._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">{app.listing?.title || 'N/A'}</h3>
                    <p className="text-gray-600">Rs. {app.listing?.rent?.toLocaleString() || 'N/A'}/month - {app.listing?.location?.city || 'N/A'}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ml-4 ${statusColor(app.status)}`}>
                    {app.status?.toUpperCase()}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-xl text-sm">
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">Applicant Details</p>
                    <p><strong>Name:</strong> {app.applicant?.name || 'N/A'}</p>
                    <p><strong>Phone:</strong> {app.applicant?.phone || 'N/A'}</p>
                    <p><strong>Organization:</strong> {app.applicant?.organization || 'N/A'}</p>
                    <div className="mt-2">
                      <RatingSummary rating={app.applicant?.rating} count={app.applicant?.ratingCount} />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-2">Profile</p>
                    <p><strong>Age:</strong> {app.applicant?.age || 'N/A'}</p>
                    <p><strong>Gender:</strong> {app.applicant?.gender || 'N/A'}</p>
                  </div>
                </div>

                {app.status === 'confirmed' && (
                  <>
                    <div className="flex items-center gap-2 px-4 py-3 bg-green-50 border border-green-200 rounded-xl mb-3">
                      <span className="text-green-600">OK</span>
                      <span className="text-green-800 font-semibold text-sm">Tenant confirmed - Agreement generated</span>
                      <Link to="/agreements" className="ml-auto text-sm text-blue-600 hover:underline font-medium">View Agreement</Link>
                    </div>
                    {app.applicant?._id && (
                      <div className="mb-4">
                        <RatingControl
                          applicationId={app._id}
                          revieweeId={app.applicant._id}
                          revieweeName={app.applicant.name || 'tenant'}
                          onRated={fetchApplications}
                        />
                      </div>
                    )}
                  </>
                )}

                {app.status === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleConfirmTenant(app)}
                      disabled={!!actionLoading[app._id]}
                      className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {actionLoading[app._id] === 'selecting' ? 'Generating OTP...' : 'Confirm Tenant'}
                    </button>
                    <button
                      onClick={() => handleReject(app)}
                      disabled={!!actionLoading[app._id]}
                      className="flex-1 bg-red-500 text-white py-3 px-6 rounded-xl hover:bg-red-600 font-semibold disabled:opacity-50"
                    >
                      {actionLoading[app._id] === 'rejecting' ? 'Rejecting...' : 'Reject'}
                    </button>
                  </div>
                )}

                {app.status === 'selected' && (
                  <div className="pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleConfirmTenant(app)}
                      className="w-full bg-amber-500 text-white py-3 rounded-xl hover:bg-amber-600 font-semibold"
                    >
                      Resend OTP & Confirm
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
