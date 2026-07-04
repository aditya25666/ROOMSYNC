import { useState } from 'react';
import { 
  ChevronDownIcon, 
  MapPinIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  CalendarIcon,
  HomeIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { useListings } from '../hooks/useListings';

const Filters = () => {
  const [open, setOpen] = useState(false);
  const { filters, setFilters, applyFilters, clearFilters } = useListings();

  // Calculate count excluding structural keys like 'page' or 'limit'
  const filterCount = Object.entries(filters).filter(([key, value]) => 
    value && !['page', 'limit'].includes(key)
  ).length;

  const handleClear = (e) => {
    e.stopPropagation();
    clearFilters();
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 mb-8 card-hover max-w-6xl mx-auto border border-gray-100">
      {/* Filter Header */}
      <div 
        className="flex items-center justify-between cursor-pointer group"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-200">
            <MapPinIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Find your Match</h3>
            <div className="flex items-center space-x-2 mt-1">
               <p className="text-sm text-gray-500">Filter by budget, preference, and more</p>
               {filterCount > 0 && (
                <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-bold animate-fade-in">
                  {filterCount} Active
                </span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          {filterCount > 0 && (
            <button 
              onClick={handleClear}
              className="text-sm text-gray-400 hover:text-red-500 transition-colors font-medium"
            >
              Clear All
            </button>
          )}
          <ChevronDownIcon className={`w-6 h-6 text-gray-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {/* Filter Options */}
      {open && (
        <div className="mt-8 pt-8 border-t border-gray-100 animate-slide-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Budget Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <CurrencyDollarIcon className="w-4 h-4 mr-2 text-primary-600" />
                Max Budget
              </label>
              <select 
                value={filters.maxRent || ''} 
                onChange={(e) => setFilters('maxRent', e.target.value)}
                className="input-field"
              >
                <option value="">Any Price</option>
                <option value="5000">Under ₹5,000</option>
                <option value="10000">Under ₹10,000</option>
                <option value="15000">Under ₹15,000</option>
                <option value="25000">Under ₹25,000</option>
              </select>
            </div>

            {/* Gender Preference */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <UserGroupIcon className="w-4 h-4 mr-2 text-primary-600" />
                Gender Preference
              </label>
              <select 
                value={filters.genderPreference || ''} 
                onChange={(e) => setFilters('genderPreference', e.target.value)}
                className="input-field"
              >
                <option value="">Any Gender</option>
                <option value="male">Male Only</option>
                <option value="female">Female Only</option>
                <option value="any">Co-ed / Any</option>
              </select>
            </div>

            {/* Room Type */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <HomeIcon className="w-4 h-4 mr-2 text-primary-600" />
                Room Type
              </label>
              <select 
                value={filters.roomType || ''} 
                onChange={(e) => setFilters('roomType', e.target.value)}
                className="input-field"
              >
                <option value="">All Types</option>
                <option value="single">Single Room</option>
                <option value="shared">Shared Room</option>
                <option value="pg">PG / Hostel</option>
              </select>
            </div>

            {/* Stay Duration */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <CalendarIcon className="w-4 h-4 mr-2 text-primary-600" />
                Stay Type
              </label>
              <select 
                value={filters.stayType || ''} 
                onChange={(e) => setFilters('stayType', e.target.value)}
                className="input-field"
              >
                <option value="">Any Duration</option>
                <option value="short">Short Term ( &lt; 6 mo )</option>
                <option value="long">Long Term ( 6+ mo )</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-end space-y-3 sm:space-y-0 sm:space-x-4">
            <button 
              onClick={applyFilters}
              className="btn-primary w-full sm:w-auto flex items-center justify-center"
            >
              <ArrowPathIcon className="w-4 h-4 mr-2" />
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Filters;