import { useState, useCallback, useEffect } from 'react';
import { listingsAPI } from '../services/api';
import { toast } from 'react-hot-toast';

export const useListings = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({});

  const fetchListings = useCallback(async (page = 1, customFilters = {}) => {
    try {
      setLoading(true);
      const params = { 
        page, 
        limit: 12, 
        ...filters, 
        ...customFilters 
      };
      
      const { data } = await listingsAPI.getAll(params);
      setListings(data.listings);
      setPagination(data.pagination);
    } catch (error) {
      toast.error('Failed to load listings');
      console.error('Listings error:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const applyFilters = useCallback(() => {
    fetchListings(1);
  }, [fetchListings]);

  const clearFilters = useCallback(() => {
    setFilters({});
    fetchListings(1, {});
  }, [fetchListings]);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined
    }));
  }, []);

  // Initial load
  useEffect(() => {
    fetchListings(1);
  }, []);

  return {
    listings,
    loading,
    filters,
    setFilters: updateFilter,
    pagination,
    fetchListings,
    applyFilters,
    clearFilters,
    refetch: () => fetchListings(1, filters)
  };
};