const getMapQuery = (location = {}) => {
  const lat = Number(location.lat);
  const lng = Number(location.lng);

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `${lat},${lng}`;
  }

  return [location.address, location.city, location.state]
    .filter(Boolean)
    .join(', ');
};

export default function MapEmbed({ location, title = 'Listing location', className = '' }) {
  const query = getMapQuery(location);

  if (!query) {
    return (
      <div className={`bg-gray-50 border border-gray-100 rounded-xl p-4 text-sm text-gray-400 text-center ${className}`}>
        Add an address or coordinates to preview the map.
      </div>
    );
  }

  const encodedQuery = encodeURIComponent(query);
  const embedUrl = `https://maps.google.com/maps?q=${encodedQuery}&z=15&output=embed`;
  const openUrl = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;

  return (
    <div className={`overflow-hidden rounded-xl border border-gray-100 bg-gray-50 ${className}`}>
      <iframe
        title={title}
        src={embedUrl}
        className="h-64 w-full"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
        <span className="truncate text-gray-500">{query}</span>
        <a
          href={openUrl}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 font-medium text-blue-600 hover:underline"
        >
          Open map
        </a>
      </div>
    </div>
  );
}
