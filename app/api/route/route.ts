import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { waypoints, scenicMode } = await request.json();

    if (!waypoints || !Array.isArray(waypoints) || waypoints.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 waypoints required' },
        { status: 400 }
      );
    }

    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: 'Mapbox token not configured' },
        { status: 500 }
      );
    }

    // Format coordinates for Mapbox: longitude,latitude
    const coordinates = waypoints
      .map((wp: any) => `${wp.longitude},${wp.latitude}`)
      .join(';');

    // Build URL with scenic mode preferences
    let url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coordinates}`;
    url += `?access_token=${token}`;
    url += '&geometries=geojson';
    url += '&overview=full';
    url += '&steps=false';

    // Scenic mode: avoid highways
    if (scenicMode) {
      url += '&exclude=motorway';
    }

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Mapbox Directions API error:', errorData);
      throw new Error(`Routing failed: ${response.statusText}`);
    }

    const data = await response.json();

    if (!data.routes || data.routes.length === 0) {
      return NextResponse.json(
        { error: 'No route found' },
        { status: 404 }
      );
    }

    const route = data.routes[0];
    
    // Convert meters to miles
    const totalMiles = route.distance * 0.000621371;
    
    // Convert seconds to hours
    const totalDurationHours = route.duration / 3600;

    return NextResponse.json({
      polyline: '', // We'll use geometry instead
      geometry: route.geometry,
      totalMiles: Math.round(totalMiles * 10) / 10,
      totalDurationHours: Math.round(totalDurationHours * 10) / 10,
    });
  } catch (error) {
    console.error('Error calculating route:', error);
    return NextResponse.json(
      { error: 'Failed to calculate route' },
      { status: 500 }
    );
  }
}
