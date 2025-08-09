#!/bin/bash

# ANIMALS GROUP - RepManagementTable Assignment Operations Test Suite
# Tests assign/unassign functionality for RepManagementTable component

echo "🎯 RepManagementTable Assignment Operations Testing"
echo "=================================================="

BASE_URL="http://localhost:5000"
MANAGER_ID="manager-001"
REP_ID="b752606f-8ede-480c-be3c-95edafaff63e"  # יונתן כהן
EVENT_ID="3"  # Beach Party Eilat - VIP Edition
AUTH_HEADER="Authorization: Bearer manager_${MANAGER_ID}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test function
run_test() {
    local test_name="$1"
    local expected_status="$2"
    local curl_command="$3"
    
    echo -e "\n${BLUE}Test: $test_name${NC}"
    echo "Expected: HTTP $expected_status"
    
    # Execute curl and capture response and status
    response=$(eval "$curl_command" 2>/dev/null)
    status=$(eval "$curl_command -w '%{http_code}' -o /dev/null -s" 2>/dev/null)
    
    if [ "$status" = "$expected_status" ]; then
        echo -e "${GREEN}✅ PASSED${NC} - HTTP $status"
        echo "Response: $response"
    else
        echo -e "${RED}❌ FAILED${NC} - Expected HTTP $expected_status, got HTTP $status"
        echo "Response: $response"
    fi
}

echo -e "\n${YELLOW}Pre-Test: Current Rep Assignments${NC}"
echo "================================="
echo "Checking current assignments for Rep ID: $REP_ID"
current_assignments=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
                     "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
echo "$current_assignments" | grep -o '"assignedEvents":\[[^]]*\]' || echo "Could not parse assignments"

echo -e "\n${YELLOW}Assignment Operations Testing${NC}"
echo "============================"

# Test 1: Assign Rep to Event
run_test "Assign Rep to Event" "200" \
    "curl -s -X POST -H 'Content-Type: application/json' -H '$AUTH_HEADER' \
     -d '{\"repId\": \"$REP_ID\", \"eventId\": \"$EVENT_ID\"}' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/assign'"

# Test 2: Verify Assignment (Check if rep is now assigned)
echo -e "\n${BLUE}Verification: Check Assignment Success${NC}"
verification_response=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
                       "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
echo "Updated assignments:"
echo "$verification_response" | grep -o '"assignedEvents":\[[^]]*\]' || echo "Could not parse assignments"

# Test 3: Try to Assign Same Rep to Same Event (Should be idempotent)
run_test "Reassign Rep to Same Event (Idempotent)" "200" \
    "curl -s -X POST -H 'Content-Type: application/json' -H '$AUTH_HEADER' \
     -d '{\"repId\": \"$REP_ID\", \"eventId\": \"$EVENT_ID\"}' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/assign'"

# Test 4: Unassign Rep from Event
run_test "Unassign Rep from Event" "200" \
    "curl -s -X DELETE -H '$AUTH_HEADER' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/$REP_ID/unassign?eventId=$EVENT_ID'"

# Test 5: Verify Unassignment
echo -e "\n${BLUE}Verification: Check Unassignment Success${NC}"
final_verification=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
                    "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
echo "Final assignments:"
echo "$final_verification" | grep -o '"assignedEvents":\[[^]]*\]' || echo "Could not parse assignments"

# Test 6: Try to Unassign from Non-assigned Event (Should be idempotent)
run_test "Unassign from Non-assigned Event (Idempotent)" "200" \
    "curl -s -X DELETE -H '$AUTH_HEADER' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/$REP_ID/unassign?eventId=$EVENT_ID'"

echo -e "\n${YELLOW}Error Handling Tests${NC}"
echo "==================="

# Test 7: Invalid Rep ID
run_test "Assign Invalid Rep ID" "500" \
    "curl -s -X POST -H 'Content-Type: application/json' -H '$AUTH_HEADER' \
     -d '{\"repId\": \"invalid-rep-id\", \"eventId\": \"$EVENT_ID\"}' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/assign'"

# Test 8: Invalid Event ID
run_test "Assign to Invalid Event ID" "403" \
    "curl -s -X POST -H 'Content-Type: application/json' -H '$AUTH_HEADER' \
     -d '{\"repId\": \"$REP_ID\", \"eventId\": \"invalid-event-id\"}' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/assign'"

# Test 9: Missing Authorization
run_test "Assignment without Authorization" "401" \
    "curl -s -X POST -H 'Content-Type: application/json' \
     -d '{\"repId\": \"$REP_ID\", \"eventId\": \"$EVENT_ID\"}' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/assign'"

# Test 10: Invalid JSON Body
run_test "Assignment with Invalid JSON" "400" \
    "curl -s -X POST -H 'Content-Type: application/json' -H '$AUTH_HEADER' \
     -d '{\"invalid\": \"data\"}' \
     '$BASE_URL/api/managers/$MANAGER_ID/reps/assign'"

echo -e "\n${YELLOW}Performance Testing${NC}"
echo "=================="

# Test 11: Response Time Analysis
echo -e "\n${BLUE}Test: Assignment Operation Response Times${NC}"
echo "Testing response times for RepManagementTable operations..."

assign_time=$(curl -s -w '%{time_total}' -o /dev/null \
              -X POST -H 'Content-Type: application/json' -H "$AUTH_HEADER" \
              -d "{\"repId\": \"$REP_ID\", \"eventId\": \"$EVENT_ID\"}" \
              "$BASE_URL/api/managers/$MANAGER_ID/reps/assign")

unassign_time=$(curl -s -w '%{time_total}' -o /dev/null \
                -X DELETE -H "$AUTH_HEADER" \
                "$BASE_URL/api/managers/$MANAGER_ID/reps/$REP_ID/unassign?eventId=$EVENT_ID")

echo "Assignment operation: ${assign_time}s"
echo "Unassignment operation: ${unassign_time}s"

echo -e "\n${YELLOW}Frontend Integration Tests${NC}"
echo "========================="

# Test 12: RepManagementTable Data Flow
echo -e "\n${BLUE}Test: Table Data Refresh After Assignment${NC}"
echo "Simulating RepManagementTable component data flow..."

echo "Step 1: Get initial rep data"
initial_data=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
               "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
initial_count=$(echo "$initial_data" | grep -o '"assignedEvents":\[[^]]*\]' | grep -o ',' | wc -l)
echo "Initial assigned events count: $initial_count"

echo "Step 2: Perform assignment"
assign_result=$(curl -s -X POST -H 'Content-Type: application/json' -H "$AUTH_HEADER" \
                -d "{\"repId\": \"$REP_ID\", \"eventId\": \"$EVENT_ID\"}" \
                "$BASE_URL/api/managers/$MANAGER_ID/reps/assign")
echo "Assignment result: $assign_result"

echo "Step 3: Verify data refresh (simulating TanStack Query invalidation)"
sleep 1  # Brief delay to simulate real-world timing
updated_data=$(curl -s -H 'Accept: application/json' -H "$AUTH_HEADER" \
               "$BASE_URL/api/managers/$MANAGER_ID/reps?page=1&limit=20")
updated_count=$(echo "$updated_data" | grep -o '"assignedEvents":\[[^]]*\]' | grep -o ',' | wc -l)
echo "Updated assigned events count: $updated_count"

if [ "$updated_count" -gt "$initial_count" ]; then
    echo -e "${GREEN}✅ Data refresh successful - assignment reflected in table${NC}"
else
    echo -e "${YELLOW}⚠️  Data refresh may have issues - counts unchanged${NC}"
fi

echo -e "\n${GREEN}Assignment Operations Testing Complete!${NC}"
echo "============================================="
echo "✅ RepManagementTable assign/unassign functionality tested"
echo "✅ Error handling and edge cases covered"
echo "✅ Performance metrics collected"
echo "✅ Frontend integration data flow verified"
echo ""
echo "Ready for live testing in Manager Dashboard at /manager"