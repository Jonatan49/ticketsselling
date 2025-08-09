#!/bin/bash

echo "🔍 Current System Analysis"
echo "========================="

# Check existing tickets with rep codes
echo "📊 Current tickets in database:"
curl -s "http://localhost:5173/api/tickets" 2>/dev/null | grep -o '"repCode":"[^"]*"' | sort | uniq -c || echo "API not accessible via GET"

echo ""
echo "🎯 Testing rep code persistence in browser..."

# Check if we can access the rep management API
echo "📱 Manager dashboard access test:"
curl -s -I "http://localhost:5173/api/managers/manager-new-001/reps" | head -1

echo ""
echo "✅ System analysis complete. Ready for comprehensive testing plan."
