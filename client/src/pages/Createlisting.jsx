import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../hooks/AuthContext';
import MapEmbed from '../components/MapEmbed';

const AMENITIES = [
  { label: 'WiFi', icon: '📶' }, { label: 'AC', icon: '❄️' },
  { label: 'Parking', icon: '🚗' }, { label: 'Laundry', icon: '🧺' },
  { label: 'Kitchen', icon: '🍳' }, { label: 'Gym', icon: '💪' },
  { label: 'Security', icon: '🔒' }, { label: 'Power Backup', icon: '⚡' },
  { label: 'Water 24/7', icon: '💧' }, { label: 'CCTV', icon: '📷' },
  { label: 'Furnished', icon: '🛋️' }, { label: 'Geyser', icon: '🚿' },
  { label: 'Lift', icon: '🛗' }, { label: 'Housekeeping', icon: '🧹' },
];

const ROOM_SIZES = [
  { value: '1rk', label: '1 RK' }, { value: 'studio', label: 'Studio' },
  { value: '1bhk', label: '1 BHK' }, { value: '2bhk', label: '2 BHK' },
  { value: '3bhk', label: '3 BHK' }, { value: '4bhk', label: '4 BHK' },
  { value: 'villa', label: 'Villa' },
];

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
      <h2 className="font-semibold text-gray-800 mb-4 pb-3 border-b border-gray-50 flex items-center gap-2">{title}</h2>
      {children}
    </div>
  );
}

export default function CreateListing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [ruleInput, setRuleInput] = useState('');
  const fileRef = useRef();
  const [form, setForm] = useState({
    title: '', description: '', rent: '', pricingType: 'monthly',
    type: 'owner', roomType: 'single', roomSize: '1bhk',
    genderPreference: 'any', stayType: 'long',
    totalSlots: '1', occupiedSlots: '0',
    location: { city: '', address: '', state: '', lat: '', lng: '' },
    amenities: [], rules: [],
  });

  const set = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));
  const setLoc = (key) => (e) => setForm(p => ({ ...p, location: { ...p.location, [key]: e.target.value } }));
  const toggleAmenity = (a) => setForm(p => ({
    ...p, amenities: p.amenities.includes(a) ? p.amenities.filter(x => x !== a) : [...p.amenities, a]
  }));
  const addRule = () => {
    if (ruleInput.trim()) { setForm(p => ({ ...p, rules: [...p.rules, ruleInput.trim()] })); setRuleInput(''); }
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 6) { toast.error('Max 6 images allowed'); return; }
    files.forEach(file => {
      if (file.size > 2 * 1024 * 1024) { toast.error(`${file.name} is too large. Max 2MB per image.`); return; }
      const reader = new FileReader();
      reader.onload = (ev) => setImages(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx) => setImages(p => p.filter((_, i) => i !== idx));

  if (!user) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Please <a href="/login" className="text-blue-600 hover:underline">login</a> to create a listing.</p>
    </div>
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await listingsAPI.create({
        ...form,
        rent: Number(form.rent),
        totalSlots: Number(form.totalSlots),
        occupiedSlots: Number(form.occupiedSlots),
        location: {
          ...form.location,
          lat: form.location.lat === '' ? undefined : Number(form.location.lat),
          lng: form.location.lng === '' ? undefined : Number(form.location.lng),
        },
        images,
      });
      toast.success('Listing published!');
      navigate('/my-listings');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create listing');
    } finally { setLoading(false); }
  };

  const available = Number(form.totalSlots) - Number(form.occupiedSlots);

  return (
    <div className="max-w-2xl mx-auto pb-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Create a listing</h1>
        <p className="text-sm text-gray-500 mt-1">Fill in details to publish your room</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Images */}
        <Section title="📸 Photos">
          <div className="grid grid-cols-3 gap-3 mb-3">
            {images.map((src, i) => (
              <div key={i} className="relative group aspect-video rounded-xl overflow-hidden border border-gray-100">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center">✕</button>
                {i === 0 && <span className="absolute bottom-1.5 left-1.5 bg-black bg-opacity-60 text-white text-xs px-2 py-0.5 rounded-full">Cover</span>}
              </div>
            ))}
            {images.length < 6 && (
              <button type="button" onClick={() => fileRef.current.click()}
                className="aspect-video rounded-xl border-2 border-dashed border-gray-200 hover:border-blue-400 flex flex-col items-center justify-center gap-1 text-gray-400 hover:text-blue-500 transition">
                <span className="text-2xl">+</span>
                <span className="text-xs">Add photo</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImages} />
          <p className="text-xs text-gray-400">Up to 6 photos · Max 2MB each · First photo is the cover</p>
        </Section>

        {/* Basic info */}
        <Section title="📋 Basic Info">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input required value={form.title} onChange={set('title')}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. Spacious 2BHK flat near Metro, Andheri" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={set('description')} rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Describe the flat, nearby transport, market, college, etc." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Listing type *</label>
              <div className="grid grid-cols-2 gap-3">
                {[['owner', '🏠 I am the owner'], ['tenant', '🙋 Looking for roommate']].map(([v, l]) => (
                  <button type="button" key={v} onClick={() => setForm(p => ({ ...p, type: v }))}
                    className={`py-2.5 rounded-xl text-sm border font-medium transition ${form.type === v ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* Room details */}
        <Section title="🏠 Room Details">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room size *</label>
              <div className="flex flex-wrap gap-2">
                {ROOM_SIZES.map(({ value, label }) => (
                  <button type="button" key={value} onClick={() => setForm(p => ({ ...p, roomSize: value }))}
                    className={`px-4 py-2 rounded-xl text-sm border font-medium transition ${form.roomSize === value ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Room type *</label>
                <select value={form.roomType} onChange={set('roomType')}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="triple">Triple</option>
                  <option value="family">Family</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                <select value={form.genderPreference} onChange={set('genderPreference')}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="any">Any / Co-ed</option>
                  <option value="male">Male only</option>
                  <option value="female">Female only</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Stay type *</label>
                <select value={form.stayType} onChange={set('stayType')}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="long">Long-term (6+ mo)</option>
                  <option value="short">Short-term</option>
                </select>
              </div>
            </div>
          </div>
        </Section>

        {/* Pricing & occupancy */}
        <Section title="💰 Pricing & Occupancy">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rent (₹) *</label>
              <input type="number" required value={form.rent} onChange={set('rent')}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="12000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Per</label>
              <select value={form.pricingType} onChange={set('pricingType')}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="monthly">Month</option>
                <option value="weekly">Week</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Total slots *</label>
              <input type="number" required min="1" max="20" value={form.totalSlots} onChange={set('totalSlots')}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Currently occupied</label>
              <input type="number" min="0" max={form.totalSlots} value={form.occupiedSlots} onChange={set('occupiedSlots')}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          {/* Live occupancy preview */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-medium text-gray-700">Occupancy preview</span>
              <span className={`font-bold ${available > 0 ? 'text-green-600' : 'text-red-500'}`}>
                {available > 0 ? `${available} slot${available !== 1 ? 's' : ''} available` : 'Fully occupied'}
              </span>
            </div>
            <div className="flex gap-1.5">
              {Array.from({ length: Number(form.totalSlots) || 1 }).map((_, i) => (
                <div key={i} className={`flex-1 h-3 rounded-full ${i < Number(form.occupiedSlots) ? 'bg-orange-400' : 'bg-green-400'}`} />
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-400 mt-1.5">
              <span>🟠 Occupied: {form.occupiedSlots}</span>
              <span>🟢 Free: {available}</span>
            </div>
          </div>
        </Section>

        {/* Location */}
        <Section title="📍 Location">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input required value={form.location.city} onChange={setLoc('city')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Mumbai" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input value={form.location.state} onChange={setLoc('state')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Maharashtra" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full address</label>
              <input value={form.location.address} onChange={setLoc('address')}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Flat 4B, Krishna Apartments, Andheri West" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                <input type="number" step="any" value={form.location.lat} onChange={setLoc('lat')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="19.0760" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                <input type="number" step="any" value={form.location.lng} onChange={setLoc('lng')}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="72.8777" />
              </div>
            </div>
            <MapEmbed location={form.location} title="Listing location preview" />
          </div>
        </Section>

        {/* Amenities */}
        <Section title="✅ Amenities">
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map(({ label, icon }) => (
              <button type="button" key={label} onClick={() => toggleAmenity(label)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm border transition font-medium ${form.amenities.includes(label) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
                <span>{icon}</span> {label}
              </button>
            ))}
          </div>
        </Section>

        {/* House rules */}
        <Section title="📜 House Rules (optional)">
          <div className="flex gap-2 mb-3">
            <input value={ruleInput} onChange={e => setRuleInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addRule())}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. No smoking, Guests allowed till 10pm..." />
            <button type="button" onClick={addRule} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-xl text-sm hover:bg-gray-200 font-medium">Add</button>
          </div>
          {form.rules.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.rules.map((r, i) => (
                <span key={i} className="flex items-center gap-1.5 bg-gray-50 text-gray-600 text-sm px-3 py-1.5 rounded-xl border">
                  {r}
                  <button type="button" onClick={() => setForm(p => ({ ...p, rules: p.rules.filter((_, j) => j !== i) }))} className="text-gray-400 hover:text-red-500 text-xs ml-1">✕</button>
                </span>
              ))}
            </div>
          )}
        </Section>

        <button type="submit" disabled={loading}
          className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition disabled:opacity-50 text-sm">
          {loading ? 'Publishing...' : '🚀 Publish Listing'}
        </button>
      </form>
    </div>
  );
}
