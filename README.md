# WeGoScenic 🏞️

A production-ready Next.js 14 web application for planning optimized national park road trips with scenic routing, AI-generated summaries, and shareable itineraries.

## Features

✨ **Smart Trip Optimization**
- Optimizes routes based on weather, distance, park count, and total drive time
- Supports both loop and one-way trip types
- Customizable weights for personalized recommendations

🗺️ **Interactive Map**
- Powered by Mapbox GL JS
- Drag-to-adjust route functionality
- Real-time route recalculation
- Visual markers for parks and waypoints

🌄 **Scenic Mode**
- Automatically avoids highways and motorways
- Prioritizes scenic backroads and secondary routes
- Bonus scoring for scenic route selection

🤖 **AI-Generated Trip Summaries**
- Natural language summaries for each itinerary
- Powered by OpenAI (with fallback mode)
- Context-aware descriptions mentioning season, scenic mode, and highlights

📤 **Share Functionality**
- Generate shareable WeGoScenic links (stateless, compressed)
- Direct Google Maps multi-destination links
- View-only shared trip pages

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Maps**: Mapbox GL JS
- **APIs**: National Park Service, Mapbox Directions, OpenAI
- **State**: React Hooks (no external state management)

## Prerequisites

- Node.js 18+ and npm
- API keys for:
  - National Park Service (NPS)
  - Mapbox
  - OpenAI (optional, fallback available)

## Getting Started

### 1. Clone and Install

\`\`\`bash
# Navigate to the project directory
cd wegoscenic

# Install dependencies
npm install
\`\`\`

### 2. Get API Keys

#### National Park Service API
1. Visit https://www.nps.gov/subjects/developer/get-started.htm
2. Sign up for a free API key
3. Copy your API key

#### Mapbox
1. Visit https://account.mapbox.com/access-tokens/
2. Create a free account
3. Copy your default public token

#### OpenAI (Optional)
1. Visit https://platform.openai.com/api-keys
2. Create an API key
3. Copy the key

*Note: If you don't provide an OpenAI key, the app will use a fallback summary generator.*

### 3. Configure Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit \`.env.local\` with your API keys:

\`\`\`env
NPS_API_KEY=your_actual_nps_api_key
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_actual_mapbox_token
OPENAI_API_KEY=sk-your_actual_openai_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

\`\`\`
wegoscenic/
├── app/
│   ├── api/
│   │   ├── parks/          # NPS park data endpoint
│   │   ├── weather/        # Weather scoring endpoint
│   │   ├── route/          # Mapbox routing endpoint
│   │   ├── optimize/       # Main optimization logic
│   │   └── summary/        # AI summary generation
│   ├── t/[tripToken]/      # Shared trip viewer
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main app page
│   └── globals.css         # Global styles
├── components/
│   ├── MapComponent.tsx    # Interactive Mapbox map
│   ├── Controls.tsx        # Trip planning inputs
│   ├── Results.tsx         # Itinerary results list
│   └── Toast.tsx           # Toast notifications
├── lib/
│   ├── shareUtils.ts       # Share link encoding/decoding
│   ├── googleMapsUtils.ts  # Google Maps URL generation
│   ├── geocoding.ts        # Location geocoding
│   └── scoring.ts          # Weather and route scoring
├── types/
│   └── index.ts            # TypeScript type definitions
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
\`\`\`

## How It Works

### Trip Optimization Flow

1. **User Input**: Starting location, dates, trip type, constraints, and preferences
2. **Geocoding**: Convert starting location to coordinates
3. **Park Selection**: Fetch and filter candidate national parks by distance
4. **Combination Generation**: Create combinations of 2-4 parks
5. **Route Calculation**: For each combination:
   - Build ordered stops (start → parks → end/start)
   - Calculate route using Mapbox Directions API
   - Apply scenic mode preferences (avoid highways)
   - Enforce constraints (max days, max drive hours/day)
6. **Weather Scoring**: Fetch weather data for trip dates
7. **Composite Scoring**: Combine normalized metrics with user weights
8. **AI Summary**: Generate natural language trip description
9. **Results**: Return top 5 itineraries sorted by score

### Scenic Mode

When enabled:
- Routes avoid motorways and highways
- Preference given to secondary roads
- Bonus points added to composite score
- Interstate penalty if highways detected in route

### Share Links

Share tokens are:
- Stateless (no database required)
- Compressed using pako (deflate)
- Base64url-encoded
- Contain full trip data including routes, parks, and summaries

## API Routes

### `GET /api/parks`
Fetches all national parks from NPS API, normalizes data, and caches in memory.

### `POST /api/weather`
Returns weather estimates for a location and date.

**Request:**
\`\`\`json
{
  "latitude": 40.7128,
  "longitude": -74.0060,
  "date": "2025-06-15"
}
\`\`\`

**Response:**
\`\`\`json
{
  "avgTempF": 75,
  "precipRisk": 0.35,
  "weatherScoreNormalized": 0.82
}
\`\`\`

### `POST /api/route`
Calculates route using Mapbox Directions API.

**Request:**
\`\`\`json
{
  "waypoints": [
    { "latitude": 40.7128, "longitude": -74.0060 },
    { "latitude": 41.8781, "longitude": -87.6298 }
  ],
  "scenicMode": true
}
\`\`\`

**Response:**
\`\`\`json
{
  "geometry": { ... },
  "totalMiles": 790.5,
  "totalDurationHours": 12.3
}
\`\`\`

### `POST /api/optimize`
Main optimization endpoint. Returns top 5 itineraries.

**Request:** See \`OptimizeRequest\` type in \`types/index.ts\`

**Response:** Array of \`Itinerary\` objects

### `POST /api/summary`
Generates AI trip summary using OpenAI (or fallback).

## Customization

### Design Theme
Edit \`tailwind.config.ts\` to customize colors:
- \`terrain\`: Earth tones (browns, beiges)
- \`forest\`: Green palette for primary actions
- \`canyon\`: Orange/red accents
- \`sky\`: Blue highlights

### Fonts
Current fonts (in \`globals.css\`):
- **Display**: Space Mono (monospace, headings)
- **Body**: Outfit (sans-serif, readable)

Change by updating Google Fonts import and CSS variables.

### Scoring Weights
Default weights in \`Controls.tsx\`:
- Weather: 30%
- Distance: 25%
- Parks: 25%
- Time: 20%

Users can adjust these via sliders.

## Deployment

### Environment Variables for Production

Update \`NEXT_PUBLIC_APP_URL\` in production:

\`\`\`env
NEXT_PUBLIC_APP_URL=https://your-domain.com
\`\`\`

### Build and Deploy

\`\`\`bash
npm run build
npm start
\`\`\`

Or deploy to Vercel:

\`\`\`bash
vercel
\`\`\`

## Limitations & Future Enhancements

### Current Limitations
- Weather data uses estimates (not real forecast API)
- No user authentication
- No database (all data in-memory)
- Limited to 100 route combinations for performance

### Potential Enhancements
- Real weather forecast API integration
- User accounts and saved trips
- Database for trip history
- Enhanced drag-to-adjust route with via points
- More national monuments and state parks
- Camping/lodging recommendations
- Gas price optimization

## License

This project is open source and available under the MIT License.

## Contributing

Contributions welcome! Areas for improvement:
- Real weather API integration
- Performance optimization
- UI/UX enhancements
- Additional park data sources
- Mobile app version

---

Built with ❤️ for road trip enthusiasts and national park lovers.
