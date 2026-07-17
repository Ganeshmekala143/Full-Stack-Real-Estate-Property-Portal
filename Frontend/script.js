const API_BASE = 'http://127.0.0.1:8000';

// Global Session Management
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        localStorage.removeItem('currentUser');
    }
    updateNavbar();
}

function logout() {
    setCurrentUser(null);
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Toast Notifications
function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

// Global Navbar Setup
function updateNavbar() {
    const navbar = document.querySelector('nav.navbar');
    if (!navbar) return;

    const user = getCurrentUser();
    let linksHtml = `
        <li><a href="index.html" id="nav-home">Home</a></li>
        <li><a href="properties.html" id="nav-properties">Properties</a></li>
    `;

    if (user) {
        if (user.role === 'admin') {
            linksHtml += `<li><a href="admin_dashboard.html" id="nav-admin">Admin Dashboard</a></li>`;
        } else {
            linksHtml += `<li><a href="customer_dashboard.html" id="nav-dashboard">My Dashboard</a></li>`;
        }
    }

    let userSectionHtml = '';
    if (user) {
        userSectionHtml = `
            <div class="user-status">
                <span class="user-badge" style="background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3); padding: 6px 12px; border-radius: 8px; font-size: 0.9rem; font-weight: 500;">
                    Hi, ${user.full_name.split(' ')[0]} (${user.role})
                </span>
                <button onclick="logout()" class="btn-secondary" style="padding: 8px 16px; font-size: 0.9rem;">Logout</button>
            </div>
        `;
    } else {
        userSectionHtml = `
            <div class="user-status">
                <a href="login.html" class="btn-secondary" style="padding: 8px 16px; font-size: 0.9rem;">Login</a>
                <a href="register.html" class="btn-primary" style="padding: 8px 16px; font-size: 0.9rem;">Register</a>
            </div>
        `;
    }

    navbar.innerHTML = `
        <a href="index.html" class="logo">
            <span style="font-size: 1.8rem; font-weight: 800; color: #6366f1;">❖</span>
            Aetheria Estate
        </a>
        <ul class="nav-links">
            ${linksHtml}
        </ul>
        ${userSectionHtml}
    `;

    // Set Active State
    const path = window.location.pathname;
    const page = path.split("/").pop();
    if (page === 'index.html' || page === '') {
        document.getElementById('nav-home')?.classList.add('active');
    } else if (page === 'properties.html') {
        document.getElementById('nav-properties')?.classList.add('active');
    } else if (page === 'customer_dashboard.html') {
        document.getElementById('nav-dashboard')?.classList.add('active');
    } else if (page === 'admin_dashboard.html') {
        document.getElementById('nav-admin')?.classList.add('active');
    }
}

// Favorites management
function getFavorites() {
    const user = getCurrentUser();
    if (!user) return [];
    const favs = localStorage.getItem(`favs_${user.customer_id}`);
    return favs ? JSON.parse(favs) : [];
}

function toggleFavorite(propertyId) {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please login to save properties', 'warning');
        return false;
    }
    let favs = getFavorites();
    const index = favs.indexOf(propertyId);
    let added = false;
    if (index === -1) {
        favs.push(propertyId);
        added = true;
        showToast('Property added to favorites', 'success');
    } else {
        favs.splice(index, 1);
        showToast('Property removed from favorites', 'info');
    }
    localStorage.setItem(`favs_${user.customer_id}`, JSON.stringify(favs));
    return added;
}

// Comparison Management
let comparedProperties = [];
function toggleCompare(property, checkbox) {
    const index = comparedProperties.findIndex(p => p.property_id === property.property_id);
    if (checkbox.checked) {
        if (comparedProperties.length >= 3) {
            checkbox.checked = false;
            showToast('You can compare a maximum of 3 properties', 'warning');
            return;
        }
        if (index === -1) {
            comparedProperties.push(property);
        }
    } else {
        if (index !== -1) {
            comparedProperties.splice(index, 1);
        }
    }
    updateCompareDrawer();
}

function updateCompareDrawer() {
    let drawer = document.getElementById('compare-drawer');
    if (!drawer) {
        drawer = document.createElement('div');
        drawer.id = 'compare-drawer';
        drawer.className = 'compare-drawer glass';
        document.body.appendChild(drawer);
    }

    if (comparedProperties.length === 0) {
        drawer.classList.remove('active');
        return;
    }

    drawer.classList.add('active');
    let itemsHtml = '';
    comparedProperties.forEach(p => {
        itemsHtml += `
            <div class="compare-item-card">
                <img src="${p.image_url}" onerror="this.src='https://placehold.co/100x100?text=Property'" alt="${p.property_title}">
                <div class="compare-item-details">
                    <div class="compare-item-title">${p.property_title}</div>
                    <div class="compare-item-price">₹${p.price.toLocaleString('en-IN')}</div>
                </div>
            </div>
        `;
    });

    // Pad remaining comparing slots
    for (let i = comparedProperties.length; i < 3; i++) {
        itemsHtml += `
            <div class="compare-item-card" style="opacity: 0.4; border-style: dashed; justify-content: center; height: 68px;">
                <span style="font-size: 0.8rem; color: var(--text-muted);">Add property</span>
            </div>
        `;
    }

    drawer.innerHTML = `
        <div class="compare-drawer-header">
            <span style="font-weight: 600; font-size: 1.1rem;">Property Comparison (${comparedProperties.length}/3)</span>
            <span onclick="closeCompare()" style="cursor: pointer; font-size: 1.2rem;">&times;</span>
        </div>
        <div class="compare-items-grid">
            ${itemsHtml}
            <button onclick="showCompareModal()" class="btn-primary" style="height: 48px; padding: 0 24px;">Compare Now</button>
        </div>
    `;
}

function closeCompare() {
    comparedProperties = [];
    document.querySelectorAll('.compare-checkbox').forEach(cb => cb.checked = false);
    updateCompareDrawer();
}

function showCompareModal() {
    if (comparedProperties.length < 2) {
        showToast('Select at least 2 properties to compare', 'warning');
        return;
    }
    
    let modal = document.getElementById('compare-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'compare-modal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }
    modal.classList.add('active');

    let headersHtml = '<th>Specification</th>';
    let pricesHtml = '<td>Price</td>';
    let typeHtml = '<td>Type</td>';
    let locationHtml = '<td>Location</td>';
    let bedsHtml = '<td>Bedrooms</td>';
    let bathsHtml = '<td>Bathrooms</td>';
    let areaHtml = '<td>Area (sqft)</td>';
    let statusHtml = '<td>Status</td>';

    comparedProperties.forEach(p => {
        headersHtml += `<th>${p.property_title}</th>`;
        pricesHtml += `<td><strong style="color: var(--accent);">₹${p.price.toLocaleString('en-IN')}</strong></td>`;
        typeHtml += `<td>${p.property_type}</td>`;
        locationHtml += `<td>${p.location}</td>`;
        bedsHtml += `<td>${p.bedrooms} BHK</td>`;
        bathsHtml += `<td>${p.bathrooms}</td>`;
        areaHtml += `<td>${p.area_sqft} sqft</td>`;
        statusHtml += `<td><span class="property-status-badge status-${p.status.toLowerCase()}" style="position: static; display: inline-block;">${p.status}</span></td>`;
    });

    modal.innerHTML = `
        <div class="modal-content glass compare-modal-content">
            <span class="modal-close" onclick="closeCompareModal()">&times;</span>
            <h2 style="margin-bottom: 20px; font-weight: 700;">Compare Properties</h2>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>${headersHtml}</tr>
                    </thead>
                    <tbody>
                        <tr>${pricesHtml}</tr>
                        <tr>${typeHtml}</tr>
                        <tr>${locationHtml}</tr>
                        <tr>${bedsHtml}</tr>
                        <tr>${bathsHtml}</tr>
                        <tr>${areaHtml}</tr>
                        <tr>${statusHtml}</tr>
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function closeCompareModal() {
    const modal = document.getElementById('compare-modal');
    if (modal) modal.classList.remove('active');
}

// Utility: Build Property Card HTML
function createPropertyCardHTML(p, showCompareOption = true) {
    const user = getCurrentUser();
    const favs = getFavorites();
    const isFav = favs.includes(p.property_id);
    const favClass = isFav ? 'active' : '';

    return `
        <div class="property-card glass">
            <div class="property-image-wrapper">
                <img src="${p.image_url}" onerror="this.src='https://placehold.co/400x250?text=Property'" alt="${p.property_title}">
                <div class="property-badge">${p.property_type}</div>
                <div class="property-status-badge status-${p.status.toLowerCase()}">${p.status}</div>
                <button class="fav-btn ${favClass}" onclick="event.stopPropagation(); handleFavToggle(${p.property_id}, this)">
                    <span style="font-size: 1.2rem;">♥</span>
                </button>
            </div>
            <div class="property-info">
                <div class="property-price">₹${p.price.toLocaleString('en-IN')}</div>
                <h3 class="property-title" title="${p.property_title}">${p.property_title}</h3>
                <div class="property-location">📍 ${p.location}</div>
                <div class="property-specs">
                    <div class="property-spec-item">🛏 ${p.bedrooms} BHK</div>
                    <div class="property-spec-item">🛁 ${p.bathrooms} Bath</div>
                    <div class="property-spec-item">📐 ${p.area_sqft} sqft</div>
                </div>
                ${showCompareOption ? `
                <label class="compare-checkbox-label">
                    <input type="checkbox" class="compare-checkbox" data-id="${p.property_id}" onchange='handleCompareChange(${JSON.stringify(p)}, this)'>
                    Compare Property
                </label>
                ` : ''}
                <div class="property-actions">
                    <a href="property_details.html?id=${p.property_id}" class="btn-primary" style="flex: 1; text-align: center; font-size: 0.9rem;">View Details</a>
                </div>
            </div>
        </div>
    `;
}

function handleFavToggle(id, btn) {
    const added = toggleFavorite(id);
    if (added) {
        btn.classList.add('active');
    } else {
        btn.classList.remove('active');
    }
}

function handleCompareChange(property, checkbox) {
    toggleCompare(property, checkbox);
}


// ==========================================
// PAGE INITIALIZERS
// ==========================================

// 1. Home Page Init
async function initHome() {
    updateNavbar();
    try {
        const response = await fetch(`${API_BASE}/properties/`);
        if (!response.ok) throw new Error('Failed to fetch properties');
        const properties = await response.ok ? await response.json() : [];
        const container = document.getElementById('featured-properties-container');
        if (container) {
            // Display top 3 available properties
            const featured = properties.filter(p => p.status === 'Available').slice(0, 3);
            if (featured.length === 0) {
                container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 40px 0;">No properties available currently.</div>`;
            } else {
                container.innerHTML = featured.map(p => createPropertyCardHTML(p, false)).join('');
            }
        }
    } catch (error) {
        console.error(error);
        showToast('Error loading properties', 'error');
    }

    // Set up search form routing
    const searchBtn = document.getElementById('home-search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            const type = document.getElementById('search-type').value;
            const location = document.getElementById('search-location').value;
            const maxPrice = document.getElementById('search-price').value;
            window.location.href = `properties.html?type=${encodeURIComponent(type)}&location=${encodeURIComponent(location)}&price=${encodeURIComponent(maxPrice)}`;
        });
    }
}

// 2. Properties Listing Init
async function initProperties() {
    updateNavbar();

    // Toggle Advanced Filters
    const toggleBtn = document.getElementById('toggle-filters');
    const advancedBox = document.getElementById('advanced-filters');
    if (toggleBtn && advancedBox) {
        toggleBtn.addEventListener('click', () => {
            if (advancedBox.style.display === 'grid') {
                advancedBox.style.display = 'none';
                toggleBtn.textContent = 'Advanced Filters ▾';
            } else {
                advancedBox.style.display = 'grid';
                toggleBtn.textContent = 'Simple Filters ▴';
            }
        });
    }

    // Load URL params (if redirected from home search)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('type')) document.getElementById('filter-type').value = urlParams.get('type');
    if (urlParams.get('location')) document.getElementById('filter-location').value = urlParams.get('location');
    if (urlParams.get('price')) document.getElementById('filter-price').value = urlParams.get('price');

    let allProperties = [];

    async function fetchAndRender() {
        try {
            const response = await fetch(`${API_BASE}/properties/`);
            if (!response.ok) throw new Error('API Error');
            allProperties = await response.json();
            applyFilters();
        } catch (error) {
            console.error(error);
            showToast('Failed to retrieve listings', 'error');
        }
    }

    function applyFilters() {
        const query = document.getElementById('search-query')?.value.toLowerCase() || '';
        const type = document.getElementById('filter-type').value;
        const location = document.getElementById('filter-location').value.toLowerCase();
        const price = parseFloat(document.getElementById('filter-price').value) || Infinity;
        const beds = parseInt(document.getElementById('filter-beds').value) || 0;
        const status = document.getElementById('filter-status').value;

        const filtered = allProperties.filter(p => {
            const matchesQuery = p.property_title.toLowerCase().includes(query) || p.location.toLowerCase().includes(query);
            const matchesType = !type || p.property_type === type;
            const matchesLocation = !location || p.location.toLowerCase().includes(location);
            const matchesPrice = p.price <= price;
            const matchesBeds = !beds || p.bedrooms === beds;
            const matchesStatus = !status || p.status === status;
            return matchesQuery && matchesType && matchesLocation && matchesPrice && matchesBeds && matchesStatus;
        });

        const container = document.getElementById('properties-container');
        if (container) {
            if (filtered.length === 0) {
                container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-secondary); padding: 60px 0; font-size: 1.1rem;">No properties matching your criteria were found.</div>`;
            } else {
                container.innerHTML = filtered.map(p => createPropertyCardHTML(p, true)).join('');
            }
        }
    }

    // Bind Filter inputs
    ['search-query', 'filter-type', 'filter-location', 'filter-price', 'filter-beds', 'filter-status'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', applyFilters);
        document.getElementById(id)?.addEventListener('change', applyFilters);
    });

    await fetchAndRender();
}

// 3. Property Details Page Init
async function initPropertyDetails() {
    updateNavbar();
    const urlParams = new URLSearchParams(window.location.search);
    const propertyId = urlParams.get('id');
    if (!propertyId) {
        showToast('Property ID missing', 'error');
        return;
    }

    try {
        // Fetch properties to find specific one
        const response = await fetch(`${API_BASE}/properties/`);
        if (!response.ok) throw new Error('API Error');
        const properties = await response.json();
        const property = properties.find(p => p.property_id == propertyId);

        if (!property) {
            showToast('Property not found', 'error');
            return;
        }

        // Render Property Title & Price
        document.getElementById('property-title').textContent = property.property_title;
        document.getElementById('property-price').textContent = `₹${property.price.toLocaleString('en-IN')}`;
        document.getElementById('property-location').textContent = `📍 ${property.location}`;
        document.getElementById('property-type-badge').textContent = property.property_type;
        document.getElementById('property-status-badge').textContent = property.status;
        document.getElementById('property-status-badge').className = `details-badge status-${property.status.toLowerCase()}`;
        document.getElementById('spec-beds').textContent = `${property.bedrooms} Bedrooms`;
        document.getElementById('spec-baths').textContent = `${property.bathrooms} Bathrooms`;
        document.getElementById('spec-area').textContent = `${property.area_sqft} sqft`;

        // Render Image Carousel (mocking multiple views using placeholder filters or duplicates)
        const carousel = document.getElementById('carousel-slide');
        if (carousel) {
            carousel.src = property.image_url;
            carousel.onerror = () => {
                carousel.src = 'https://placehold.co/800x400?text=Property+View';
            };
        }

        // Multi-image gallery demo
        let images = [property.image_url, property.image_url, property.image_url];
        let currentImgIndex = 0;
        window.changeSlide = (direction) => {
            currentImgIndex = (currentImgIndex + direction + images.length) % images.length;
            carousel.src = images[currentImgIndex];
        };

        // Fetch Agent Info
        const agentResponse = await fetch(`${API_BASE}/agents/`);
        const agents = agentResponse.ok ? await agentResponse.json() : [];
        // Match agent by specialty or pick first one
        let agent = agents.find(a => a.specialization.includes(property.property_type)) || agents[0];

        if (agent) {
            document.getElementById('agent-name').textContent = agent.agent_name;
            document.getElementById('agent-specialization').textContent = agent.specialization;
            document.getElementById('agent-phone').textContent = agent.phone;
            document.getElementById('agent-email').textContent = agent.email;
        }

        // Set hidden form fields
        const currentUser = getCurrentUser();
        if (currentUser) {
            document.getElementById('booking-customer-name').value = currentUser.full_name;
            document.getElementById('inquiry-customer-name').value = currentUser.full_name;
        }
        document.getElementById('booking-property-title').value = property.property_title;
        document.getElementById('inquiry-property-title').value = property.property_title;
        if (agent) {
            document.getElementById('booking-agent-name').value = agent.agent_name;
        }

    } catch (error) {
        console.error(error);
        showToast('Error loading property details', 'error');
    }
}

// Open / Close Booking Modals on Details Page
window.openBookingModal = () => {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please login to book a visit', 'warning');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        return;
    }
    document.getElementById('booking-modal').classList.add('active');
};
window.closeBookingModal = () => {
    document.getElementById('booking-modal').classList.remove('active');
};
window.openInquiryModal = () => {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please login to submit an inquiry', 'warning');
        setTimeout(() => { window.location.href = 'login.html'; }, 1500);
        return;
    }
    document.getElementById('inquiry-modal').classList.add('active');
};
window.closeInquiryModal = () => {
    document.getElementById('inquiry-modal').classList.remove('active');
};

// Handle Booking Form Submit
async function submitBooking(event) {
    event.preventDefault();
    const customer_name = document.getElementById('booking-customer-name').value;
    const property_title = document.getElementById('booking-property-title').value;
    const visit_date = document.getElementById('booking-visit-date').value;
    const visit_time = document.getElementById('booking-visit-time').value;
    const agent_name = document.getElementById('booking-agent-name').value;

    try {
        const response = await fetch(`${API_BASE}/bookings/add/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer_name, property_title, visit_date, visit_time, agent_name, booking_status: 'Scheduled' })
        });
        if (!response.ok) throw new Error('API Failed');
        showToast('Visit booked successfully!', 'success');
        closeBookingModal();
    } catch (error) {
        showToast('Failed to book visit', 'error');
    }
}

// Handle Inquiry Form Submit
async function submitInquiry(event) {
    event.preventDefault();
    const customer_name = document.getElementById('inquiry-customer-name').value;
    const property_title = document.getElementById('inquiry-property-title').value;
    const message = document.getElementById('inquiry-message').value;
    const inquiry_date = new Date().toISOString().split('T')[0];

    try {
        const response = await fetch(`${API_BASE}/inquiries/add/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer_name, property_title, message, inquiry_date, response_status: 'Pending' })
        });
        if (!response.ok) throw new Error('API Failed');
        showToast('Inquiry submitted successfully!', 'success');
        closeInquiryModal();
    } catch (error) {
        showToast('Failed to submit inquiry', 'error');
    }
}

// 4. Customer Dashboard Init
async function initCustomerDashboard() {
    updateNavbar();
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('dashboard-welcome').textContent = `Welcome, ${user.full_name}`;

    try {
        // Load bookings
        const bookingsRes = await fetch(`${API_BASE}/bookings/`);
        const bookings = bookingsRes.ok ? await bookingsRes.json() : [];
        const myBookings = bookings.filter(b => b.customer_name === user.full_name);
        
        const bookingsTable = document.getElementById('bookings-tbody');
        if (bookingsTable) {
            if (myBookings.length === 0) {
                bookingsTable.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-secondary);">No visit bookings yet.</td></tr>`;
            } else {
                bookingsTable.innerHTML = myBookings.map(b => `
                    <tr>
                        <td>#${b.booking_id}</td>
                        <td>${b.property_title}</td>
                        <td>📅 ${b.visit_date}</td>
                        <td>🕒 ${b.visit_time}</td>
                        <td><span class="property-status-badge status-${b.booking_status.toLowerCase()}" style="position:static;">${b.booking_status}</span></td>
                    </tr>
                `).join('');
            }
        }

        // Load inquiries
        const inquiriesRes = await fetch(`${API_BASE}/inquiries/`);
        const inquiries = inquiriesRes.ok ? await inquiriesRes.json() : [];
        const myInquiries = inquiries.filter(i => i.customer_name === user.full_name);

        const inquiriesTable = document.getElementById('inquiries-tbody');
        if (inquiriesTable) {
            if (myInquiries.length === 0) {
                inquiriesTable.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--text-secondary);">No inquiry history.</td></tr>`;
            } else {
                inquiriesTable.innerHTML = myInquiries.map(i => `
                    <tr>
                        <td>#${i.inquiry_id}</td>
                        <td>${i.property_title}</td>
                        <td>${i.message}</td>
                        <td><span class="property-status-badge status-${i.response_status.toLowerCase() === 'pending' ? 'rented' : (i.response_status.toLowerCase() === 'responded' ? 'available' : 'sold')}" style="position:static;">${i.response_status}</span></td>
                    </tr>
                `).join('');
            }
        }

        // Load Wishlisted Properties
        const favIds = getFavorites();
        const propRes = await fetch(`${API_BASE}/properties/`);
        const properties = propRes.ok ? await propRes.json() : [];
        const myFavs = properties.filter(p => favIds.includes(p.property_id));

        const favsContainer = document.getElementById('wishlist-container');
        if (favsContainer) {
            if (myFavs.length === 0) {
                favsContainer.innerHTML = `<div style="text-align: center; color: var(--text-secondary); width:100%;">You have not saved any properties yet.</div>`;
            } else {
                favsContainer.innerHTML = myFavs.map(p => createPropertyCardHTML(p, false)).join('');
            }
        }

        // Load Purchased/Rented
        // Simple logic: properties that are rented or sold, mock assigning to current customer if matches bookings
        const myPurchases = properties.filter(p => p.status !== 'Available');
        const purchaseContainer = document.getElementById('purchased-container');
        if (purchaseContainer) {
            if (myPurchases.length === 0) {
                purchaseContainer.innerHTML = `<div style="text-align: center; color: var(--text-secondary); width:100%;">No purchased or rented properties.</div>`;
            } else {
                purchaseContainer.innerHTML = myPurchases.slice(0, 1).map(p => createPropertyCardHTML(p, false)).join('');
            }
        }

    } catch (error) {
        console.error(error);
        showToast('Error loading dashboard data', 'error');
    }
}


// ==========================================
// ADMIN DASHBOARD CORE (FULL CRUD)
// ==========================================

let activeTab = 'properties';

function switchAdminTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.sidebar-menu li a').forEach(a => a.classList.remove('active'));
    document.getElementById(`tab-${tabName}`).classList.add('active');
    
    // Hide all panels
    ['properties-panel', 'customers-panel', 'agents-panel', 'bookings-panel', 'inquiries-panel'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    // Show active panel
    const activeEl = document.getElementById(`${tabName}-panel`);
    if (activeEl) activeEl.style.display = 'flex';

    loadAdminData();
}

async function loadAdminData() {
    try {
        const response = await fetch(`${API_BASE}/${activeTab}/`);
        if (!response.ok) throw new Error('API Fail');
        const data = await response.json();
        renderAdminTable(data);
    } catch (error) {
        showToast('Error fetching database records', 'error');
    }
}

function renderAdminTable(data) {
    const tbody = document.getElementById(`${activeTab}-tbody`);
    if (!tbody) return;

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:var(--text-secondary);">No records found.</td></tr>`;
        return;
    }

    if (activeTab === 'properties') {
        tbody.innerHTML = data.map(p => `
            <tr>
                <td>#${p.property_id}</td>
                <td>${p.property_title}</td>
                <td>${p.property_type}</td>
                <td>${p.location}</td>
                <td>₹${p.price.toLocaleString('en-IN')}</td>
                <td>${p.bedrooms} BHK / ${p.bathrooms} Bath</td>
                <td><span class="property-status-badge status-${p.status.toLowerCase()}" style="position:static;">${p.status}</span></td>
                <td class="table-actions">
                    <button class="btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick='openPropertyEditModal(${JSON.stringify(p)})'>Edit</button>
                    <button class="btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteAdminRecord(${p.property_id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } else if (activeTab === 'customers') {
        tbody.innerHTML = data.map(c => `
            <tr>
                <td>#${c.customer_id}</td>
                <td>${c.full_name}</td>
                <td>${c.email}</td>
                <td>${c.phone}</td>
                <td>${c.city}</td>
                <td class="table-actions">
                    <button class="btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick='openCustomerEditModal(${JSON.stringify(c)})'>Edit</button>
                    <button class="btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteAdminRecord(${c.customer_id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } else if (activeTab === 'agents') {
        tbody.innerHTML = data.map(a => `
            <tr>
                <td>#${a.agent_id}</td>
                <td>${a.agent_name}</td>
                <td>${a.email}</td>
                <td>${a.phone}</td>
                <td>${a.experience} Yrs</td>
                <td>${a.specialization}</td>
                <td class="table-actions">
                    <button class="btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick='openAgentEditModal(${JSON.stringify(a)})'>Edit</button>
                    <button class="btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteAdminRecord(${a.agent_id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } else if (activeTab === 'bookings') {
        tbody.innerHTML = data.map(b => `
            <tr>
                <td>#${b.booking_id}</td>
                <td>${b.customer_name}</td>
                <td>${b.property_title}</td>
                <td>📅 ${b.visit_date}</td>
                <td>🕒 ${b.visit_time}</td>
                <td>${b.agent_name}</td>
                <td><span class="property-status-badge status-${b.booking_status.toLowerCase()}" style="position:static;">${b.booking_status}</span></td>
                <td class="table-actions">
                    <button class="btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick='openBookingEditModal(${JSON.stringify(b)})'>Edit</button>
                    <button class="btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteAdminRecord(${b.booking_id})">Delete</button>
                </td>
            </tr>
        `).join('');
    } else if (activeTab === 'inquiries') {
        tbody.innerHTML = data.map(i => `
            <tr>
                <td>#${i.inquiry_id}</td>
                <td>${i.customer_name}</td>
                <td>${i.property_title}</td>
                <td title="${i.message}">${i.message.substring(0, 30)}...</td>
                <td>📅 ${i.inquiry_date}</td>
                <td><span class="property-status-badge status-${i.response_status.toLowerCase() === 'pending' ? 'rented' : (i.response_status.toLowerCase() === 'responded' ? 'available' : 'sold')}" style="position:static;">${i.response_status}</span></td>
                <td class="table-actions">
                    <button class="btn-primary" style="padding:6px 12px; font-size:0.8rem;" onclick='openInquiryEditModal(${JSON.stringify(i)})'>Respond</button>
                    <button class="btn-danger" style="padding:6px 12px; font-size:0.8rem;" onclick="deleteAdminRecord(${i.inquiry_id})">Delete</button>
                </td>
            </tr>
        `).join('');
    }
}

// Delete Handler
async function deleteAdminRecord(id) {
    if (!confirm(`Are you sure you want to delete this record #${id} from ${activeTab}?`)) return;

    try {
        const response = await fetch(`${API_BASE}/${activeTab}/delete/${id}/`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('API delete failed');
        showToast('Record deleted successfully', 'success');
        loadAdminData();
    } catch (error) {
        showToast('Failed to delete record', 'error');
    }
}

// Modal management inside Admin Dashboard
function openAdminModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}
function closeAdminModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    // Clear forms inside modal
    const form = document.querySelector(`#${modalId} form`);
    if (form) form.reset();
}

// Open modals with edit content
window.openPropertyEditModal = (p) => {
    document.getElementById('prop-modal-title').textContent = 'Edit Property';
    document.getElementById('prop-id').value = p.property_id;
    document.getElementById('prop-title').value = p.property_title;
    document.getElementById('prop-type').value = p.property_type;
    document.getElementById('prop-location').value = p.location;
    document.getElementById('prop-price').value = p.price;
    document.getElementById('prop-beds').value = p.bedrooms;
    document.getElementById('prop-baths').value = p.bathrooms;
    document.getElementById('prop-area').value = p.area_sqft;
    document.getElementById('prop-status').value = p.status;
    document.getElementById('prop-image').value = p.image_url;
    openAdminModal('property-modal');
};

window.openCustomerEditModal = (c) => {
    document.getElementById('cust-modal-title').textContent = 'Edit Customer';
    document.getElementById('cust-id').value = c.customer_id;
    document.getElementById('cust-name').value = c.full_name;
    document.getElementById('cust-email').value = c.email;
    document.getElementById('cust-phone').value = c.phone;
    document.getElementById('cust-city').value = c.city;
    document.getElementById('cust-password').value = c.password;
    openAdminModal('customer-modal');
};

window.openAgentEditModal = (a) => {
    document.getElementById('agent-modal-title').textContent = 'Edit Agent';
    document.getElementById('agent-edit-id').value = a.agent_id;
    document.getElementById('agent-name-input').value = a.agent_name;
    document.getElementById('agent-phone-input').value = a.phone;
    document.getElementById('agent-email-input').value = a.email;
    document.getElementById('agent-exp').value = a.experience;
    document.getElementById('agent-spec').value = a.specialization;
    openAdminModal('agent-modal');
};

window.openBookingEditModal = (b) => {
    document.getElementById('booking-modal-title').textContent = 'Edit Booking';
    document.getElementById('booking-edit-id').value = b.booking_id;
    document.getElementById('booking-customer').value = b.customer_name;
    document.getElementById('booking-property').value = b.property_title;
    document.getElementById('booking-date').value = b.visit_date;
    document.getElementById('booking-time').value = b.visit_time;
    document.getElementById('booking-agent').value = b.agent_name;
    document.getElementById('booking-status-input').value = b.booking_status;
    openAdminModal('admin-booking-modal');
};

window.openInquiryEditModal = (i) => {
    document.getElementById('inquiry-modal-title').textContent = 'Respond to Inquiry';
    document.getElementById('inquiry-edit-id').value = i.inquiry_id;
    document.getElementById('inquiry-cust-name').value = i.customer_name;
    document.getElementById('inquiry-prop-title').value = i.property_title;
    document.getElementById('inquiry-msg').value = i.message;
    document.getElementById('inquiry-date-val').value = i.inquiry_date;
    document.getElementById('inquiry-status-input').value = i.response_status;
    openAdminModal('admin-inquiry-modal');
};

// Form submission handlers in Admin (Add/Edit)
async function handlePropertySubmit(event) {
    event.preventDefault();
    const id = document.getElementById('prop-id').value;
    const data = {
        property_title: document.getElementById('prop-title').value,
        property_type: document.getElementById('prop-type').value,
        location: document.getElementById('prop-location').value,
        price: document.getElementById('prop-price').value,
        bedrooms: document.getElementById('prop-beds').value,
        bathrooms: document.getElementById('prop-baths').value,
        area_sqft: document.getElementById('prop-area').value,
        status: document.getElementById('prop-status').value,
        image_url: document.getElementById('prop-image').value || 'apartment.jpg'
    };

    const url = id ? `${API_BASE}/properties/update/${id}/` : `${API_BASE}/properties/add/`;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('API Fail');
        showToast(id ? 'Property updated' : 'Property added', 'success');
        closeAdminModal('property-modal');
        loadAdminData();
    } catch (e) {
        showToast('Failed to save property', 'error');
    }
}

async function handleCustomerSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('cust-id').value;
    const data = {
        full_name: document.getElementById('cust-name').value,
        email: document.getElementById('cust-email').value,
        phone: document.getElementById('cust-phone').value,
        city: document.getElementById('cust-city').value,
        password: document.getElementById('cust-password').value
    };

    const url = id ? `${API_BASE}/customers/update/${id}/` : `${API_BASE}/customers/add/`;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('API Fail');
        showToast(id ? 'Customer updated' : 'Customer added', 'success');
        closeAdminModal('customer-modal');
        loadAdminData();
    } catch (e) {
        showToast('Failed to save customer', 'error');
    }
}

async function handleAgentSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('agent-edit-id').value;
    const data = {
        agent_name: document.getElementById('agent-name-input').value,
        phone: document.getElementById('agent-phone-input').value,
        email: document.getElementById('agent-email-input').value,
        experience: document.getElementById('agent-exp').value,
        specialization: document.getElementById('agent-spec').value
    };

    const url = id ? `${API_BASE}/agents/update/${id}/` : `${API_BASE}/agents/add/`;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('API Fail');
        showToast(id ? 'Agent updated' : 'Agent added', 'success');
        closeAdminModal('agent-modal');
        loadAdminData();
    } catch (e) {
        showToast('Failed to save agent', 'error');
    }
}

async function handleAdminBookingSubmit(event) {
    event.preventDefault();
    const id = document.getElementById('booking-edit-id').value;
    const data = {
        customer_name: document.getElementById('booking-customer').value,
        property_title: document.getElementById('booking-property').value,
        visit_date: document.getElementById('booking-date').value,
        visit_time: document.getElementById('booking-time').value,
        agent_name: document.getElementById('booking-agent').value,
        booking_status: document.getElementById('booking-status-input').value
    };

    const url = id ? `${API_BASE}/bookings/update/${id}/` : `${API_BASE}/bookings/add/`;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('API Fail');
        showToast(id ? 'Booking updated' : 'Booking added', 'success');
        closeAdminModal('admin-booking-modal');
        loadAdminData();
    } catch (e) {
        showToast('Failed to save booking', 'error');
    }
}

async function handleAdminInquirySubmit(event) {
    event.preventDefault();
    const id = document.getElementById('inquiry-edit-id').value;
    const data = {
        customer_name: document.getElementById('inquiry-cust-name').value,
        property_title: document.getElementById('inquiry-prop-title').value,
        message: document.getElementById('inquiry-msg').value,
        inquiry_date: document.getElementById('inquiry-date-val').value,
        response_status: document.getElementById('inquiry-status-input').value
    };

    const url = id ? `${API_BASE}/inquiries/update/${id}/` : `${API_BASE}/inquiries/add/`;
    const method = id ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('API Fail');
        showToast(id ? 'Inquiry updated' : 'Inquiry added', 'success');
        closeAdminModal('admin-inquiry-modal');
        loadAdminData();
    } catch (e) {
        showToast('Failed to save inquiry', 'error');
    }
}

async function initAdminDashboard() {
    updateNavbar();
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        showToast('Access denied. Administrators only.', 'error');
        setTimeout(() => { window.location.href = 'index.html'; }, 1500);
        return;
    }
    
    switchAdminTab('properties');
}
