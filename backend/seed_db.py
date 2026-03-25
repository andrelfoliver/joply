#!/usr/bin/env python3
"""
Script to seed the database with sample companies and jobs
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from datetime import datetime, timezone
import uuid

async def seed_database():
    # Connect to MongoDB
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'test_database')
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("🌱 Seeding database...")
    
    # Create companies
    companies = [
        {
            "company_id": f"comp_{uuid.uuid4().hex[:12]}",
            "name": "Island Health",
            "email": "hr@islandhealth.ca",
            "description": "One of BC's largest health authorities",
            "verified": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "company_id": f"comp_{uuid.uuid4().hex[:12]}",
            "name": "Vancouver Coastal Health",
            "email": "careers@vch.ca",
            "description": "Vancouver's primary health authority",
            "verified": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "company_id": f"comp_{uuid.uuid4().hex[:12]}",
            "name": "Fraser Health",
            "email": "jobs@fraserhealth.ca",
            "description": "Fraser Valley health services",
            "verified": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "company_id": f"comp_{uuid.uuid4().hex[:12]}",
            "name": "BuildCore Construction",
            "email": "hr@buildcore.ca",
            "description": "Leading construction company in BC",
            "verified": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "company_id": f"comp_{uuid.uuid4().hex[:12]}",
            "name": "Maple AI Technologies",
            "email": "careers@mapleai.ca",
            "description": "Tech startup in Vancouver",
            "verified": True,
            "created_at": datetime.now(timezone.utc)
        },
    ]
    
    # Clear existing companies
    await db.companies.delete_many({})
    
    # Insert companies
    await db.companies.insert_many(companies)
    print(f"✅ Created {len(companies)} companies")
    
    # Create jobs
    jobs = [
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[0]["company_id"],
            "company_name": companies[0]["name"],
            "title": "Health Care Aide",
            "location": "Victoria",
            "province": "BC",
            "salary": "$24/h",
            "description": "Provide direct care to patients in hospital settings. Must have HCA certificate and excellent communication skills.",
            "sponsorship": True,
            "noc_code": "33102",
            "clb_required": "CLB 5",
            "stream_type": "BCPNP",
            "requirements": ["HCA Certificate", "English proficiency", "Compassionate care"],
            "area": "Saúde",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[1]["company_id"],
            "company_name": companies[1]["name"],
            "title": "Registered Nurse",
            "location": "Vancouver",
            "province": "BC",
            "salary": "$36/h",
            "description": "Provide nursing care in acute care settings. RN license required. BCPNP sponsorship available for qualified candidates.",
            "sponsorship": True,
            "noc_code": "31301",
            "clb_required": "CLB 7",
            "stream_type": "BCPNP",
            "requirements": ["RN License", "2+ years experience", "CLB 7+"],
            "area": "Saúde",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[2]["company_id"],
            "company_name": companies[2]["name"],
            "title": "Licensed Practical Nurse",
            "location": "Surrey",
            "province": "BC",
            "salary": "$28/h",
            "description": "Support patients with medication administration and basic care. LPN license required.",
            "sponsorship": True,
            "noc_code": "32101",
            "clb_required": "CLB 6",
            "stream_type": "BCPNP",
            "requirements": ["LPN License", "English CLB 6+"],
            "area": "Saúde",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[3]["company_id"],
            "company_name": companies[3]["name"],
            "title": "Carpenter",
            "location": "Kelowna",
            "province": "BC",
            "salary": "$32/h",
            "description": "Residential and commercial carpentry work. Red Seal preferred. BCPNP sponsorship available.",
            "sponsorship": True,
            "noc_code": "72310",
            "clb_required": "CLB 5",
            "stream_type": "BCPNP",
            "requirements": ["3+ years experience", "Red Seal preferred", "Own tools"],
            "area": "Construção",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[3]["company_id"],
            "company_name": companies[3]["name"],
            "title": "Construction Labourer",
            "location": "Kamloops",
            "province": "BC",
            "salary": "$22/h",
            "description": "General construction labour. No experience required, willing to train. Sponsorship available.",
            "sponsorship": True,
            "noc_code": "75110",
            "clb_required": "CLB 4",
            "stream_type": "BCPNP",
            "requirements": ["Physical fitness", "Willing to learn", "Safety conscious"],
            "area": "Construção",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[4]["company_id"],
            "company_name": companies[4]["name"],
            "title": "Software Developer",
            "location": "Vancouver",
            "province": "BC",
            "salary": "$75,000-$95,000/year",
            "description": "Full-stack developer for AI/ML applications. React, Python, AWS experience required. BCPNP Tech stream sponsorship.",
            "sponsorship": True,
            "noc_code": "21232",
            "clb_required": "CLB 7",
            "stream_type": "BCPNP",
            "requirements": ["3+ years development", "React/Node.js", "Python/ML experience"],
            "area": "TI / Dados",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[4]["company_id"],
            "company_name": companies[4]["name"],
            "title": "Data Analyst",
            "location": "Vancouver",
            "province": "BC",
            "salary": "$65,000-$80,000/year",
            "description": "Analyze data and create insights for business decisions. SQL, Python, Tableau experience required.",
            "sponsorship": True,
            "noc_code": "21223",
            "clb_required": "CLB 6",
            "stream_type": "BCPNP",
            "requirements": ["SQL proficiency", "Python/R", "Data visualization"],
            "area": "TI / Dados",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[0]["company_id"],
            "company_name": companies[0]["name"],
            "title": "Medical Laboratory Technician",
            "location": "Victoria",
            "province": "BC",
            "salary": "$30/h",
            "description": "Perform laboratory tests and procedures. MLT certification required.",
            "sponsorship": True,
            "noc_code": "32120",
            "clb_required": "CLB 6",
            "stream_type": "BCPNP",
            "requirements": ["MLT Certification", "Lab experience", "Attention to detail"],
            "area": "Saúde",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[3]["company_id"],
            "company_name": companies[3]["name"],
            "title": "Electrician",
            "location": "Burnaby",
            "province": "BC",
            "salary": "$38/h",
            "description": "Industrial and commercial electrical work. Journeyman ticket required. BCPNP sponsorship available.",
            "sponsorship": True,
            "noc_code": "72200",
            "clb_required": "CLB 5",
            "stream_type": "BCPNP",
            "requirements": ["Journeyman Electrician", "3+ years experience", "Safety training"],
            "area": "Construção",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
        {
            "job_id": f"job_{uuid.uuid4().hex[:12]}",
            "company_id": companies[1]["company_id"],
            "company_name": companies[1]["name"],
            "title": "Occupational Therapist",
            "location": "Vancouver",
            "province": "BC",
            "salary": "$40/h",
            "description": "Help patients develop, recover, and improve skills for daily living. OT license required.",
            "sponsorship": True,
            "noc_code": "31302",
            "clb_required": "CLB 7",
            "stream_type": "BCPNP",
            "requirements": ["OT License", "Patient care experience", "Strong communication"],
            "area": "Saúde",
            "status": "active",
            "created_at": datetime.now(timezone.utc)
        },
    ]
    
    # Clear existing jobs
    await db.jobs.delete_many({})
    
    # Insert jobs
    await db.jobs.insert_many(jobs)
    print(f"✅ Created {len(jobs)} jobs")
    
    print("\n🎉 Database seeding complete!")
    print(f"\nCompanies: {len(companies)}")
    print(f"Jobs: {len(jobs)}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
