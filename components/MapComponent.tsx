'use client';

import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Itinerary, Stop } from '@/types';

interface MapComponentProps {
  selectedItinerary: Itinerary | null;
  onRouteUpdate?: (waypoints: any[]) => void;
}

export default function MapComponent({ selectedItinerary, onRouteUpdate }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const markersRef = useRef<mapboxgl.Marker[]>([]);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/outdoors-v12',
      center: [-98.5795, 39.8283], // Center of US
      zoom: 4,
    });

    map.current.on('load', () => {
      setMapLoaded(true);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Update map when itinerary changes
  useEffect(() => {
    if (!map.current || !mapLoaded || !selectedItinerary) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    // Clear existing route layer
    if (map.current.getLayer('route')) {
      map.current.removeLayer('route');
    }
    if (map.current.getSource('route')) {
      map.current.removeSource('route');
    }

    const { orderedStops, route } = selectedItinerary;

    // Add markers for each stop
    orderedStops.forEach((stop, index) => {
      const el = document.createElement('div');
      el.className = 'marker';
      el.style.width = stop.type === 'start' ? '32px' : '24px';
      el.style.height = stop.type === 'start' ? '32px' : '24px';
      el.style.borderRadius = '50%';
      el.style.cursor = 'pointer';
      
      if (stop.type === 'start') {
        el.style.backgroundColor = '#ef8b43';
        el.style.border = '3px solid white';
        el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
      } else if (stop.type === 'park') {
        el.style.backgroundColor = '#336d4f';
        el.style.border = '2px solid white';
        el.style.boxShadow = '0 2px 6px rgba(0,0,0,0.2)';
      }

      const marker = new mapboxgl.Marker(el)
        .setLngLat([stop.longitude, stop.latitude])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 })
            .setHTML(`<div class="font-sans">
              <strong>${stop.name}</strong>
              ${stop.type === 'start' ? '<br><span class="text-xs text-gray-500">Starting Point</span>' : ''}
            </div>`)
        )
        .addTo(map.current!);

      markersRef.current.push(marker);
    });

    // Add route line
    if (route.geometry) {
      map.current.addSource('route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: route.geometry,
        },
      });

      map.current.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#336d4f',
          'line-width': 4,
          'line-opacity': 0.8,
        },
      });
    }

    // Fit bounds to show all stops
    if (orderedStops.length > 0) {
      const bounds = new mapboxgl.LngLatBounds();
      orderedStops.forEach(stop => {
        bounds.extend([stop.longitude, stop.latitude]);
      });
      map.current.fitBounds(bounds, { padding: 50, maxZoom: 10 });
    }
  }, [selectedItinerary, mapLoaded]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full rounded-xl overflow-hidden shadow-lg" />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-terrain-100">
          <div className="text-center">
            <div className="spinner w-12 h-12 border-4 border-forest-200 border-t-forest-600 rounded-full mx-auto mb-4"></div>
            <p className="text-terrain-700">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
}
