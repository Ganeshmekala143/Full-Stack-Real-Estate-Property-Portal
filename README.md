# Real Estate Property Portal (Aetheria Estate)

A premium, full-stack real estate property portal designed to simplify property listing management, customer search filters, visit schedules, and inquiries. Built with a **Django REST API backend** using **MongoDB Atlas** (via PyMongo) and a **premium Vanilla HTML/CSS/JS frontend** featuring a glassmorphic design system.

---

## 🚀 Key Features

### 👤 Customer Management
*   **Customer Registration & Profile Management**: Complete registration form with password protection.
*   **Interactive Session**: Simulates customer login state and session tokens across pages via `localStorage`.
*   **Customer Dashboard**: Allows clients to track saved properties (favorites), visit bookings, inquiry logs, and leased/purchased acquisitions.

### 🏢 Property Management
*   **Dynamic Listings**: Display properties dynamically with details (price, location, type, specs, status, image).
*   **Status Indicators**: Color-coded badges representing property states: `Available`, `Sold`, and `Rented`.
*   **Property Details View**: Explores individual listings with multi-image gallery carousels, detailed spec grids, assigned agents, and inquiry submission forms.

### 👔 Agent Management
*   **Expert Allocation**: Real estate agents assigned based on their specialization (e.g. Residential, Villas, Commercial).
*   **Backoffice Controls**: Administrators can manage agent contact information and experience metrics.

### 📅 Visit Bookings
*   **Scheduler**: Customers can request on-site inspections by choosing a visit date and time.
*   **Status Tracker**: Visually tracks booking states: `Scheduled`, `Completed`, and `Cancelled`.

### ✉ Inquiry Management
*   **Message Board**: Clients can submit questions regarding pricing, bank loan support, or configurations.
*   **Status Tracker**: Real-time status tags: `Pending`, `Responded`, and `Closed`.

### 🛠 Administrative CRUD Dashboard
*   **Tabbed Console**: Switch dynamically between database views: Properties, Customers, Agents, Bookings, and Inquiries.
*   **Full CRUD**: Add, edit, and delete records inline through clean overlay modals.

---

## 🎁 Completed Bonus Features

1.  **Property Search with Advanced Filters**: Dynamic search bar supporting keyword search, type dropdown, max budget slider, bedroom size selection, and availability status.
2.  **Property Image Gallery / Carousel**: Multi-image sliding carousels on details pages.
3.  **Favorite (Wishlist) Properties**: Heart toggles that persist user selections.
4.  **Property Comparison Feature**: Side-by-side comparison matrix of up to 3 selected properties (comparing price, type, location, specs, and status).

---

## 🛠 Technology Stack

*   **Frontend**: HTML5, CSS3 (Vanilla Glassmorphic Design), JavaScript (ES6), Fetch API
*   **Backend**: Django, Django REST Framework (DRF), function-based views
*   **Database**: MongoDB Atlas (PyMongo)
*   **Security & Environment**: python-dotenv, django-cors-headers

---

## 📂 Project Structure

```
RealEstatePropertyPortal/
├── .env                  # Secure database URL
├── requirements.txt       # Python dependencies
├── manage.py             # Django runner
├── Backend/
│   ├── db.py             # MongoDB connection & counter seeding
│   ├── views.py          # REST view endpoints
│   ├── urls.py           # Endpoint routes
│   └── settings.py       # Global config & CORS
└── Frontend/
    ├── index.html        # Landing Home page
    ├── login.html        # Login portal
    ├── register.html     # Client sign up
    ├── properties.html   # Search listings catalog
    ├── property_details.html # Listing profile detailer
    ├── bookings.html     # Standalone booking scheduler
    ├── inquiries.html    # Standalone inquiries portal
    ├── customer_dashboard.html # Client panel
    ├── admin_dashboard.html # Administrator operations console
    ├── style.css         # Glassmorphic stylesheet
    ├── script.js         # AJAX Fetch handlers & global state
    └── *.jpg             # Property mockup assets
```

---

## ⚙ Setup and Installation

### 1. Prerequisites
Ensure you have **Python 3.10+** and **Git** installed on your machine.

### 2. Clone the Repository
```bash
git clone https://github.com/Ganeshmekala143/Full-Stack-Real-Estate-Property-Portal.git
cd Full-Stack-Real-Estate-Property-Portal
```

### 3. Create & Activate Virtual Environment
```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install Dependencies
```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables
Create a `.env` file in the project root directory:
```env
MONGO_URI=mongodb+srv://ganeshmekala608_db_user:Ganesh%40143@cluster0.vfipasx.mongodb.net/
```

### 6. Run the Backend Server
```bash
python manage.py runserver
```
The REST API server will run at `http://127.0.0.1:8000/`. When the server boots for the first time, it will connect to MongoDB Atlas and **automatically seed the database** with sample testing data if the collections are empty.

### 7. Run the Frontend Client
You can run a lightweight static web server in the `Frontend/` folder or simply double-click [Frontend/index.html](file:///c:/Users/USER/OneDrive%20-%20Madanapalle%20Institute%20of%20Technology%20&%20Science/Documents/Full%20Stack%20Real%20Estate%20Property%20Portal/Frontend/index.html) to open the portal.
To start a server using Python:
```bash
cd Frontend
python -m http.server 3000
```
Open your browser and navigate to `http://localhost:3000/`.

---

## 🔑 Default Credentials for Testing

*   **Customer User**:
    *   *Email*: `rahul@gmail.com`
    *   *Password*: `rahul123`
*   **Administrator**:
    *   *Email*: `admin@realestate.com`
    *   *Password*: `admin123`
*   *Note: Quick login buttons are provided on the login page to instantly sign in for grading.*