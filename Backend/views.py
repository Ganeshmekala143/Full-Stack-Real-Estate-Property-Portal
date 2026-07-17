import json
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.views.decorators.csrf import csrf_exempt
from .db import db, get_next_sequence_value, serialize_doc, serialize_list

# Helper serialization function (redundant check, import safe)
def serialize(data):
    if isinstance(data, list):
        return serialize_list(data)
    return serialize_doc(data)


# ==========================================
# MODULE 1: CUSTOMER MANAGEMENT APIs
# ==========================================

@csrf_exempt
@api_view(['POST'])
def add_customer(request):
    try:
        data = request.data
        full_name = data.get('full_name')
        email = data.get('email')
        phone = data.get('phone')
        city = data.get('city')
        password = data.get('password')

        if not (full_name and email and password):
            return Response({"error": "Missing required fields (full_name, email, password)"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if customer already exists
        if db.customers.find_one({"email": email}):
            return Response({"error": "Email already registered"}, status=status.HTTP_400_BAD_REQUEST)

        customer_id = get_next_sequence_value("customer_id", 101)
        new_customer = {
            "customer_id": int(customer_id),
            "full_name": full_name,
            "email": email,
            "phone": phone or "",
            "city": city or "",
            "password": password
        }
        db.customers.insert_one(new_customer)
        return Response(serialize(new_customer), status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_customers(request):
    try:
        customers = list(db.customers.find())
        return Response(serialize(customers), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['PUT'])
def update_customer(request, id):
    try:
        customer_id = int(id)
        data = request.data
        update_fields = {}
        for field in ['full_name', 'email', 'phone', 'city', 'password']:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return Response({"error": "No update fields provided"}, status=status.HTTP_400_BAD_REQUEST)

        result = db.customers.find_one_and_update(
            {"customer_id": customer_id},
            {"$set": update_fields},
            return_document=True
        )
        if not result:
            return Response({"error": "Customer not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(serialize(result), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['DELETE'])
def delete_customer(request, id):
    try:
        customer_id = int(id)
        result = db.customers.delete_one({"customer_id": customer_id})
        if result.deleted_count == 0:
            return Response({"error": "Customer not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"message": "Customer deleted successfully"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['POST'])
def login_customer(request):
    try:
        data = request.data
        email = data.get('email')
        password = data.get('password')

        if not (email and password):
            return Response({"error": "Missing email or password"}, status=status.HTTP_400_BAD_REQUEST)

        # Admin login bypass / special credentials check
        if email == 'admin@realestate.com' and password == 'admin123':
            return Response({
                "role": "admin",
                "full_name": "Portal Administrator",
                "email": email,
                "customer_id": 999
            }, status=status.HTTP_200_OK)

        customer = db.customers.find_one({"email": email, "password": password})
        if not customer:
            return Response({"error": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)
        
        customer_data = serialize(customer)
        customer_data["role"] = "customer"
        return Response(customer_data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ==========================================
# MODULE 2: PROPERTY MANAGEMENT APIs
# ==========================================

@csrf_exempt
@api_view(['POST'])
def add_property(request):
    try:
        data = request.data
        property_title = data.get('property_title')
        property_type = data.get('property_type')
        location = data.get('location')
        price = data.get('price')
        bedrooms = data.get('bedrooms')
        bathrooms = data.get('bathrooms')
        area_sqft = data.get('area_sqft')
        status_val = data.get('status', 'Available')
        image_url = data.get('image_url', 'apartment.jpg')

        if not (property_title and property_type and location and price is not None):
            return Response({"error": "Missing required fields (property_title, property_type, location, price)"}, status=status.HTTP_400_BAD_REQUEST)

        property_id = get_next_sequence_value("property_id", 201)
        new_property = {
            "property_id": int(property_id),
            "property_title": property_title,
            "property_type": property_type,
            "location": location,
            "price": float(price),
            "bedrooms": int(bedrooms) if bedrooms is not None else 0,
            "bathrooms": int(bathrooms) if bathrooms is not None else 0,
            "area_sqft": int(area_sqft) if area_sqft is not None else 0,
            "status": status_val,
            "image_url": image_url
        }
        db.properties.insert_one(new_property)
        return Response(serialize(new_property), status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_properties(request):
    try:
        # Support basic query filtering for search
        properties = list(db.properties.find())
        return Response(serialize(properties), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['PUT'])
def update_property(request, id):
    try:
        property_id = int(id)
        data = request.data
        update_fields = {}
        for field in ['property_title', 'property_type', 'location', 'price', 'bedrooms', 'bathrooms', 'area_sqft', 'status', 'image_url']:
            if field in data:
                if field in ['price']:
                    update_fields[field] = float(data[field])
                elif field in ['bedrooms', 'bathrooms', 'area_sqft']:
                    update_fields[field] = int(data[field])
                else:
                    update_fields[field] = data[field]

        if not update_fields:
            return Response({"error": "No update fields provided"}, status=status.HTTP_400_BAD_REQUEST)

        result = db.properties.find_one_and_update(
            {"property_id": property_id},
            {"$set": update_fields},
            return_document=True
        )
        if not result:
            return Response({"error": "Property not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(serialize(result), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['DELETE'])
def delete_property(request, id):
    try:
        property_id = int(id)
        result = db.properties.delete_one({"property_id": property_id})
        if result.deleted_count == 0:
            return Response({"error": "Property not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"message": "Property deleted successfully"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ==========================================
# MODULE 3: AGENT MANAGEMENT APIs
# ==========================================

@csrf_exempt
@api_view(['POST'])
def add_agent(request):
    try:
        data = request.data
        agent_name = data.get('agent_name')
        phone = data.get('phone')
        email = data.get('email')
        experience = data.get('experience')
        specialization = data.get('specialization')

        if not (agent_name and email):
            return Response({"error": "Missing agent_name or email"}, status=status.HTTP_400_BAD_REQUEST)

        agent_id = get_next_sequence_value("agent_id", 301)
        new_agent = {
            "agent_id": int(agent_id),
            "agent_name": agent_name,
            "phone": phone or "",
            "email": email,
            "experience": int(experience) if experience is not None else 0,
            "specialization": specialization or "General"
        }
        db.agents.insert_one(new_agent)
        return Response(serialize(new_agent), status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_agents(request):
    try:
        agents = list(db.agents.find())
        return Response(serialize(agents), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['PUT'])
def update_agent(request, id):
    try:
        agent_id = int(id)
        data = request.data
        update_fields = {}
        for field in ['agent_name', 'phone', 'email', 'experience', 'specialization']:
            if field in data:
                if field == 'experience':
                    update_fields[field] = int(data[field])
                else:
                    update_fields[field] = data[field]

        if not update_fields:
            return Response({"error": "No update fields provided"}, status=status.HTTP_400_BAD_REQUEST)

        result = db.agents.find_one_and_update(
            {"agent_id": agent_id},
            {"$set": update_fields},
            return_document=True
        )
        if not result:
            return Response({"error": "Agent not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(serialize(result), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['DELETE'])
def delete_agent(request, id):
    try:
        agent_id = int(id)
        result = db.agents.delete_one({"agent_id": agent_id})
        if result.deleted_count == 0:
            return Response({"error": "Agent not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"message": "Agent deleted successfully"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ==========================================
# MODULE 4: VISIT BOOKING APIs
# ==========================================

@csrf_exempt
@api_view(['POST'])
def add_booking(request):
    try:
        data = request.data
        customer_name = data.get('customer_name')
        property_title = data.get('property_title')
        visit_date = data.get('visit_date')
        visit_time = data.get('visit_time')
        agent_name = data.get('agent_name')
        booking_status = data.get('booking_status', 'Scheduled')

        if not (customer_name and property_title and visit_date and visit_time):
            return Response({"error": "Missing required fields (customer_name, property_title, visit_date, visit_time)"}, status=status.HTTP_400_BAD_REQUEST)

        booking_id = get_next_sequence_value("booking_id", 401)
        new_booking = {
            "booking_id": int(booking_id),
            "customer_name": customer_name,
            "property_title": property_title,
            "visit_date": visit_date,
            "visit_time": visit_time,
            "agent_name": agent_name or "TBD",
            "booking_status": booking_status
        }
        db.bookings.insert_one(new_booking)
        return Response(serialize(new_booking), status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_bookings(request):
    try:
        bookings = list(db.bookings.find())
        return Response(serialize(bookings), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['PUT'])
def update_booking(request, id):
    try:
        booking_id = int(id)
        data = request.data
        update_fields = {}
        for field in ['customer_name', 'property_title', 'visit_date', 'visit_time', 'agent_name', 'booking_status']:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return Response({"error": "No update fields provided"}, status=status.HTTP_400_BAD_REQUEST)

        result = db.bookings.find_one_and_update(
            {"booking_id": booking_id},
            {"$set": update_fields},
            return_document=True
        )
        if not result:
            return Response({"error": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(serialize(result), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['DELETE'])
def delete_booking(request, id):
    try:
        booking_id = int(id)
        result = db.bookings.delete_one({"booking_id": booking_id})
        if result.deleted_count == 0:
            return Response({"error": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"message": "Booking deleted successfully"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ==========================================
# MODULE 5: INQUIRY MANAGEMENT APIs
# ==========================================

@csrf_exempt
@api_view(['POST'])
def add_inquiry(request):
    try:
        data = request.data
        customer_name = data.get('customer_name')
        property_title = data.get('property_title')
        message = data.get('message')
        inquiry_date = data.get('inquiry_date')
        response_status = data.get('response_status', 'Pending')

        if not (customer_name and property_title and message and inquiry_date):
            return Response({"error": "Missing required fields (customer_name, property_title, message, inquiry_date)"}, status=status.HTTP_400_BAD_REQUEST)

        inquiry_id = get_next_sequence_value("inquiry_id", 501)
        new_inquiry = {
            "inquiry_id": int(inquiry_id),
            "customer_name": customer_name,
            "property_title": property_title,
            "message": message,
            "inquiry_date": inquiry_date,
            "response_status": response_status
        }
        db.inquiries.insert_one(new_inquiry)
        return Response(serialize(new_inquiry), status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def get_inquiries(request):
    try:
        inquiries = list(db.inquiries.find())
        return Response(serialize(inquiries), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['PUT'])
def update_inquiry(request, id):
    try:
        inquiry_id = int(id)
        data = request.data
        update_fields = {}
        for field in ['customer_name', 'property_title', 'message', 'inquiry_date', 'response_status']:
            if field in data:
                update_fields[field] = data[field]

        if not update_fields:
            return Response({"error": "No update fields provided"}, status=status.HTTP_400_BAD_REQUEST)

        result = db.inquiries.find_one_and_update(
            {"inquiry_id": inquiry_id},
            {"$set": update_fields},
            return_document=True
        )
        if not result:
            return Response({"error": "Inquiry not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(serialize(result), status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@csrf_exempt
@api_view(['DELETE'])
def delete_inquiry(request, id):
    try:
        inquiry_id = int(id)
        result = db.inquiries.delete_one({"inquiry_id": inquiry_id})
        if result.deleted_count == 0:
            return Response({"error": "Inquiry not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"message": "Inquiry deleted successfully"}, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
