'use client';

import { useState } from 'react';
import { OptimizeRequest, Weights } from '@/types';

interface ControlsProps {
  onOptimize: (request: OptimizeRequest) => void;
  isOptimizing: boolean;
}

export default function Controls({ onOptimize, isOptimizing }: ControlsProps) {
  const [startLocation, setStartLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [tripType, setTripType] = useState<'one-way' | 'loop'>('loop');
  const [maxTripDays, setMaxTripDays] = useState(7);
  const [maxDriveHoursPerDay, setMaxDriveHoursPerDay] = useState(6);
  const [scenicMode, setScenicMode] = useState(false);
  const [weights, setWeights] = useState<Weights>({
    weather: 0.3,
    distance: 0.25,
    parks: 0.25,
    time: 0.2,
  });

  const handleOptimize = () => {
    if (!startLocation || !startDate) {
      alert('Please fill in starting location and start date');
      return;
    }

    onOptimize({
      startLocation,
      startDate,
      tripType,
      scenicMode,
      maxTripDays,
      maxDriveHoursPerDay,
      weights,
    });
  };

  return (
    <div className="space-y-6 p-6 bg-white rounded-xl shadow-md">
      <div>
        <h2 className="text-2xl font-display font-bold text-forest-800 mb-4">
          Plan Your Adventure
        </h2>
      </div>

      {/* Scenic Mode Toggle - Top Position */}
      <div className="bg-gradient-to-r from-forest-50 to-canyon-50 p-4 rounded-lg border-2 border-forest-200">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={scenicMode}
            onChange={(e) => setScenicMode(e.target.checked)}
            className="w-5 h-5 text-forest-600 rounded focus:ring-2 focus:ring-forest-500"
          />
          <span className="ml-3 font-medium text-forest-900">
            Go Scenic
          </span>
        </label>
        <p className="text-sm text-terrain-700 mt-2 ml-8">
          Avoid highways and prioritize scenic backroads
        </p>
      </div>

      {/* Starting Location */}
      <div>
        <label className="block text-sm font-medium text-terrain-900 mb-2">
          Starting Location
        </label>
        <input
          type="text"
          value={startLocation}
          onChange={(e) => setStartLocation(e.target.value)}
          placeholder="e.g., Denver, CO"
          className="input-field"
        />
      </div>

      {/* Start Date */}
      <div>
        <label className="block text-sm font-medium text-terrain-900 mb-2">
          Start Date
        </label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="input-field"
        />
      </div>

      {/* Trip Type */}
      <div>
        <label className="block text-sm font-medium text-terrain-900 mb-2">
          Trip Type
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTripType('loop')}
            className={`px-4 py-3 rounded-lg font-medium transition-all ${
              tripType === 'loop'
                ? 'bg-forest-600 text-white shadow-md'
                : 'bg-terrain-100 text-terrain-700 hover:bg-terrain-200'
            }`}
          >
            Loop
          </button>
          <button
            onClick={() => setTripType('one-way')}
            className={`px-4 py-3 rounded-lg font-medium transition-all ${
              tripType === 'one-way'
                ? 'bg-forest-600 text-white shadow-md'
                : 'bg-terrain-100 text-terrain-700 hover:bg-terrain-200'
            }`}
          >
            One-Way
          </button>
        </div>
      </div>

      {/* Max Trip Days */}
      <div>
        <label className="block text-sm font-medium text-terrain-900 mb-2">
          Max Trip Days: {maxTripDays}
        </label>
        <input
          type="range"
          min="3"
          max="21"
          value={maxTripDays}
          onChange={(e) => setMaxTripDays(Number(e.target.value))}
          className="slider"
        />
      </div>

      {/* Max Drive Hours Per Day */}
      <div>
        <label className="block text-sm font-medium text-terrain-900 mb-2">
          Max Drive Hours/Day: {maxDriveHoursPerDay}
        </label>
        <input
          type="range"
          min="4"
          max="12"
          value={maxDriveHoursPerDay}
          onChange={(e) => setMaxDriveHoursPerDay(Number(e.target.value))}
          className="slider"
        />
      </div>

      {/* Weight Sliders */}
      <div className="space-y-4 pt-4 border-t border-terrain-200">
        <h3 className="font-medium text-terrain-900">Optimization Weights</h3>
        
        <div>
          <label className="block text-sm text-terrain-700 mb-1">
            Weather: {Math.round(weights.weather * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={weights.weather * 100}
            onChange={(e) =>
              setWeights({ ...weights, weather: Number(e.target.value) / 100 })
            }
            className="slider"
          />
        </div>

        <div>
          <label className="block text-sm text-terrain-700 mb-1">
            Distance: {Math.round(weights.distance * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={weights.distance * 100}
            onChange={(e) =>
              setWeights({ ...weights, distance: Number(e.target.value) / 100 })
            }
            className="slider"
          />
        </div>

        <div>
          <label className="block text-sm text-terrain-700 mb-1">
            Number of Parks: {Math.round(weights.parks * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={weights.parks * 100}
            onChange={(e) =>
              setWeights({ ...weights, parks: Number(e.target.value) / 100 })
            }
            className="slider"
          />
        </div>

        <div>
          <label className="block text-sm text-terrain-700 mb-1">
            Total Trip Time: {Math.round(weights.time * 100)}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={weights.time * 100}
            onChange={(e) =>
              setWeights({ ...weights, time: Number(e.target.value) / 100 })
            }
            className="slider"
          />
        </div>
      </div>

      {/* Optimize Button */}
      <button
        onClick={handleOptimize}
        disabled={isOptimizing}
        className="btn-primary w-full"
      >
        {isOptimizing ? (
          <span className="flex items-center justify-center">
            <div className="spinner w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
            Optimizing...
          </span>
        ) : (
          'Optimize Trip'
        )}
      </button>
    </div>
  );
}
