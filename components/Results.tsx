'use client';

import { Itinerary } from '@/types';
import { useState } from 'react';

interface ResultsProps {
  itineraries: Itinerary[];
  selectedItinerary: Itinerary | null;
  onSelectItinerary: (itinerary: Itinerary) => void;
  onCopyGoogleMapsLink: (url: string) => void;
  onCopyShareLink: (token: string) => void;
}

export default function Results({
  itineraries,
  selectedItinerary,
  onSelectItinerary,
  onCopyGoogleMapsLink,
  onCopyShareLink,
}: ResultsProps) {
  if (itineraries.length === 0) {
    return (
      <div className="p-6 bg-white rounded-xl shadow-md">
        <div className="text-center text-terrain-600">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-terrain-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            />
          </svg>
          <p className="text-lg font-medium">No results yet</p>
          <p className="text-sm mt-2">
            Set your preferences and click "Optimize Trip" to discover amazing national park routes
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-display font-bold text-forest-800 px-2">
        Top Routes
      </h2>
      
      <div className="space-y-3">
        {itineraries.map((itinerary, index) => (
          <div
            key={itinerary.id}
            onClick={() => onSelectItinerary(itinerary)}
            className={`stagger-item cursor-pointer transition-all duration-200 ${
              selectedItinerary?.id === itinerary.id
                ? 'ring-2 ring-forest-600 shadow-lg'
                : 'hover:shadow-md'
            } bg-white rounded-lg p-5`}
          >
            {/* Rank Badge */}
            <div className="flex items-start gap-4">
              <div
                className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                  index === 0
                    ? 'bg-canyon-500 text-white'
                    : 'bg-terrain-200 text-terrain-700'
                }`}
              >
                {index + 1}
              </div>

              <div className="flex-1 min-w-0">
                {/* Parks */}
                <h3 className="font-semibold text-terrain-900 mb-1 truncate">
                  {itinerary.parks.map(p => p.name).join(' → ')}
                </h3>

                {/* Trip Summary */}
                {selectedItinerary?.id === itinerary.id && itinerary.tripSummary && (
                  <p className="text-sm text-terrain-700 mb-3 italic">
                    "{itinerary.tripSummary}"
                  </p>
                )}

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs text-terrain-600 mb-3">
                  <div>
                    <span className="font-medium">{itinerary.parks.length}</span> parks
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(itinerary.totalMiles)}</span> mi
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(itinerary.totalDurationHours)}</span> hrs drive
                  </div>
                  <div>
                    <span className="font-medium">{Math.round(itinerary.avgTempF)}°F</span> avg
                  </div>
                </div>

                {/* Score Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-terrain-600">Match Score</span>
                    <span className="font-medium text-forest-700">
                      {Math.round(itinerary.compositeScore * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-terrain-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-forest-500 to-forest-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${itinerary.compositeScore * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Action Buttons (shown when selected) */}
                {selectedItinerary?.id === itinerary.id && (
                  <div className="flex gap-2 pt-3 border-t border-terrain-200">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(itinerary.googleMapsUrl, '_blank');
                      }}
                      className="flex-1 px-3 py-2 bg-forest-600 hover:bg-forest-700 text-white text-sm rounded-md transition-colors"
                    >
                      Open in Google Maps
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopyGoogleMapsLink(itinerary.googleMapsUrl);
                      }}
                      className="px-3 py-2 bg-terrain-100 hover:bg-terrain-200 text-terrain-700 text-sm rounded-md transition-colors"
                      title="Copy Google Maps Link"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopyShareLink(itinerary.shareToken);
                      }}
                      className="px-3 py-2 bg-canyon-500 hover:bg-canyon-600 text-white text-sm rounded-md transition-colors"
                      title="Copy Share Link"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
