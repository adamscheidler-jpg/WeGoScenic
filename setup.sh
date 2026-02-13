#!/bin/bash

echo "🏞️  WeGoScenic Setup"
echo "===================="
echo ""

# Check if .env.local exists
if [ -f .env.local ]; then
    echo "✓ .env.local already exists"
else
    echo "Creating .env.local from template..."
    cp .env.example .env.local
    echo "⚠️  Please edit .env.local and add your API keys:"
    echo "   - NPS_API_KEY"
    echo "   - NEXT_PUBLIC_MAPBOX_TOKEN"
    echo "   - OPENAI_API_KEY (optional)"
    echo ""
fi

# Check if node_modules exists
if [ -d node_modules ]; then
    echo "✓ Dependencies already installed"
else
    echo "Installing dependencies..."
    npm install
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:3000 in your browser"
echo ""
