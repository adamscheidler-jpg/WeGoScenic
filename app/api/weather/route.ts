import { NextRequest, NextResponse } from 'next/server';
import { calculateWeatherScore } from '@/lib/scoring';

/**
 * Get weather data for a location and date
 * For MVP: Returns historical averages
 * Production: Would use actual forecast/historical weather API
 */
export async function POST(request: NextRequest) {
  try {
    const { latitude, longitude, date } = await request.json();

    if (!latitude || !longitude || !date) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    // For MVP: Generate estimated weather based on location and season
    const dateObj = new Date(date);
    const month = dateObj.getMonth(); // 0-11

    // Estimate temperature based on latitude and season
    const avgTempF = estimateTemperature(latitude, month);
    
    // Estimate precipitation risk based on season and region
    const precipRisk = estimatePrecipitation(latitude, longitude, month);

    const weatherScore = calculateWeatherScore(avgTempF, precipRisk);

    return NextResponse.json({
      avgTempF: Math.round(avgTempF),
      precipRisk: Math.round(precipRisk * 100) / 100,
      weatherScoreNormalized: Math.round(weatherScore * 100) / 100,
    });
  } catch (error) {
    console.error('Error getting weather:', error);
    return NextResponse.json(
      { error: 'Failed to get weather data' },
      { status: 500 }
    );
  }
}

function estimateTemperature(latitude: number, month: number): number {
  // Base temperature inversely correlates with latitude
  const baseTemp = 90 - Math.abs(latitude - 25) * 1.5;
  
  // Seasonal adjustment (Northern Hemisphere)
  const seasonalAdjustments = [
    -25, -20, -10, 0, 10, 20, 25, 25, 15, 5, -10, -20
  ];
  
  return baseTemp + seasonalAdjustments[month];
}

function estimatePrecipitation(latitude: number, longitude: number, month: number): number {
  // Higher precipitation in spring/summer, lower in winter
  const seasonalRisk = [0.3, 0.35, 0.4, 0.45, 0.5, 0.45, 0.4, 0.35, 0.35, 0.3, 0.3, 0.3];
  
  // Pacific Northwest and Southeast have higher precipitation
  let regionalModifier = 1.0;
  if (longitude < -120 && latitude > 42) {
    regionalModifier = 1.4; // Pacific NW
  } else if (longitude > -90 && latitude < 35) {
    regionalModifier = 1.3; // Southeast
  } else if (longitude > -110 && longitude < -100 && latitude > 35) {
    regionalModifier = 0.7; // Mountain West (drier)
  }
  
  return Math.min(0.9, seasonalRisk[month] * regionalModifier);
}
