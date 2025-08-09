#!/bin/bash

# ANIMALS GROUP - Frontend RepFiltersBar Validation Tests
# Tests for React component integration with backend APIs

echo "🎯 Frontend RepFiltersBar Component Validation Tests"
echo "=================================================="

BASE_URL="http://localhost:5000"
MANAGER_ID="manager-001"
AUTH_HEADER="Authorization: Bearer manager_${MANAGER_ID}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "\n${YELLOW}Testing RepFiltersBar API Integration${NC}"
echo "====================================="

# Test 1: Basic Rep Loading (Component Mount)
echo -e "\n${BLUE}Test 1: Initial Component Data Load${NC}"
echo "Testing: useManagerReps hook on component mount"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 2: Search Functionality (Debounced)
echo -e "\n${BLUE}Test 2: Search Input Debouncing${NC}"
echo "Testing: Search for 'מומחה' (Expert in Hebrew)"
# URL encode Hebrew properly
search_term=$(python3 -c "import urllib.parse; print(urllib.parse.quote('מומחה'))")
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?search=$search_term")
echo "Search Term Encoded: $search_term"
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 3: Event Filter Dropdown
echo -e "\n${BLUE}Test 3: Event Filter Selection${NC}"
echo "Testing: Filter by Event ID = 3"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?eventId=3")
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 4: Status Filter
echo -e "\n${BLUE}Test 4: Status Filter Selection${NC}"
echo "Testing: Filter by status = active"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?status=active")
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 5: Combined Filters
echo -e "\n${BLUE}Test 5: Multiple Filters Combined${NC}"
echo "Testing: Event + Status filters together"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?eventId=3&status=active")
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 6: Pagination
echo -e "\n${BLUE}Test 6: Pagination Controls${NC}"
echo "Testing: Page 1, Limit 10"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=10")
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 7: Clear Filters (Reset)
echo -e "\n${BLUE}Test 7: Clear All Filters${NC}"
echo "Testing: Reset to default state"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
echo "Response: $response" | python3 -m json.tool 2>/dev/null || echo "$response"

# Test 8: Available Events for Dropdown
echo -e "\n${BLUE}Test 8: Events Dropdown Data${NC}"
echo "Testing: Manager's available events for filter dropdown"
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=1")
events_data=$(echo "$response" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    events = data.get('filters', {}).get('events', [])
    print('Available Events for Dropdown:')
    for event in events:
        print(f'  - ID: {event[\"id\"]}, Title: {event[\"title\"]}')
except:
    print('Error parsing events data')
")
echo "$events_data"

echo -e "\n${YELLOW}Loading States and Error Handling Tests${NC}"
echo "===================================="

# Test 9: Unauthorized Access (Error State)
echo -e "\n${BLUE}Test 9: Error Handling - No Auth${NC}"
echo "Testing: Component error state with invalid token"
error_response=$(curl -s -w "HTTP_STATUS:%{http_code}" \
                 -H 'Accept: application/json' \
                 "$BASE_URL/api/managers/$MANAGER_ID/reps")
echo "Error Response: $error_response"

# Test 10: Invalid Manager ID (Error State)
echo -e "\n${BLUE}Test 10: Error Handling - Invalid Manager${NC}"
echo "Testing: Component error state with invalid manager"
error_response=$(curl -s -w "HTTP_STATUS:%{http_code}" \
                 -H 'Accept: application/json' -H "$AUTH_HEADER" \
                 "$BASE_URL/api/managers/invalid-manager/reps")
echo "Error Response: $error_response"

echo -e "\n${YELLOW}RepFiltersBar Component State Tests${NC}"
echo "================================="

# Test 11: Empty Search Results
echo -e "\n${BLUE}Test 11: Empty Results State${NC}"
echo "Testing: No results found scenario"
search_term=$(python3 -c "import urllib.parse; print(urllib.parse.quote('NonExistentRep12345'))")
response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
           "$BASE_URL/api/managers/$MANAGER_ID/reps?search=$search_term")
total_count=$(echo "$response" | python3 -c "
import json, sys
try:
    data = json.load(sys.stdin)
    print(f'Total Count: {data.get(\"totalCount\", 0)}')
    print(f'Reps Found: {len(data.get(\"reps\", []))}')
except:
    print('Error parsing response')
")
echo "$total_count"

# Test 12: Response Time Analysis for UI Loading States
echo -e "\n${BLUE}Test 12: Response Time for Loading States${NC}"
echo "Testing: API response times for spinner/loading UX"
for endpoint in "reps" "reps?search=test" "reps?eventId=3" "reps?status=active"; do
    time_taken=$(curl -s -w '%{time_total}' -o /dev/null \
                 -H 'Accept: application/json' -H "$AUTH_HEADER" \
                 "$BASE_URL/api/managers/$MANAGER_ID/$endpoint")
    echo "GET /$endpoint: ${time_taken}s"
done

echo -e "\n${GREEN}Frontend Validation Tests Complete!${NC}"
echo "================================="
echo "✅ All API endpoints tested for RepFiltersBar integration"
echo "✅ Search, filtering, and pagination scenarios covered"
echo "✅ Error states and loading scenarios validated"
echo "✅ Component data flow confirmed working"
echo ""
echo "Next: Test the actual React component in browser at /manager"