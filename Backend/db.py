import os
from pymongo import MongoClient, ReturnDocument
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://ganeshmekala608_db_user:Ganesh%40143@cluster0.vfipasx.mongodb.net/")

# Connect to MongoDB Atlas
client = MongoClient(MONGO_URI)
db = client['real_estate_db']

def get_next_sequence_value(sequence_name, start_val):
    """
    Atomically get the next ID using find_one_and_update.
    Ensures start_val is respected as the starting counter value.
    """
    result = db.counters.find_one_and_update(
        {'_id': sequence_name},
        {'$inc': {'seq': 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER
    )
    
    if result.get('seq', 1) == 1 or result.get('seq', 1) < start_val:
        db.counters.update_one({'_id': sequence_name}, {'$set': {'seq': start_val}})
        return start_val
    return result['seq']

def seed_database():
    """
    Seeds the database with sample data if the collections are empty.
    """
    # Seed Customers
    if db.customers.count_documents({}) == 0:
        db.customers.insert_one({
            "customer_id": 101,
            "full_name": "Rahul Sharma",
            "email": "rahul@gmail.com",
            "phone": "9876543210",
            "city": "Hyderabad",
            "password": "rahul123"
        })
        get_next_sequence_value("customer_id", 101)
        print("Customers seeded.")

    # Seed Agents
    if db.agents.count_documents({}) == 0:
        db.agents.insert_many([
            {
                "agent_id": 301,
                "agent_name": "Anil Kumar",
                "phone": "9876541230",
                "email": "anil@realestate.com",
                "experience": 8,
                "specialization": "Residential Properties"
            },
            {
                "agent_id": 302,
                "agent_name": "Priya Nair",
                "phone": "9876540001",
                "email": "priya@realestate.com",
                "experience": 5,
                "specialization": "Villas & Luxury Homes"
            },
            {
                "agent_id": 303,
                "agent_name": "Vikram Malhotra",
                "phone": "9876540002",
                "email": "vikram@realestate.com",
                "experience": 10,
                "specialization": "Commercial & Plots"
            }
        ])
        get_next_sequence_value("agent_id", 303)
        print("Agents seeded.")

    # Seed Properties
    if db.properties.count_documents({}) == 0:
        db.properties.insert_many([
            {
                "property_id": 201,
                "property_title": "Luxury 3BHK Apartment",
                "property_type": "Apartment",
                "location": "Bangalore",
                "price": 8500000,
                "bedrooms": 3,
                "bathrooms": 2,
                "area_sqft": 1650,
                "status": "Available",
                "image_url": "apartment.jpg"
            },
            {
                "property_id": 202,
                "property_title": "Emerald Hills Villa",
                "property_type": "Villa",
                "location": "Bangalore",
                "price": 25000000,
                "bedrooms": 4,
                "bathrooms": 4,
                "area_sqft": 3500,
                "status": "Available",
                "image_url": "villa.jpg"
            },
            {
                "property_id": 203,
                "property_title": "Cozy Independent House",
                "property_type": "Independent House",
                "location": "Hyderabad",
                "price": 6500000,
                "bedrooms": 2,
                "bathrooms": 2,
                "area_sqft": 1200,
                "status": "Available",
                "image_url": "house.jpg"
            },
            {
                "property_id": 204,
                "property_title": "Prime Commercial Office",
                "property_type": "Commercial",
                "location": "Mumbai",
                "price": 18000000,
                "bedrooms": 0,
                "bathrooms": 2,
                "area_sqft": 2200,
                "status": "Available",
                "image_url": "commercial.jpg"
            },
            {
                "property_id": 205,
                "property_title": "Downtown Studio Apartment",
                "property_type": "Apartment",
                "location": "Chennai",
                "price": 4500000,
                "bedrooms": 1,
                "bathrooms": 1,
                "area_sqft": 600,
                "status": "Rented",
                "image_url": "studio.jpg"
            }
        ])
        get_next_sequence_value("property_id", 205)
        print("Properties seeded.")

    # Seed Bookings
    if db.bookings.count_documents({}) == 0:
        db.bookings.insert_one({
            "booking_id": 401,
            "customer_name": "Rahul Sharma",
            "property_title": "Luxury 3BHK Apartment",
            "visit_date": "2026-08-20",
            "visit_time": "11:00",
            "agent_name": "Anil Kumar",
            "booking_status": "Scheduled"
        })
        get_next_sequence_value("booking_id", 401)
        print("Bookings seeded.")

    # Seed Inquiries
    if db.inquiries.count_documents({}) == 0:
        db.inquiries.insert_one({
            "inquiry_id": 501,
            "customer_name": "Rahul Sharma",
            "property_title": "Luxury 3BHK Apartment",
            "message": "Is home loan assistance available?",
            "inquiry_date": "2026-08-10",
            "response_status": "Pending"
        })
        get_next_sequence_value("inquiry_id", 501)
        print("Inquiries seeded.")

# Auto-run seeding when database module is imported
try:
    seed_database()
except Exception as e:
    print(f"Error seeding database: {e}")

def serialize_doc(doc):
    if not doc:
        return None
    doc = dict(doc)
    if '_id' in doc:
        doc['_id'] = str(doc['_id'])
    return doc

def serialize_list(docs):
    return [serialize_doc(doc) for doc in docs]

