import {
  AdvancedMarker,
  APIProvider,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface GoogleMapsViewProps {
  lat: number;
  lng: number;
  companyName: string;
  address: string;
  quotaExceeded: boolean;
}

export function GoogleMapsView({
  lat,
  lng,
  companyName,
  address,
  quotaExceeded,
}: GoogleMapsViewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const position = { lat: Number(lat) || 51.5176, lng: Number(lng) || -0.0815 };
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${position.lat},${position.lng}`
  )}`;

  if (!apiKey || quotaExceeded) {
    return (
      <div className="w-full h-80 bg-slate-100 border border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-blue-700 mb-3" />
        <h3 className="text-base font-semibold text-slate-900 mb-1">{companyName}</h3>
        <p className="text-sm text-slate-600 max-w-md mb-4">{address}</p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="w-full h-80 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
      <APIProvider apiKey={apiKey} language="en" region="GB">
        <GoogleMap
          style={{ width: '100%', height: '100%' }}
          defaultCenter={position}
          center={position}
          defaultZoom={15}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          gestureHandling="cooperative"
          disableDefaultUI={false}
        >
          <AdvancedMarker position={position} title={companyName}>
            <Pin background="#1d4ed8" glyphColor="#ffffff" borderColor="#0f172a" />
          </AdvancedMarker>
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
