'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { decodeShareToken } from '@/lib/shareUtils';
import { ShareData, Stop } from '@/types';

const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
});

export default function SharedTripPage() {
  const params = useParams();
  const [tripData, setTripData] = useState<ShareData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = params.tripToken as string;
    
    try {
      const data = decodeShareToken(token);
      setTripData(data);
    } catch (err) {
      setError('Invalid share link');
      console.error('Error decoding trip:', err);
    } finally {
      setLoading(false);
    }
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-topo-pattern gradient-overlay">
        <div className="text-center">
          <div className="spinner w-16 h-16 border-4 border-forest-200 border-t-forest-600 rounded-full mx-auto mb-4"></div>
          <p className="text-terrain-700 text-lg">Loading trip...</p>
        </div>
      </div>
    );
  }

  if (error || !tripData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-topo-pattern gradient-overlay">
        <div className="text-center max-w-md mx-auto p-8">
          <svg className="w-20 h-20 mx-auto mb-4 text-canyon-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h1 className="text-2xl font-display font-bold text-terrain-900 mb-2">
            Trip Not Found
          </h1>
          <p className="text-terrain-600 mb-6">
            {error || 'The shared trip link is invalid or has expired.'}
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-forest-600 hover:bg-forest-700 text-white font-medium rounded-lg transition-colors"
          >
            Plan Your Own Trip
          </a>
        </div>
      </div>
    );
  }

  // Convert ShareData to Itinerary format for map display
  const mockItinerary = {
    id: 'shared',
    parks: tripData.parks,
    orderedStops: tripData.orderedStops,
    viaWaypoints: tripData.viaWaypoints,
    route: tripData.route,
    totalMiles: tripData.totalMiles,
    totalDurationHours: tripData.totalDurationHours,
    startDate: tripData.startDate,
    endDate: '',
    avgTempF: tripData.avgTempF,
    precipRisk: tripData.precipRisk,
    compositeScore: 0,
    weatherScore: 0,
    googleMapsUrl: tripData.googleMapsUrl,
    shareToken: '',
    tripSummary: tripData.tripSummary,
  };

  return (
    <div className="min-h-screen bg-topo-pattern gradient-overlay">
      {/* Header */}
      <header className="bg-gradient-to-r from-forest-700 to-forest-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display font-bold text-shadow">
                WeGoScenic
              </h1>
              <p className="text-forest-100 mt-1">Shared Trip</p>
            </div>
            <a
              href="/"
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium"
            >
              Plan Your Own
            </a>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="h-[400px] lg:h-[calc(100vh-200px)]">
              <MapComponent selectedItinerary={mockItinerary} />
            </div>
          </div>

          {/* Trip Details */}
          <div className="lg:col-span-1 space-y-6">
            {/* Summary Card */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-display font-bold text-forest-800 mb-4">
                Trip Overview
              </h2>

              {tripData.tripSummary && (
                <p className="text-terrain-700 italic mb-6 pb-6 border-b border-terrain-200">
                  "{tripData.tripSummary}"
                </p>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-terrain-600 mb-1">Parks</h3>
                  <ul className="space-y-1">
                    {tripData.parks.map((park, idx) => (
                      <li key={park.id} className="text-terrain-900 flex items-center gap-2">
                        <span className="flex-shrink-0 w-6 h-6 bg-forest-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          {idx + 1}
                        </span>
                        {park.name}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-terrain-200">
                  <div>
                    <h3 className="text-sm font-medium text-terrain-600 mb-1">Distance</h3>
                    <p className="text-xl font-bold text-forest-700">
                      {Math.round(tripData.totalMiles)} mi
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-terrain-600 mb-1">Drive Time</h3>
                    <p className="text-xl font-bold text-forest-700">
                      {Math.round(tripData.totalDurationHours)} hrs
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-terrain-600 mb-1">Avg Temp</h3>
                    <p className="text-xl font-bold text-forest-700">
                      {Math.round(tripData.avgTempF)}°F
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-terrain-600 mb-1">Precip Risk</h3>
                    <p className="text-xl font-bold text-forest-700">
                      {Math.round(tripData.precipRisk * 100)}%
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-terrain-200">
                  <h3 className="text-sm font-medium text-terrain-600 mb-2">Trip Type</h3>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-forest-100 text-forest-700 rounded-full text-sm font-medium">
                      {tripData.tripType === 'loop' ? 'Loop' : 'One-Way'}
                    </span>
                    {tripData.scenicMode && (
                      <span className="px-3 py-1 bg-canyon-100 text-canyon-700 rounded-full text-sm font-medium">
                        Scenic Mode
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-terrain-200">
                  <h3 className="text-sm font-medium text-terrain-600 mb-2">Starting From</h3>
                  <p className="text-terrain-900">{tripData.startLocation}</p>
                  <p className="text-sm text-terrain-600 mt-1">
                    {new Date(tripData.startDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-terrain-200">
                <a
                  href={tripData.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center px-6 py-3 bg-forest-600 hover:bg-forest-700 text-white font-medium rounded-lg transition-colors"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
