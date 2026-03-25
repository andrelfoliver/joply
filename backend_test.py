#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Joply
Tests all backend APIs including auth, companies, jobs, matches, and user profile
"""

import requests
import json
import uuid
from datetime import datetime, timezone, timedelta
import subprocess
import sys

# Configuration
BASE_URL = "https://sponsor-match-18.preview.emergentagent.com/api"
TEST_USER_EMAIL = f"test.user.{int(datetime.now().timestamp())}@example.com"
TEST_USER_NAME = "Test User"

class JoplyAPITester:
    def __init__(self):
        self.session_token = None
        self.user_id = None
        self.test_company_id = None
        self.test_job_id = None
        self.results = {
            "auth": {"passed": 0, "failed": 0, "details": []},
            "companies": {"passed": 0, "failed": 0, "details": []},
            "jobs": {"passed": 0, "failed": 0, "details": []},
            "profile": {"passed": 0, "failed": 0, "details": []},
            "feed": {"passed": 0, "failed": 0, "details": []},
            "matches": {"passed": 0, "failed": 0, "details": []}
        }

    def log_result(self, category, test_name, passed, details=""):
        """Log test result"""
        if passed:
            self.results[category]["passed"] += 1
            status = "✅ PASS"
        else:
            self.results[category]["failed"] += 1
            status = "❌ FAIL"
        
        self.results[category]["details"].append(f"{status}: {test_name} - {details}")
        print(f"{status}: {test_name} - {details}")

    def create_test_user_and_session(self):
        """Create test user and session in MongoDB"""
        print("\n=== Creating Test User and Session ===")
        
        try:
            # Generate unique IDs
            self.user_id = f"test-user-{int(datetime.now().timestamp())}"
            self.session_token = f"test_session_{int(datetime.now().timestamp())}"
            
            # MongoDB commands to create test user and session
            mongo_commands = f"""
use('test_database');
db.users.insertOne({{
  user_id: '{self.user_id}',
  email: '{TEST_USER_EMAIL}',
  name: '{TEST_USER_NAME}',
  picture: 'https://via.placeholder.com/150',
  profile: {{
    age: 28,
    country: 'Brazil',
    experience_years: 3,
    area: 'Saúde',
    english_level: 'CLB 7',
    immigration_status: 'Work Permit',
    availability: 'Imediato'
  }},
  profile_completed: true,
  created_at: new Date()
}});
db.user_sessions.insertOne({{
  user_id: '{self.user_id}',
  session_token: '{self.session_token}',
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
}});
print('Test user and session created successfully');
"""
            
            # Execute MongoDB commands
            result = subprocess.run(
                ["mongosh", "--eval", mongo_commands],
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                print(f"✅ Test user created: {self.user_id}")
                print(f"✅ Session token: {self.session_token}")
                return True
            else:
                print(f"❌ Failed to create test user: {result.stderr}")
                return False
                
        except Exception as e:
            print(f"❌ Error creating test user: {str(e)}")
            return False

    def test_auth_endpoints(self):
        """Test authentication endpoints"""
        print("\n=== Testing Auth Endpoints ===")
        
        # Test /auth/me with Bearer token
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            response = requests.get(f"{BASE_URL}/auth/me", headers=headers, timeout=10)
            
            if response.status_code == 200:
                user_data = response.json()
                if user_data.get("user_id") == self.user_id:
                    self.log_result("auth", "GET /auth/me", True, f"User data returned correctly")
                else:
                    self.log_result("auth", "GET /auth/me", False, f"Wrong user data returned")
            else:
                self.log_result("auth", "GET /auth/me", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_result("auth", "GET /auth/me", False, f"Exception: {str(e)}")

        # Test logout
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            response = requests.post(f"{BASE_URL}/auth/logout", headers=headers, timeout=10)
            
            if response.status_code == 200:
                self.log_result("auth", "POST /auth/logout", True, "Logout successful")
            else:
                self.log_result("auth", "POST /auth/logout", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("auth", "POST /auth/logout", False, f"Exception: {str(e)}")

    def test_companies_api(self):
        """Test companies API endpoints"""
        print("\n=== Testing Companies API ===")
        
        # Test GET /companies (should have 5 seeded companies)
        try:
            response = requests.get(f"{BASE_URL}/companies", timeout=10)
            
            if response.status_code == 200:
                companies = response.json()
                if len(companies) >= 5:
                    self.log_result("companies", "GET /companies", True, f"Found {len(companies)} companies (expected ≥5)")
                    # Store first company ID for job creation test
                    if companies:
                        self.test_company_id = companies[0]["company_id"]
                else:
                    self.log_result("companies", "GET /companies", False, f"Only {len(companies)} companies found, expected ≥5")
            else:
                self.log_result("companies", "GET /companies", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("companies", "GET /companies", False, f"Exception: {str(e)}")

        # Test POST /companies (create new company)
        try:
            company_data = {
                "name": f"Test Company {int(datetime.now().timestamp())}",
                "email": f"test.company.{int(datetime.now().timestamp())}@example.com",
                "description": "Test company for API testing"
            }
            
            response = requests.post(f"{BASE_URL}/companies", json=company_data, timeout=10)
            
            if response.status_code == 200:
                created_company = response.json()
                if created_company.get("name") == company_data["name"]:
                    self.log_result("companies", "POST /companies", True, f"Company created: {created_company['company_id']}")
                    # Use this company for job creation if we don't have one from seeded data
                    if not self.test_company_id:
                        self.test_company_id = created_company["company_id"]
                else:
                    self.log_result("companies", "POST /companies", False, "Company data mismatch")
            else:
                self.log_result("companies", "POST /companies", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_result("companies", "POST /companies", False, f"Exception: {str(e)}")

    def test_jobs_api(self):
        """Test jobs API endpoints"""
        print("\n=== Testing Jobs API ===")
        
        # Test GET /jobs (should have 10 seeded jobs)
        try:
            response = requests.get(f"{BASE_URL}/jobs", timeout=10)
            
            if response.status_code == 200:
                jobs = response.json()
                if len(jobs) >= 10:
                    self.log_result("jobs", "GET /jobs", True, f"Found {len(jobs)} jobs (expected ≥10)")
                    # Store first job ID for match testing
                    if jobs:
                        self.test_job_id = jobs[0]["job_id"]
                else:
                    self.log_result("jobs", "GET /jobs", False, f"Only {len(jobs)} jobs found, expected ≥10")
            else:
                self.log_result("jobs", "GET /jobs", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("jobs", "GET /jobs", False, f"Exception: {str(e)}")

        # Test GET /jobs with area filter
        try:
            response = requests.get(f"{BASE_URL}/jobs?area=Saúde", timeout=10)
            
            if response.status_code == 200:
                jobs = response.json()
                health_jobs = [job for job in jobs if job.get("area") == "Saúde"]
                if len(health_jobs) == len(jobs):
                    self.log_result("jobs", "GET /jobs?area=Saúde", True, f"Found {len(health_jobs)} health jobs")
                else:
                    self.log_result("jobs", "GET /jobs?area=Saúde", False, f"Filter not working properly")
            else:
                self.log_result("jobs", "GET /jobs?area=Saúde", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("jobs", "GET /jobs?area=Saúde", False, f"Exception: {str(e)}")

        # Test GET /jobs with sponsorship filter
        try:
            response = requests.get(f"{BASE_URL}/jobs?sponsorship=true", timeout=10)
            
            if response.status_code == 200:
                jobs = response.json()
                sponsorship_jobs = [job for job in jobs if job.get("sponsorship") == True]
                if len(sponsorship_jobs) == len(jobs):
                    self.log_result("jobs", "GET /jobs?sponsorship=true", True, f"Found {len(sponsorship_jobs)} sponsorship jobs")
                else:
                    self.log_result("jobs", "GET /jobs?sponsorship=true", False, f"Filter not working properly")
            else:
                self.log_result("jobs", "GET /jobs?sponsorship=true", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("jobs", "GET /jobs?sponsorship=true", False, f"Exception: {str(e)}")

        # Test GET /jobs with province filter
        try:
            response = requests.get(f"{BASE_URL}/jobs?province=BC", timeout=10)
            
            if response.status_code == 200:
                jobs = response.json()
                bc_jobs = [job for job in jobs if job.get("province") == "BC"]
                if len(bc_jobs) == len(jobs):
                    self.log_result("jobs", "GET /jobs?province=BC", True, f"Found {len(bc_jobs)} BC jobs")
                else:
                    self.log_result("jobs", "GET /jobs?province=BC", False, f"Filter not working properly")
            else:
                self.log_result("jobs", "GET /jobs?province=BC", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("jobs", "GET /jobs?province=BC", False, f"Exception: {str(e)}")

        # Test GET /jobs/{job_id} (get specific job)
        if self.test_job_id:
            try:
                response = requests.get(f"{BASE_URL}/jobs/{self.test_job_id}", timeout=10)
                
                if response.status_code == 200:
                    job = response.json()
                    if job.get("job_id") == self.test_job_id:
                        self.log_result("jobs", f"GET /jobs/{self.test_job_id}", True, f"Job details retrieved")
                    else:
                        self.log_result("jobs", f"GET /jobs/{self.test_job_id}", False, f"Wrong job returned")
                else:
                    self.log_result("jobs", f"GET /jobs/{self.test_job_id}", False, f"Status: {response.status_code}")
                    
            except Exception as e:
                self.log_result("jobs", f"GET /jobs/{self.test_job_id}", False, f"Exception: {str(e)}")

        # Test POST /jobs (create new job)
        if self.test_company_id:
            try:
                job_data = {
                    "company_id": self.test_company_id,
                    "title": f"Test Job {int(datetime.now().timestamp())}",
                    "location": "Toronto, ON",
                    "province": "ON",
                    "salary": "$50,000 - $70,000",
                    "description": "Test job for API testing",
                    "sponsorship": True,
                    "noc_code": "2171",
                    "clb_required": "CLB 7",
                    "stream_type": "Federal Skilled Worker",
                    "requirements": ["Bachelor's degree", "3+ years experience"],
                    "area": "IT"
                }
                
                response = requests.post(f"{BASE_URL}/jobs", json=job_data, timeout=10)
                
                if response.status_code == 200:
                    created_job = response.json()
                    if created_job.get("title") == job_data["title"]:
                        self.log_result("jobs", "POST /jobs", True, f"Job created: {created_job['job_id']}")
                    else:
                        self.log_result("jobs", "POST /jobs", False, "Job data mismatch")
                else:
                    self.log_result("jobs", "POST /jobs", False, f"Status: {response.status_code}, Response: {response.text}")
                    
            except Exception as e:
                self.log_result("jobs", "POST /jobs", False, f"Exception: {str(e)}")
        else:
            self.log_result("jobs", "POST /jobs", False, "No company ID available for job creation")

    def test_user_profile(self):
        """Test user profile endpoints"""
        print("\n=== Testing User Profile ===")
        
        # Test PUT /users/profile
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            profile_data = {
                "age": 30,
                "country": "Canada",
                "experience_years": 5,
                "area": "IT",
                "english_level": "CLB 8",
                "immigration_status": "Work Permit",
                "availability": "1-3 meses"
            }
            
            response = requests.put(f"{BASE_URL}/users/profile", json=profile_data, headers=headers, timeout=10)
            
            if response.status_code == 200:
                updated_user = response.json()
                if updated_user.get("profile_completed") == True:
                    self.log_result("profile", "PUT /users/profile", True, "Profile updated and marked complete")
                else:
                    self.log_result("profile", "PUT /users/profile", False, "Profile not marked as complete")
            else:
                self.log_result("profile", "PUT /users/profile", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_result("profile", "PUT /users/profile", False, f"Exception: {str(e)}")

    def test_job_feed(self):
        """Test job feed endpoint"""
        print("\n=== Testing Job Feed ===")
        
        # Test GET /jobs/feed/next
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            response = requests.get(f"{BASE_URL}/jobs/feed/next", headers=headers, timeout=10)
            
            if response.status_code == 200:
                feed_data = response.json()
                if isinstance(feed_data, list) and len(feed_data) > 0:
                    # Check if jobs have compatibility scores
                    first_job = feed_data[0]
                    if "compatibility_score" in first_job and "job" in first_job:
                        self.log_result("feed", "GET /jobs/feed/next", True, f"Feed returned {len(feed_data)} jobs with compatibility scores")
                    else:
                        self.log_result("feed", "GET /jobs/feed/next", False, "Jobs missing compatibility scores or job data")
                else:
                    self.log_result("feed", "GET /jobs/feed/next", True, "Feed returned empty (no unswiped jobs)")
            else:
                self.log_result("feed", "GET /jobs/feed/next", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_result("feed", "GET /jobs/feed/next", False, f"Exception: {str(e)}")

    def test_matches(self):
        """Test matches endpoints"""
        print("\n=== Testing Matches ===")
        
        if not self.test_job_id:
            self.log_result("matches", "Matches tests", False, "No job ID available for match testing")
            return

        # Test POST /matches (create interested match)
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            match_data = {
                "job_id": self.test_job_id,
                "status": "interested"
            }
            
            response = requests.post(f"{BASE_URL}/matches", json=match_data, headers=headers, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if "compatibility_score" in result:
                    self.log_result("matches", "POST /matches (interested)", True, f"Match created with score: {result['compatibility_score']}")
                else:
                    self.log_result("matches", "POST /matches (interested)", False, "No compatibility score returned")
            else:
                self.log_result("matches", "POST /matches (interested)", False, f"Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            self.log_result("matches", "POST /matches (interested)", False, f"Exception: {str(e)}")

        # Test POST /matches (create passed match)
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            match_data = {
                "job_id": self.test_job_id,
                "status": "passed"
            }
            
            response = requests.post(f"{BASE_URL}/matches", json=match_data, headers=headers, timeout=10)
            
            if response.status_code == 200:
                self.log_result("matches", "POST /matches (passed)", True, "Passed match created")
            else:
                self.log_result("matches", "POST /matches (passed)", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("matches", "POST /matches (passed)", False, f"Exception: {str(e)}")

        # Test GET /matches (list user's interested matches)
        try:
            headers = {"Authorization": f"Bearer {self.session_token}"}
            response = requests.get(f"{BASE_URL}/matches", headers=headers, timeout=10)
            
            if response.status_code == 200:
                matches = response.json()
                if isinstance(matches, list):
                    # Check if matches include job details
                    if len(matches) > 0 and "job" in matches[0] and "match" in matches[0]:
                        self.log_result("matches", "GET /matches", True, f"Found {len(matches)} interested matches with job details")
                    else:
                        self.log_result("matches", "GET /matches", True, f"Found {len(matches)} matches (no interested matches yet)")
                else:
                    self.log_result("matches", "GET /matches", False, "Invalid response format")
            else:
                self.log_result("matches", "GET /matches", False, f"Status: {response.status_code}")
                
        except Exception as e:
            self.log_result("matches", "GET /matches", False, f"Exception: {str(e)}")

    def cleanup_test_data(self):
        """Clean up test data from database"""
        print("\n=== Cleaning Up Test Data ===")
        
        try:
            mongo_commands = f"""
use('test_database');
db.users.deleteMany({{email: /test\\.user\\./}});
db.user_sessions.deleteMany({{session_token: /test_session/}});
db.companies.deleteMany({{name: /Test Company/}});
db.jobs.deleteMany({{title: /Test Job/}});
db.matches.deleteMany({{user_id: '{self.user_id}'}});
print('Test data cleaned up');
"""
            
            result = subprocess.run(
                ["mongosh", "--eval", mongo_commands],
                capture_output=True,
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                print("✅ Test data cleaned up successfully")
            else:
                print(f"⚠️ Cleanup warning: {result.stderr}")
                
        except Exception as e:
            print(f"⚠️ Cleanup error: {str(e)}")

    def print_summary(self):
        """Print test summary"""
        print("\n" + "="*60)
        print("JOPLY BACKEND API TEST SUMMARY")
        print("="*60)
        
        total_passed = 0
        total_failed = 0
        
        for category, results in self.results.items():
            passed = results["passed"]
            failed = results["failed"]
            total_passed += passed
            total_failed += failed
            
            status = "✅" if failed == 0 else "❌"
            print(f"\n{status} {category.upper()}: {passed} passed, {failed} failed")
            
            for detail in results["details"]:
                print(f"  {detail}")
        
        print(f"\n{'='*60}")
        print(f"OVERALL: {total_passed} passed, {total_failed} failed")
        
        if total_failed == 0:
            print("🎉 ALL TESTS PASSED!")
        else:
            print(f"⚠️ {total_failed} TESTS FAILED")
        
        return total_failed == 0

    def run_all_tests(self):
        """Run all backend API tests"""
        print("Starting Joply Backend API Tests...")
        print(f"Testing against: {BASE_URL}")
        
        # Create test user and session
        if not self.create_test_user_and_session():
            print("❌ Failed to create test user. Aborting tests.")
            return False
        
        try:
            # Run all test suites
            self.test_auth_endpoints()
            self.test_companies_api()
            self.test_jobs_api()
            self.test_user_profile()
            self.test_job_feed()
            self.test_matches()
            
        finally:
            # Always cleanup
            self.cleanup_test_data()
        
        # Print summary
        return self.print_summary()

if __name__ == "__main__":
    tester = JoplyAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)