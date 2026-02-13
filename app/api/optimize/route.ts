import { NextRequest, NextResponse } from 'next/server';
import { geocodeLocation } from '@/lib/geocoding';
import { generateGoogleMapsUrl } from '@/lib/googleMapsUtils';
import { encodeShareToken } from '@/lib/shareUtils';
import { normalize, calculateCompositeScore } from '@/lib/scoring';
import { Park, Stop, Itinerary, OptimizeRequest } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body: OptimizeRequest = await request.json();
    const {
      startLocation,
      startDate,
      tripType,
      scenicMode,
      maxTripDays,
      maxDriveHoursPerDay,
      weights,
    } = body;

    // Step 1: Geocode starting location
    const startCoords = await geocodeLocation(startLocation);
    if (!startCoords) {
      return NextResponse.json(
        { error: 'Could not geocode starting location' },
        { status: 400 }
      );
    }

    // Step 2: Fetch all parks
    const parksResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/parks`);
    if (!parksResponse.ok) {
      throw new Error('Failed to fetch parks');
    }
    const allParks: Park[] = await parksResponse.json();

    // Step 3: Calculate distances and filter candidate parks
    const candidateParks = allParks
      .map(park => ({
        park,
        distance: calculateDistance(
          startCoords.latitude,
          startCoords.longitude,
          park.latitude,
          park.longitude
        ),
      }))
      .filter(p => p.distance < 2000) // Within 2000 miles
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 30) // Top 30 closest
      .map(p => p.park);

    // Step 4: Generate park combinations (2-4 parks)
    const combinations: Park[][] = [];
    
    // 2-park combinations
    for (let i = 0; i < Math.min(candidateParks.length, 15); i++) {
      for (let j = i + 1; j < Math.min(candidateParks.length, 15); j++) {
        combinations.push([candidateParks[i], candidateParks[j]]);
      }
    }

    // 3-park combinations
    for (let i = 0; i < Math.min(candidateParks.length, 10); i++) {
      for (let j = i + 1; j < Math.min(candidateParks.length, 10); j++) {
        for (let k = j + 1; k < Math.min(candidateParks.length, 10); k++) {
          combinations.push([candidateParks[i], candidateParks[j], candidateParks[k]]);
        }
      }
    }

    // 4-park combinations (limited)
    for (let i = 0; i < Math.min(candidateParks.length, 6); i++) {
      for (let j = i + 1; j < Math.min(candidateParks.length, 6); j++) {
        for (let k = j + 1; k < Math.min(candidateParks.length, 6); k++) {
          for (let l = k + 1; l < Math.min(candidateParks.length, 6); l++) {
            combinations.push([candidateParks[i], candidateParks[j], candidateParks[k], candidateParks[l]]);
          }
        }
      }
    }

    // Limit total combinations
    const limitedCombinations = combinations.slice(0, 100);

    // Step 5: Evaluate each combination
    const itineraries: Itinerary[] = [];

    for (const parks of limitedCombinations) {
      try {
        // Build ordered stops
        const orderedStops: Stop[] = [
          {
            type: 'start',
            name: startCoords.placeName,
            latitude: startCoords.latitude,
            longitude: startCoords.longitude,
          },
          ...parks.map(park => ({
            type: 'park' as const,
            name: park.name,
            latitude: park.latitude,
            longitude: park.longitude,
            parkId: park.id,
          })),
        ];

        // For loop trips, add start as final destination
        if (tripType === 'loop') {
          orderedStops.push(orderedStops[0]);
        }

        // Get route
        const routeResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/route`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            waypoints: orderedStops.map(stop => ({
              latitude: stop.latitude,
              longitude: stop.longitude,
            })),
            scenicMode,
          }),
        });

        if (!routeResponse.ok) continue;

        const routeData = await routeResponse.json();
        const { totalMiles, totalDurationHours, geometry } = routeData;

        // Check constraints
        const daysNeeded = Math.ceil(totalDurationHours / maxDriveHoursPerDay);
        if (daysNeeded > maxTripDays) continue;

        // Get weather for midpoint of trip
        const midDate = new Date(startDate);
        midDate.setDate(midDate.getDate() + Math.floor(daysNeeded / 2));

        const weatherResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/weather`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            latitude: parks[0].latitude,
            longitude: parks[0].longitude,
            date: midDate.toISOString(),
          }),
        });

        const weather = await weatherResponse.json();

        // Calculate metrics for scoring
        const weatherNorm = weather.weatherScoreNormalized;
        const milesNorm = normalize(totalMiles, 0, 3000, true); // Shorter is better
        const durationNorm = normalize(totalDurationHours, 0, 60, true); // Shorter is better
        const parkCountNorm = normalize(parks.length, 1, 4, false); // More is better

        const compositeScore = calculateCompositeScore(
          weatherNorm,
          milesNorm,
          durationNorm,
          parkCountNorm,
          weights,
          scenicMode,
          false // No interstate detection for now
        );

        // Generate Google Maps URL
        const googleMapsUrl = generateGoogleMapsUrl(orderedStops, tripType);

        // Generate AI summary
        const summaryResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/summary`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            tripType,
            scenicMode,
            startDate,
            tripDuration: daysNeeded,
            parkList: parks.map(p => p.name),
            totalMiles,
            totalDriveHours: totalDurationHours,
            avgTemperature: weather.avgTempF,
            precipRisk: weather.precipRisk,
            weatherScore: weatherNorm,
            region: parks.map(p => p.states).join(', '),
          }),
        });

        const { tripSummary } = await summaryResponse.json();

        // Create share token
        const shareData = {
          startLocation: startCoords.placeName,
          startDate,
          tripType,
          scenicMode,
          maxTripDays,
          maxDriveHoursPerDay,
          parks,
          orderedStops,
          viaWaypoints: [],
          route: { polyline: '', totalMiles, totalDurationHours, geometry },
          totalMiles,
          totalDurationHours,
          avgTempF: weather.avgTempF,
          precipRisk: weather.precipRisk,
          tripSummary,
          googleMapsUrl,
        };

        const shareToken = encodeShareToken(shareData);

        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + daysNeeded);

        itineraries.push({
          id: `itin-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          parks,
          orderedStops,
          viaWaypoints: [],
          route: { polyline: '', totalMiles, totalDurationHours, geometry },
          totalMiles,
          totalDurationHours,
          startDate,
          endDate: endDate.toISOString().split('T')[0],
          avgTempF: weather.avgTempF,
          precipRisk: weather.precipRisk,
          compositeScore,
          weatherScore: weatherNorm,
          googleMapsUrl,
          shareToken,
          tripSummary,
        });
      } catch (error) {
        console.error('Error evaluating combination:', error);
        continue;
      }
    }

    // Sort by composite score and return top 5
    const topItineraries = itineraries
      .sort((a, b) => b.compositeScore - a.compositeScore)
      .slice(0, 5);

    return NextResponse.json(topItineraries);
  } catch (error) {
    console.error('Error optimizing trip:', error);
    return NextResponse.json(
      { error: 'Failed to optimize trip' },
      { status: 500 }
    );
  }
}

// Haversine distance formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
