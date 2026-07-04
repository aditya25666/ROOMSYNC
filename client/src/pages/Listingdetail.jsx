import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingsAPI, applicationsAPI } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { toast } from 'react-hot-toast';
import MapEmbed from '../components/MapEmbed';
import { RatingSummary } from '../components/RatingControl';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applications, setApplications] = useState([]);
  const [otpModal, setOtpModal] = useState({ open: false, appId: null, otp: '' });
  const [otp, setOtp] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationMonths, setDurationMonths] = useState(12);

  const isOwner = user && listing?.owner?._id?.toString() === (user.id || user._id)?.toString();

  useEffect(() => {
    listingsAPI.getOne(id)
      .then(({ data }) => setListing(data.listing))
      .catch(() => toast.error('Listing not found'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (isOwner) {
      applicationsAPI.getAll({ type: 'owner', listingId: id }).then(({ data }) => setApplications(data.applications || [])).catch(() => {});
    }
  }, [isOwner, id]);

  const handleApply = async () => {
    if (!user) { toast.error('Please login to apply'); return; }
    setApplying(true);
    try { await applicationsAPI.apply(id); toast.success('Applied successfully!'); }
    catch (e) { toast.error(e.response?.data?.error || 'Failed to apply'); }
    finally { setApplying(false); }
  };

  const handleSelect = async (appId) => {
    try {
      const { data } = await applicationsAPI.selectApplicant(appId);
      toast.success('Applicant selected! OTP sent.');
      setOtp('');
      setOtpModal({ open: true, appId, otp: data.otp || '' });
    }
    catch (e) { toast.error(e.response?.data?.error || 'Failed to select'); }
  };

  const handleVerifyOtp = async () => {
    try {
      await applicationsAPI.ownerConfirm(otpModal.appId, { otp, startDate, durationMonths });
      toast.success('Tenant confirmed and agreement generated!');
      setOtpModal({ open: false, appId: null, otp: '' });
      const { data } = await applicationsAPI.getAll({ type: 'owner', listingId: id });
      setApplications(data.applications || []);
    }
    catch (e) { toast.error(e.response?.data?.error || 'Invalid OTP'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  if (!listing) return <div className="text-center py-20 text-gray-400">Listing not found</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate(-1)} className="text-blue-600 text-sm mb-4 hover:underline">← Back</button>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{listing.title}</h1>
          <span className="text-2xl font-bold text-blue-600">₹{listing.rent?.toLocaleString()}<span className="text-sm font-normal text-gray-400">/mo</span></span>
        </div>

        <p className="text-gray-500 mb-4">{listing.location?.area}, {listing.location?.city}</p>

        <div className="flex flex-wrap gap-2 mb-6">
          {listing.roomType && <span className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full">{listing.roomType}</span>}
          {listing.genderPreference && <span className="bg-purple-50 text-purple-700 text-xs px-3 py-1 rounded-full">{listing.genderPreference} only</span>}
          {listing.stayType && <span className="bg-green-50 text-green-700 text-xs px-3 py-1 rounded-full">{listing.stayType}</span>}
        </div>

        <div className="mb-6">
          <h2 className="font-semibold text-gray-800 mb-2">Description</h2>
          <p className="text-gray-600 text-sm leading-relaxed">{listing.description}</p>
        </div>

        {listing.amenities?.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-gray-800 mb-2">Amenities</h2>
            <div className="flex flex-wrap gap-2">{listing.amenities.map(a => <span key={a} className="bg-gray-100 text-gray-700 text-xs px-3 py-1 rounded-full">{a}</span>)}</div>
          </div>
        )}

        <div className="mb-6">
          <h2 className="font-semibold text-gray-800 mb-2">Location</h2>
          <MapEmbed location={listing.location} title={`${listing.title} location`} />
        </div>

        <div className="mb-6 p-4 bg-gray-50 rounded-xl">
          <h2 className="font-semibold text-gray-800 mb-1">Posted by</h2>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <p className="text-gray-600">{listing.owner?.name} | {listing.owner?.organization}</p>
            <RatingSummary rating={listing.owner?.rating} count={listing.owner?.ratingCount} />
          </div>
        </div>

        {!isOwner && user && (
          <button onClick={handleApply} disabled={applying}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition disabled:opacity-50">
            {applying ? 'Applying...' : 'Apply for this room'}
          </button>
        )}

        {!user && (
          <p className="text-center text-sm text-gray-500 mt-4"><a href="/login" className="text-blue-600 hover:underline">Login</a> to apply</p>
        )}

        {isOwner && applications.length > 0 && (
          <div className="mt-8">
            <h2 className="font-semibold text-gray-800 mb-4">Applications ({applications.length})</h2>
            <div className="space-y-3">
              {applications.map(app => (
                <div key={app._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <p className="font-medium text-gray-800">{app.applicant?.name || 'Applicant'}</p>
                    <p className="text-xs text-gray-500">{app.applicant?.organization || 'N/A'} · {app.status}</p>
                  </div>
                  {app.status === 'pending' && (
                    <button onClick={() => handleSelect(app._id)} className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-green-700">Confirm Tenant</button>
                  )}
                  {app.status === 'selected' && (
                    <button onClick={() => handleSelect(app._id)} className="bg-amber-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-amber-600">Resend OTP</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {otpModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Enter OTP</h2>
            <p className="text-sm text-gray-500 mb-4">The applicant received an OTP. Ask them for it to confirm.</p>
            {otpModal.otp && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-amber-800 font-mono text-xl tracking-widest text-center mb-4">
                {otpModal.otp}
              </div>
            )}
            <input value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter OTP"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <div className="grid grid-cols-2 gap-3 mb-4">
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <select value={durationMonths} onChange={e => setDurationMonths(Number(e.target.value))}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {[3, 6, 11, 12, 18, 24].map(months => <option key={months} value={months}>{months} months</option>)}
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setOtpModal({ open: false, appId: null, otp: '' })} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm">Cancel</button>
              <button onClick={handleVerifyOtp} className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
