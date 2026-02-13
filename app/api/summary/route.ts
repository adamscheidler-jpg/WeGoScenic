import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: NextRequest) {
  try {
    const {
      tripType,
      scenicMode,
      startDate,
      tripDuration,
      parkList,
      totalMiles,
      totalDriveHours,
      avgTemperature,
      precipRisk,
      weatherScore,
      region,
    } = await request.json();

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Fallback to basic summary if no API key
      return NextResponse.json({
        tripSummary: generateFallbackSummary({
          tripType,
          scenicMode,
          tripDuration,
          parkList,
          totalMiles,
        }),
      });
    }

    const openai = new OpenAI({ apiKey });

    const prompt = `Generate a 1-2 sentence engaging trip summary for a national park road trip with these details:

Trip Type: ${tripType}
Scenic Mode: ${scenicMode ? 'enabled (avoiding highways)' : 'disabled'}
Start Date: ${new Date(startDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
Duration: ${tripDuration} days
Parks: ${parkList.join(', ')}
Total Miles: ${Math.round(totalMiles)} miles
Total Drive Time: ${Math.round(totalDriveHours)} hours
Avg Temperature: ${Math.round(avgTemperature)}°F
Precipitation Risk: ${Math.round(precipRisk * 100)}%
Region: ${region}

Make it inspiring but concise. Mention scenic mode if enabled. Reference the season/timing. Be natural, not salesy. Focus on the experience.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a travel writer creating brief, engaging trip summaries. Be concise (1-2 sentences), inspiring, and natural.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 100,
      temperature: 0.8,
    });

    const summary = completion.choices[0]?.message?.content?.trim() || 
      generateFallbackSummary({ tripType, scenicMode, tripDuration, parkList, totalMiles });

    return NextResponse.json({ tripSummary: summary });
  } catch (error) {
    console.error('Error generating summary:', error);
    
    // Return fallback summary on error
    const { tripType, scenicMode, tripDuration, parkList, totalMiles } = await request.json();
    return NextResponse.json({
      tripSummary: generateFallbackSummary({
        tripType,
        scenicMode,
        tripDuration,
        parkList,
        totalMiles,
      }),
    });
  }
}

function generateFallbackSummary({
  tripType,
  scenicMode,
  tripDuration,
  parkList,
  totalMiles,
}: {
  tripType: string;
  scenicMode: boolean;
  tripDuration: number;
  parkList: string[];
  totalMiles: number;
}): string {
  const parkCount = parkList.length;
  const scenicText = scenicMode ? 'scenic ' : '';
  const typeText = tripType === 'loop' ? 'loop' : 'journey';
  
  return `A ${tripDuration}-day ${scenicText}${typeText} through ${parkCount} national park${parkCount > 1 ? 's' : ''}, covering ${Math.round(totalMiles)} miles of adventure.`;
}
