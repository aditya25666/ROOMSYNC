import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { paymentsAPI } from '../services/api';
import { useAuth } from '../hooks/AuthContext';

const planOrder = ['single_listing', 'monthly_10', 'half_yearly_35', 'yearly_60', 'pro_yearly'];

const planLabels = {
  single_listing: {
    period: 'one-time',
    accent: 'border-sky-100 dark:border-sky-500/30',
    button: 'bg-sky-600 hover:bg-sky-700',
    highlights: ['1 paid listing', 'Special user badge', 'Rs 49 PDF charge']
  },
  monthly_10: {
    period: 'per month',
    accent: 'border-blue-100 dark:border-blue-500/30',
    button: 'bg-blue-600 hover:bg-blue-700',
    highlights: ['10 listings', 'Special user badge', 'Rs 49 PDF charge']
  },
  half_yearly_35: {
    period: 'half yearly',
    accent: 'border-indigo-100 dark:border-indigo-500/30',
    button: 'bg-indigo-600 hover:bg-indigo-700',
    highlights: ['35 listings', 'Special user badge', 'Rs 49 PDF charge']
  },
  yearly_60: {
    period: 'per year',
    accent: 'border-emerald-100 dark:border-emerald-500/30',
    button: 'bg-emerald-600 hover:bg-emerald-700',
    highlights: ['60 listings', 'Special user badge', 'Rs 49 PDF charge']
  },
  pro_yearly: {
    period: 'per year',
    accent: 'border-amber-200 ring-2 ring-amber-100 dark:border-amber-400/40 dark:ring-amber-400/20',
    button: 'bg-gray-950 hover:bg-gray-800',
    highlights: ['Priority display', 'Pro badge', '60 listings', 'Rs 9 PDF charge']
  }
};

export default function Upgrade() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState('');

  useEffect(() => {
    paymentsAPI.plans()
      .then(({ data }) => setPlans(data.plans || []))
      .catch(() => toast.error('Failed to load upgrade plans'))
      .finally(() => setLoading(false));
  }, []);

  const sortedPlans = useMemo(() => {
    return [...plans].sort((a, b) => planOrder.indexOf(a.id) - planOrder.indexOf(b.id));
  }, [plans]);

  const handlePurchase = async (planId) => {
    if (!user) {
      toast.error('Please login to upgrade');
      return;
    }

    const plan = plans.find(item => item.id === planId);
    if (!confirm(`Mock pay Rs ${plan?.amount || ''} for ${plan?.name || 'this plan'}?`)) return;

    try {
      setBuying(planId);
      const { data } = await paymentsAPI.purchasePlan(planId);
      localStorage.setItem('user', JSON.stringify(data.user));
      toast.success(`${data.user.subscriptionName} activated`);
      window.location.reload();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Upgrade failed');
    } finally {
      setBuying('');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8 overflow-hidden rounded-3xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-950 dark:text-gray-100">Upgrade</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            Pick a paid plan to post listings, unlock lower PDF charges, and earn better visibility.
          </p>
        </div>
        {user?.subscriptionPlan && user.subscriptionPlan !== 'free' && (
          <div className="rounded-2xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <p className="font-semibold text-gray-900">{user.subscriptionName}</p>
            <p className="text-gray-500">
              {user.listingLimit} listings | Rs {user.pdfFee || 49} PDF charge
            </p>
          </div>
        )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {sortedPlans.map(plan => {
          const meta = planLabels[plan.id] || {};
          const isCurrent = user?.subscriptionPlan === plan.id;

          return (
            <div key={plan.id} className={`flex min-h-[360px] flex-col rounded-2xl border bg-white p-5 shadow-sm hover:-translate-y-1 hover:shadow-xl dark:bg-gray-900 ${meta.accent || 'border-gray-100 dark:border-gray-800'}`}>
              <div className="mb-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-gray-950 dark:text-gray-100">{plan.name}</h2>
                  {plan.badge === 'pro' ? (
                    <span className="rounded-full bg-gray-950 px-2.5 py-1 text-xs font-bold text-white dark:bg-amber-400 dark:text-gray-950">Pro</span>
                  ) : (
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-200">Special</span>
                  )}
                </div>
                <div className="mt-4">
                  <span className="text-3xl font-black text-gray-950 dark:text-gray-100">Rs {plan.amount}</span>
                  <span className="ml-1 text-sm text-gray-500">{meta.period}</span>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                {(meta.highlights || []).map(item => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-600" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs leading-5 text-gray-500">{plan.description}</p>

              <button
                onClick={() => handlePurchase(plan.id)}
                disabled={buying === plan.id || isCurrent}
                className={`mt-auto rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-gray-300 ${meta.button || 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {isCurrent ? 'Current plan' : buying === plan.id ? 'Processing...' : 'Upgrade now'}
              </button>
            </div>
          );
        })}
      </div>

      {!user && (
        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
          Login first to activate a plan on your account. <Link to="/login" className="font-semibold underline">Go to login</Link>
        </div>
      )}
    </div>
  );
}
