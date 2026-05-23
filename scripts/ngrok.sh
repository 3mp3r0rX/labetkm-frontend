#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}🚀 Starting ngrok tunnel for labetkm-frontend...${NC}\n"

# Check if ngrok is authenticated
if ! ngrok config check &>/dev/null; then
    echo -e "${RED}❌ ngrok is not authenticated.${NC}"
    echo -e "${YELLOW}Please run: ngrok config add-authtoken YOUR_TOKEN${NC}"
    echo -e "${YELLOW}Get your token at: https://dashboard.ngrok.com/get-started/your-authtoken${NC}"
    exit 1
fi

# Check if something is running on port 3000
if ! lsof -i :3000 &>/dev/null; then
    echo -e "${YELLOW}⚠️  Nothing is running on port 3000.${NC}"
    echo -e "${YELLOW}   Make sure to start your Next.js app first:${NC}"
    echo -e "${YELLOW}   nix develop && bun run dev${NC}\n"
fi

# Start ngrok in background and capture the URL
echo -e "${CYAN}Starting ngrok on port 3000...${NC}"

# Create a temporary file to store ngrok API response
NGROK_JSON=$(mktemp)

# Start ngrok in background
ngrok http 3000 --log=stdout &>/dev/null &
NGROK_PID=$!

# Wait for ngrok to start
sleep 3

# Get the public URL from ngrok API
NGROK_URL=$(curl -s http://localhost:4040/api/tunnels | grep -o '"public_url":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$NGROK_URL" ]; then
    echo -e "${RED}❌ Failed to get ngrok URL. Make sure ngrok is running properly.${NC}"
    kill $NGROK_PID 2>/dev/null
    rm -f "$NGROK_JSON"
    exit 1
fi

echo -e "\n${GREEN}✅ ngrok is running!${NC}\n"
echo -e "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}🌐 Public URL:${NC} $NGROK_URL"
echo -e "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"

echo -e "${CYAN}📋 Setup Instructions:${NC}"
echo -e "1. Your Next.js app should be running on ${YELLOW}http://localhost:3000${NC}"
echo -e "2. Your backend should be running on ${YELLOW}http://localhost:8080${NC}"
echo -e "3. Share this URL with others: ${GREEN}$NGROK_URL${NC}\n"

echo -e "${CYAN}⚙️  Environment Setup:${NC}"
echo -e "For the app to work through ngrok, set in your ${YELLOW}.env.local${NC}:"
echo -e "  ${GREEN}NEXT_PUBLIC_API_URL=/api/v1${NC}\n"

echo -e "${CYAN}📊 ngrok Web Interface:${NC} http://localhost:4040"
echo -e "${CYAN}Press Ctrl+C to stop ngrok${NC}\n"

# Keep script running to maintain ngrok
trap "echo -e '\n${YELLOW}Stopping ngrok...${NC}'; kill $NGROK_PID 2>/dev/null; exit 0" INT TERM

# Wait for ngrok process
wait $NGROK_PID
