#!/bin/bash

# Configuration
API_BASE="http://localhost:8080/api"
RESUME_FILE="/Users/arnavnandi/.gemini/antigravity-ide/scratch/resume-analyzer/dummy_resume.pdf"
TEST_EMAIL="john.doe.curl@test.com"
TEST_PASS="password123"

echo "=== 1. Testing User Registration ==="
REG_RESPONSE=$(curl -s -X POST "$API_BASE/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"John Doe cURL\",\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASS\"}")
echo "$REG_RESPONSE"
echo ""

echo "=== 2. Testing User Login / JWT Generation ==="
LOGIN_RESPONSE=$(curl -s -X POST "$API_BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASS\"}")
echo "$LOGIN_RESPONSE"
echo ""

# Extract JWT token using simple grep/sed/awk
TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | grep -o '[^"]*$')

if [ -z "$TOKEN" ]; then
  echo "Error: Failed to obtain JWT authentication token."
  exit 1
fi
echo "Extracted Token: Bearer ${TOKEN:0:20}..."
echo ""

echo "=== 3. Testing PDF Resume Upload ==="
UPLOAD_RESPONSE=$(curl -s -X POST "$API_BASE/resume/upload" \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@$RESUME_FILE")
echo "$UPLOAD_RESPONSE"
echo ""

# Extract Resume ID
RESUME_ID=$(echo "$UPLOAD_RESPONSE" | grep -o '"id":[0-9]*' | grep -o '[0-9]*')

if [ -z "$RESUME_ID" ]; then
  echo "Error: Failed to extract Resume ID from upload response."
  exit 1
fi
echo "Uploaded Resume ID: $RESUME_ID"
echo ""

echo "=== 4. Testing AI Resume Analysis ==="
ANALYZE_RESPONSE=$(curl -s -X POST "$API_BASE/analysis/analyze/$RESUME_ID?targetRole=Java+Developer" \
  -H "Authorization: Bearer $TOKEN")
echo "$ANALYZE_RESPONSE"
echo ""

echo "=== 5. Testing Job Description Matcher ==="
MATCH_RESPONSE=$(curl -s -X POST "$API_BASE/analysis/job-match" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"resumeId\":$RESUME_ID,\"jobDescription\":\"We need a Spring Boot developer with MySQL experience and Docker container basics.\"}")
echo "$MATCH_RESPONSE"
echo ""

echo "=== 6. Testing Custom Interview Question Prep ==="
PREP_RESPONSE=$(curl -s -X POST "$API_BASE/analysis/interview-prep" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"resumeId\":$RESUME_ID,\"targetRole\":\"Senior Java Developer\"}")
echo "$PREP_RESPONSE"
echo ""

echo "=== 7. Testing Cover Letter Generator ==="
COVER_RESPONSE=$(curl -s -X POST "$API_BASE/analysis/cover-letter" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"resumeId\":$RESUME_ID,\"jobDescription\":\"Java Backend Developer role with Spring Security exposure\"}")
echo "$COVER_RESPONSE"
echo ""

echo "=== E2E API Verification Complete ==="
