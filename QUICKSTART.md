# 🚀 Quick Start Guide

Get WeGoScenic running in 5 minutes!

## Step 1: Get Your API Keys

### Required:
1. **NPS API Key** (Free)
   - Go to: https://www.nps.gov/subjects/developer/get-started.htm
   - Click "Get Started" → "API Key"
   - Copy the key

2. **Mapbox Token** (Free)
   - Go to: https://account.mapbox.com/
   - Sign up/login
   - Copy your "Default public token"

### Optional:
3. **OpenAI API Key** (Paid, but has free trial)
   - Go to: https://platform.openai.com/api-keys
   - Create an API key
   - Copy the key
   - *Note: App works without this, using fallback summaries*

## Step 2: Install Dependencies

### Quick Setup (Recommended)

**Mac/Linux:**
\`\`\`bash
chmod +x setup.sh
./setup.sh
\`\`\`

**Windows:**
\`\`\`cmd
setup.bat
\`\`\`

### Manual Setup

\`\`\`bash
# Copy environment template
cp .env.example .env.local

# Install dependencies
npm install
\`\`\`

## Step 3: Add API Keys

Edit `.env.local` and replace the placeholder values:

\`\`\`env
NPS_API_KEY=YOUR_ACTUAL_NPS_KEY_HERE
NEXT_PUBLIC_MAPBOX_TOKEN=pk.YOUR_ACTUAL_MAPBOX_TOKEN_HERE
OPENAI_API_KEY=sk-YOUR_ACTUAL_OPENAI_KEY_HERE
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

## Step 4: Run the App

\`\`\`bash
npm run dev
\`\`\`

Open your browser to: **http://localhost:3000**

## First Trip

1. Enter a starting location (e.g., "Denver, CO")
2. Pick a start date
3. Choose trip type (Loop or One-Way)
4. Click "Optimize Trip"
5. Wait ~10-30 seconds for results
6. Click on a route to see it on the map!

## Troubleshooting

### "Mapbox token not configured"
- Make sure your `.env.local` file exists
- Ensure `NEXT_PUBLIC_MAPBOX_TOKEN` starts with `pk.`
- Restart the dev server after adding keys

### "NPS API key not configured"
- Check your `.env.local` has `NPS_API_KEY`
- Restart the dev server

### Map not loading
- Verify Mapbox token is correct
- Check browser console for errors
- Try refreshing the page

### No routes found
- Try increasing "Max Trip Days"
- Increase "Max Drive Hours/Day"
- Try a different starting location
- Reduce optimization weight on "Weather"

## What's Next?

- Try enabling **Scenic Mode** for highway-free routes
- Adjust the **optimization weights** to prioritize different factors
- Share your favorite route using the share button
- Open routes in Google Maps for turn-by-turn directions

---

Need more help? Check out the full [README.md](README.md)
