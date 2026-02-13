'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Controls from '@/components/Controls';
import Results from '@/components/Results';
import ToastContainer from '@/components/Toast';
import { Itinerary, OptimizeRequest, Toast } from '@/types';

// Dynamic import for MapComponent to avoid SSR issues with Mapbox
const MapComponent = dynamic(() => import('@/components/MapComponent'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-terrain-100 rounded-xl">
      <div className="text-center">
        <div className="spinner w-12 h-12 border-4 border-forest-200 border-t-forest-600 rounded-full mx-auto mb-4"></div>
        <p className="text-terrain-700">Loading map...</p>
      </div>
    </div>
  ),
});

export default function Home() {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [selectedItinerary, setSelectedItinerary] = useState<Itinerary | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: Toast['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleOptimize = async (request: OptimizeRequest) => {
    setIsOptimizing(true);
    setItineraries([]);
    setSelectedItinerary(null);

    try {
      const response = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Optimization failed');
      }

      const results: Itinerary[] = await response.json();
      
      if (results.length === 0) {
        addToast('No routes found matching your criteria. Try adjusting your constraints.', 'info');
      } else {
        setItineraries(results);
        setSelectedItinerary(results[0]); // Auto-select top result
        addToast(`Found ${results.length} optimized routes!`, 'success');
      }
    } catch (error) {
      console.error('Optimization error:', error);
      addToast(
        error instanceof Error ? error.message : 'Failed to optimize trip',
        'error'
      );
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleCopyGoogleMapsLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      addToast('Google Maps link copied!', 'success');
    } catch (error) {
      addToast('Failed to copy link', 'error');
    }
  };

  const handleCopyShareLink = async (token: string) => {
    try {
      const url = `${window.location.origin}/t/${token}`;
      await navigator.clipboard.writeText(url);
      addToast('Share link copied!', 'success');
    } catch (error) {
      addToast('Failed to copy share link', 'error');
    }
  };

  return (
    <main className="min-h-screen bg-topo-pattern gradient-overlay">
      {/* Header */}
      <header className="bg-gradient-to-r from-forest-700 to-forest-800 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-display font-bold text-shadow">
                WeGoScenic
              </h1>
              <p className="text-forest-100 mt-1">
                National park road trip optimizer
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2 text-forest-100 text-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              <span>Powered by Mapbox & NPS</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Map (Desktop) / Top (Mobile) */}
          <div className="lg:col-span-2 order-1 lg:order-1">
            <div className="h-[400px] lg:h-[calc(100vh-200px)]">
              <MapComponent selectedItinerary={selectedItinerary} />
            </div>
          </div>

          {/* Right: Controls + Results */}
          <div className="lg:col-span-1 order-2 lg:order-2 space-y-6">
            <Controls onOptimize={handleOptimize} isOptimizing={isOptimizing} />
            
            <div className="max-h-[600px] lg:max-h-[calc(100vh-650px)] overflow-y-auto pr-2">
              <Results
                itineraries={itineraries}
                selectedItinerary={selectedItinerary}
                onSelectItinerary={setSelectedItinerary}
                onCopyGoogleMapsLink={handleCopyGoogleMapsLink}
                onCopyShareLink={handleCopyShareLink}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </main>
  );
}
