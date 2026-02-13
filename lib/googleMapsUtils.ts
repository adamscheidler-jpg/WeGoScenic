import { Stop } from '@/types';

/**
 * Generate a Google Maps URL for multi-destination navigation
 */
export function generateGoogleMapsUrl(
  orderedStops: Stop[],
  tripType: 'one-way' | 'loop'
): string {
  if (orderedStops.length === 0) {
    throw new Error('No stops provided');
  }

  const origin = orderedStops[0];
  const waypoints: Stop[] = [];
  let destination: Stop;

  if (tripType === 'loop') {
    // For loop: origin -> waypoints -> back to origin
    waypoints.push(...orderedStops.slice(1));
    destination = origin;
  } else {
    // For one-way: origin -> waypoints -> final stop
    waypoints.push(...orderedStops.slice(1, -1));
    destination = orderedStops[orderedStops.length - 1];
  }

  const baseUrl = 'https://www.google.com/maps/dir/?api=1';
  const originParam = `&origin=${origin.latitude},${origin.longitude}`;
  const destinationParam = `&destination=${destination.latitude},${destination.longitude}`;
  
  let waypointsParam = '';
  if (waypoints.length > 0) {
    const waypointCoords = waypoints
      .map(wp => `${wp.latitude},${wp.longitude}`)
      .join('|');
    waypointsParam = `&waypoints=${waypointCoords}`;
  }

  return `${baseUrl}${originParam}${destinationParam}${waypointsParam}&travelmode=driving`;
}
