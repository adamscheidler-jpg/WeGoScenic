/**
 * Calculate weather score (0-1, higher is better)
 * Ideal: 60-80°F, low precipitation
 */
export function calculateWeatherScore(
  avgTempF: number,
  precipRisk: number
): number {
  let tempScore = 1.0;

  // Ideal temperature: 60-80°F
  if (avgTempF >= 60 && avgTempF <= 80) {
    tempScore = 1.0;
  } else if (avgTempF < 45) {
    tempScore = Math.max(0, 1 - (45 - avgTempF) / 30);
  } else if (avgTempF > 95) {
    tempScore = Math.max(0, 1 - (avgTempF - 95) / 25);
  } else if (avgTempF < 60) {
    tempScore = 1 - (60 - avgTempF) / 30;
  } else if (avgTempF > 80) {
    tempScore = 1 - (avgTempF - 80) / 30;
  }

  // Precipitation penalty (0-1, where 1 is 100% chance)
  const precipScore = 1 - precipRisk;

  // Combine (weighted towards temperature)
  return tempScore * 0.7 + precipScore * 0.3;
}

/**
 * Normalize a value to 0-1 range
 */
export function normalize(
  value: number,
  min: number,
  max: number,
  inverse: boolean = false
): number {
  if (max === min) return 0.5;
  
  let normalized = (value - min) / (max - min);
  normalized = Math.max(0, Math.min(1, normalized));
  
  return inverse ? 1 - normalized : normalized;
}

/**
 * Calculate composite score for an itinerary
 */
export function calculateCompositeScore(
  weatherNorm: number,
  milesNorm: number,
  durationNorm: number,
  parkCountNorm: number,
  weights: { weather: number; distance: number; time: number; parks: number },
  scenicMode: boolean = false,
  hasInterstates: boolean = false
): number {
  let score =
    weights.weather * weatherNorm +
    weights.distance * milesNorm +
    weights.time * durationNorm +
    weights.parks * parkCountNorm;

  // Scenic mode bonus
  if (scenicMode) {
    score += 0.1;
    
    // Interstate penalty if in scenic mode
    if (hasInterstates) {
      score -= 0.15;
    }
  }

  return Math.max(0, Math.min(1, score));
}
