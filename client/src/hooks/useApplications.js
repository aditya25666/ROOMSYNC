import { useState, useCallback, useEffect } from 'react';
import { applicationsAPI } from '../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from './AuthContext';

export const useApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const applyToListing = useCallback(async (listingId) => {
    try {
      setLoading(true);
      const { data } = await applicationsAPI.apply(listingId);
      toast.success('Application submitted successfully!');
      return data;
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to apply');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const verifyOTP = useCallback(async (applicationId, otp) => {
    try {
      setLoading(true);
      const { data } = await applicationsAPI.verifyOtp(applicationId, otp);
      toast.success('Verified! Slot confirmed.');
      return data;
    } catch (error) {
      toast.error(error.response?.data?.error || 'OTP verification failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMyApplications = useCallback(async () => {
    try {
      setLoading(true);
      // Implementation depends on your API
      const { data } = await applicationsAPI.getAll({ type: 'tenant' });
      setApplications(data.applications);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  const selectApplicant = useCallback(async (applicationId) => {
    if (!user) throw new Error('Must be logged in');
    try {
      setLoading(true);
      const { data } = await applicationsAPI.selectApplicant(applicationId);
      toast.success('Applicant selected! OTP sent.');
      return data;
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to select applicant');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    applications,
    loading,
    applyToListing,
    verifyOTP,
    getMyApplications,
    selectApplicant
  };
};