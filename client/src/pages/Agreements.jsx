import { useEffect, useState } from 'react';
import { agreementsAPI, paymentsAPI } from '../services/api';
import { useAuth } from '../hooks/AuthContext';
import { toast } from 'react-hot-toast';

const statusColors = {
  draft: 'bg-gray-100 text-gray-600',
  tenant_signed: 'bg-yellow-50 text-yellow-700',
  owner_signed: 'bg-yellow-50 text-yellow-700',
  active: 'bg-green-50 text-green-700',
  expired: 'bg-red-50 text-red-600',
};

export default function Agreements() {
  const { user } = useAuth();
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [otpModal, setOtpModal] = useState({ open: false, agId: null });
  const [otp, setOtp] = useState('');

  const refreshAgreements = async () => {
    const { data } = await agreementsAPI.getMyAgreements();
    setAgreements(data.agreements || []);
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    refreshAgreements()
      .catch(() => toast.error('Failed to load agreements'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleSign = async () => {
    try {
      await agreementsAPI.sign(otpModal.agId, otp);
      toast.success('Agreement signed!');
      setOtpModal({ open: false, agId: null });
      await refreshAgreements();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to sign');
    }
  };

  const handlePayAgreement = async (agreementId) => {
    const fee = user?.pdfFee || 49;
    if (!confirm(`Mock pay Rs ${fee} to unlock this agreement PDF?`)) return;
    try {
      const { data } = await paymentsAPI.payAgreement(agreementId);
      toast.success('Agreement PDF unlocked');
      setAgreements(p => p.map(ag => ag._id === agreementId ? data.agreement : ag));
    } catch (e) {
      toast.error(e.response?.data?.error || 'Payment failed');
    }
  };

  const handleDownload = async (agreement) => {
    if (agreement.paymentStatus !== 'paid') {
      toast.error('Pay the agreement document fee before download');
      return;
    }

    try {
      const { data } = await agreementsAPI.download(agreement._id);
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `roomsync-agreement-${agreement._id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to download PDF');
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20 text-gray-500">
        Please <a href="/login" className="text-blue-600 hover:underline">login</a> to view agreements.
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Agreements</h1>
        <p className="text-sm text-gray-500 mt-1">Charge a document fee before users download the rental agreement PDF.</p>
      </div>

      {agreements.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-xl mb-2">No agreements yet</p>
          <p className="text-sm">Agreements are created after an application is verified</p>
        </div>
      ) : (
        <div className="space-y-4">
          {agreements.map(ag => (
            <div key={ag._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-gray-900">{ag.listing?.title || 'Agreement'}</h2>
                  <p className="text-sm text-gray-500">
                    {ag.tenant?.name} to {ag.owner?.name} | Rs {ag.terms?.rent?.toLocaleString()}/mo
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[ag.status] || 'bg-gray-100 text-gray-600'}`}>
                    {ag.status?.replace('_', ' ')}
                  </span>
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${ag.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {ag.paymentStatus === 'paid' ? 'PDF paid' : 'PDF fee due'}
                  </span>
                </div>
              </div>

              <div className="text-xs text-gray-500 mb-3">
                {ag.terms?.startDate && <span>From {new Date(ag.terms.startDate).toLocaleDateString()}</span>}
                {ag.terms?.endDate && <span> to {new Date(ag.terms.endDate).toLocaleDateString()}</span>}
              </div>

              <div className="flex flex-wrap gap-2">
                {ag.paymentStatus !== 'paid' && (
                  <button onClick={() => handlePayAgreement(ag._id)}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700">
                    Pay PDF fee Rs {user?.pdfFee || ag.documentFeeAmount || 49}
                  </button>
                )}
                <button onClick={() => handleDownload(ag)}
                  className={`${ag.paymentStatus === 'paid' ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-gray-50 text-gray-400 cursor-not-allowed'} px-4 py-2 rounded-lg text-sm`}>
                  Download PDF
                </button>
                {['draft', 'tenant_signed', 'owner_signed'].includes(ag.status) && (
                  <button onClick={() => setOtpModal({ open: true, agId: ag._id })}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                    Sign agreement
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {otpModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Sign agreement</h2>
            <p className="text-sm text-gray-500 mb-4">Enter your OTP to digitally sign this agreement.</p>
            <input value={otp} onChange={e => setOtp(e.target.value)} placeholder="Enter OTP"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <div className="flex gap-3">
              <button onClick={() => setOtpModal({ open: false, agId: null })} className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm">Cancel</button>
              <button onClick={handleSign} className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700">Sign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
