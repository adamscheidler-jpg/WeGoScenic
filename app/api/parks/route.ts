import { NextRequest, NextResponse } from 'next/server';
import { Park } from '@/types';

// In-memory cache
let parksCache: Park[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 1000 * 60 * 60 * 24; // 24 hours

export async function GET(request: NextRequest) {
  try {
    // Return cached data if still valid
    if (parksCache && Date.now() - cacheTimestamp < CACHE_DURATION) {
      return NextResponse.json(parksCache);
    }

    const apiKey = process.env.NPS_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'NPS API key not configured' },
        { status: 500 }
      );
    }

    // Fetch from NPS API
    const url = `https://developer.nps.gov/api/v1/parks?limit=500&api_key=${apiKey}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`NPS API error: ${response.statusText}`);
    }

    const data = await response.json();

    // Normalize and filter parks
    const parks: Park[] = data.data
      .filter((park: any) => {
        // Only include parks with coordinates
        return (
          park.designation === 'National Park' &&
          park.latitude &&
          park.longitude
        );
      })
      .map((park: any) => ({
        id: park.id,
        name: park.name,
        fullName: park.fullName,
        latitude: parseFloat(park.latitude),
        longitude: parseFloat(park.longitude),
        states: park.states,
        description: park.description,
        url: park.url,
      }));

    // Update cache
    parksCache = parks;
    cacheTimestamp = Date.now();

    return NextResponse.json(parks);
  } catch (error) {
    console.error('Error fetching parks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch parks data' },
      { status: 500 }
    );
  }
}
