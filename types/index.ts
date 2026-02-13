export interface Park {
  id: string;
  name: string;
  fullName: string;
  latitude: number;
  longitude: number;
  states: string;
  description: string;
  url: string;
}

export interface Weather {
  avgTempF: number;
  precipRisk: number;
  weatherScoreNormalized: number;
}

export interface RouteData {
  polyline: string;
  totalMiles: number;
  totalDurationHours: number;
  geometry?: {
    coordinates: [number, number][];
  };
}

export interface Waypoint {
  latitude: number;
  longitude: number;
  name?: string;
}

export interface Stop {
  type: 'start' | 'park' | 'via';
  name: string;
  latitude: number;
  longitude: number;
  parkId?: string;
}

export interface Weights {
  weather: number;
  distance: number;
  parks: number;
  time: number;
}

export interface OptimizeRequest {
  startLocation: string;
  startDate: string;
  tripType: 'one-way' | 'loop';
  scenicMode: boolean;
  maxTripDays: number;
  maxDriveHoursPerDay: number;
  weights: Weights;
}

export interface Itinerary {
  id: string;
  parks: Park[];
  orderedStops: Stop[];
  viaWaypoints: Waypoint[];
  route: RouteData;
  totalMiles: number;
  totalDurationHours: number;
  startDate: string;
  endDate: string;
  avgTempF: number;
  precipRisk: number;
  compositeScore: number;
  weatherScore: number;
  googleMapsUrl: string;
  shareToken: string;
  tripSummary: string;
}

export interface ShareData {
  startLocation: string;
  startDate: string;
  tripType: 'one-way' | 'loop';
  scenicMode: boolean;
  maxTripDays: number;
  maxDriveHoursPerDay: number;
  parks: Park[];
  orderedStops: Stop[];
  viaWaypoints: Waypoint[];
  route: RouteData;
  totalMiles: number;
  totalDurationHours: number;
  avgTempF: number;
  precipRisk: number;
  tripSummary: string;
  googleMapsUrl: string;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
