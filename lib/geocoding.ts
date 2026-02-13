/**
 * Geocode a location string to coordinates using Mapbox Geocoding API
 */
export async function geocodeLocation(
  locationString: string
): Promise<{ latitude: number; longitude: number; placeName: string } | null> {
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  
  if (!token) {
    throw new Error('Mapbox token not configured');
  }

  try {
    const encoded = encodeURIComponent(locationString);
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encoded}.json?access_token=${token}&limit=1&country=US`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.features || data.features.length === 0) {
      return null;
    }

    const feature = data.features[0];
    const [longitude, latitude] = feature.center;

    return {
      latitude,
      longitude,
      placeName: feature.place_name,
    };
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}
