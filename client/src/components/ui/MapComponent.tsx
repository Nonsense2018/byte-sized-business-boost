import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { Business } from "@shared/schema";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Icon } from "leaflet";
import { useEffect } from 'react';

// Fix for default Leaflet marker icons not loading correctly in React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (Icon.Default.prototype as any)._getIconUrl;
Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Default to Modesto, CA
const MODESTO_COORDS: [number, number] = [37.6391, -120.9969];

interface MapComponentProps {
  businesses: Business[];
  className?: string;
  zoom?: number;
}

// Helper component to update view when businesses change
function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

export default function MapComponent({ businesses, className, zoom = 13 }: MapComponentProps) {
  // Determine center. If single business, use its coords. If multiple (or 0), use Modesto default.
  const center: [number, number] = businesses.length === 1 
    ? [businesses[0].lat, businesses[0].lng] 
    : MODESTO_COORDS;

  return (
    <div className={`relative rounded-xl overflow-hidden border shadow-sm z-0 ${className}`}>
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={false} 
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapUpdater center={center} zoom={zoom} />

        {businesses.map((business) => (
          <Marker 
            key={business.id} 
            position={[business.lat, business.lng]}
          >
            <Popup className="font-sans">
              <div className="p-0 max-w-[200px]">
                <div className="relative h-20 w-full overflow-hidden rounded-t-lg mb-2">
                  <img 
                    src={business.image} 
                    alt={business.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-serif font-bold text-sm mb-1">{business.name}</h4>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{business.description}</p>
                <Link href={`/business/${business.id}`}>
                  <Button size="sm" className="w-full h-6 text-xs">View Details</Button>
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
