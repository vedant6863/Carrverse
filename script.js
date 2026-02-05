document.addEventListener('DOMContentLoaded', () => {
    // --- Reusable helpers ---
    const qs = (sel, root = document) => root.querySelector(sel);
    const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    // --- Hero / Buy-Sell Toggle (index & home pages) ---
    // Support both legacy `.hero-toggle` and the current `.toggle-container` markup
    const heroToggleBtns = Array.from(new Set([].concat(qsa('.hero-toggle .toggle-btn'), qsa('.toggle-container .toggle-btn'))));
    heroToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // remove active from all toggle buttons
            heroToggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            // navigate to relevant page for now (sell / buy)
            if(btn.id === 'btn-sell') window.location.href = 'sell.html';
            else if(btn.id === 'btn-buy') window.location.href = 'inventory.html';
        });
    });

    // --- Mobile Menu (support both menuBtn and menuToggle) ---
    const menuBtn = qs('#menuBtn') || qs('#menuToggle');
    const primaryNav = qs('#primaryNav');
    if(menuBtn && primaryNav){
        menuBtn.addEventListener('click', () => {
            primaryNav.classList.toggle('show-mobile');
            const isShown = primaryNav.classList.contains('show-mobile');
            // swap icon if it was the older button
            if(menuBtn.tagName === 'BUTTON') menuBtn.textContent = isShown ? '✕' : '☰';
        });
    }

    // --- Navbar scroll effect ---
    const siteHeader = qs('#siteHeader');
    const updateHeader = () => siteHeader?.classList.toggle('scrolled', window.scrollY > 20);
    updateHeader(); window.addEventListener('scroll', updateHeader);

    // --- Service marketplace data & rendering ---
    const SERVICES = {
        inspection: [
            {title: 'Used Car Inspection', desc: 'Full 200-point mechanical & visual check.', price: 'Starts @ ₹499', icon: '🔍'},
            {title: 'Engine Health Check', desc: 'Compression & diagnostic tests.', price: 'Starts @ ₹999', icon: '⚙️'},
            {title: 'Accident History Check', desc: 'Verified history and records.', price: 'Starts @ ₹699', icon: '📜'},
            {title: 'Pre-Purchase Inspection', desc: 'On-site evaluation before you buy.', price: 'Starts @ ₹899', icon: '🔎'}
        ],
        documentation: [
            {title: 'Insurance Renewal', desc: 'Renew your policy quickly with us.', price: 'From ₹999', icon: '📄'},
            {title: 'RC Transfer Help', desc: 'We assist with RC transfer paperwork.', price: 'From ₹1,499', icon: '🔁'},
            {title: 'Ownership Change Support', desc: 'Smooth transfer of ownership.', price: 'From ₹1,199', icon: '✍️'},
            {title: 'Service History Records', desc: 'Complete service history retrieval.', price: 'From ₹499', icon: '🗂️'}
        ],
        mechanical: [
            {title: 'Periodic Maintenance', desc: 'Regular servicing that keeps engines happy.', price: 'From ₹1,999', icon: '🔧'},
            {title: 'Engine Repair', desc: 'Full engine diagnostics & repair.', price: 'Estimate', icon: '🛠️'},
            {title: 'Brake & Suspension', desc: 'Safety-first brake & suspension work.', price: 'From ₹1,299', icon: '⛓️'},
            {title: 'Battery Replacement', desc: 'Quick replacement & testing.', price: 'From ₹2,499', icon: '🔋'},
            {title: 'AC Service & Repair', desc: 'Cooling system servicing & gas top-up.', price: 'From ₹999', icon: '❄️'},
            {title: 'Oil Change', desc: 'Premium oil & filter replacement.', price: 'From ₹799', icon: '🛢️'}
        ],
        wash: [
            {title: 'Basic Car Wash', desc: 'Quick wash & dry.', price: 'From ₹199', icon: '🚿'},
            {title: 'Foam Wash', desc: 'Foam + rinse for deep cleaning.', price: 'From ₹399', icon: '🧼'},
            {title: 'Interior Cleaning', desc: 'Vacuum and interior detailing.', price: 'From ₹699', icon: '🧽'},
            {title: 'Ceramic Coating', desc: 'Long-lasting protection & gloss.', price: 'From ₹6,999', icon: '💎'},
            {title: 'Premium Detailing', desc: 'Full detail - inside & out.', price: 'From ₹3,499', icon: '✨'}
        ],
        value: [
            {title: 'Roadside Assistance', desc: '24/7 on-call help for breakdowns.', price: 'From ₹299/month', icon: '🛟'},
            {title: 'Emergency Towing', desc: 'Fast towing to nearest service center.', price: 'From ₹999', icon: '🚚'},
            {title: 'Doorstep Service', desc: 'We service your car at your location.', price: 'From ₹399', icon: '🏠'}
        ],
        selling: [
            {title: 'Instant Price Estimation', desc: 'Get a quick price estimate for your car.', price: 'Free', icon: '💸'},
            {title: 'Upload Car for Sale', desc: 'List your car and reach verified buyers.', price: 'Free', icon: '⬆️'},
            {title: 'Verified Buyer Support', desc: 'Assistance during the sale and transfer.', price: 'From ₹499', icon: '🤝'}
        ]
    };

    const cardsContainer = qs('.services-cards');
    const pillButtons = qsa('.service-pill');

    const CATEGORY_LABELS = { inspection: 'Inspection & Support', documentation: 'Documentation', mechanical: 'Mechanical', wash: 'Wash & Detailing', value: 'Value-Add', selling: 'Selling Support' };

/* Cart state & helpers */
let cart = [];
let bookingFromCart = false;

function isInCart(service,cat){ return cart.some(i => i.title === service && i.cat === cat); }
function addToCart(service,cat){ if(!isInCart(service,cat)) cart.push({title:service,cat:cat}); }
function removeFromCart(service,cat){ cart = cart.filter(i => !(i.title === service && i.cat === cat)); }

function renderCart(){
    const container = qs('#serviceCartList');
    if(!container) return;
    if(cart.length === 0){
        container.innerHTML = '<div class="cart-empty">No services selected. Use <strong>Add to Cart</strong> to build your service list.</div>';
        qs('#bookSelectedBtn') && (qs('#bookSelectedBtn').disabled = true);
        qs('#clearCartBtn') && (qs('#clearCartBtn').disabled = true);
        qs('#cartCount') && (qs('#cartCount').textContent = '0');
    } else {
        let html = '<ul class="cart-list">';
        cart.forEach((item, idx) => {
            html += `<li class="cart-item" data-idx="${idx}"><div class="cart-item-title">${item.title}<span class="cart-item-cat" style="display:block;">${CATEGORY_LABELS[item.cat] || item.cat}</span></div><button class="btn btn-sm btn-secondary cart-remove" data-idx="${idx}">Remove</button></li>`;
        });
        html += '</ul>';
        container.innerHTML = html;
        qs('#bookSelectedBtn') && (qs('#bookSelectedBtn').disabled = false);
        qs('#clearCartBtn') && (qs('#clearCartBtn').disabled = false);
        qs('#cartCount') && (qs('#cartCount').textContent = cart.length.toString());
        // wire up remove buttons
        qsa('.cart-remove').forEach(b => b.addEventListener('click', function(){
            const idx = Number(this.getAttribute('data-idx'));
            if(!isNaN(idx)){ cart.splice(idx,1); renderCart(); updateAddButtonsState(); }
        }));
    }
    qs('#bookSelectedBtn') && (qs('#bookSelectedBtn').textContent = cart.length ? `Book Selected (${cart.length})` : 'Book Selected');
}

function updateAddButtonsState(){
    qsa('.add-to-cart-icon').forEach(btn => {
        const service = btn.getAttribute('data-service'), cat = btn.getAttribute('data-cat');
        if(isInCart(service,cat)){
            btn.classList.add('active');
            btn.innerHTML = '✓';
            btn.setAttribute('aria-pressed','true');
            btn.title = 'Added';
        } else {
            btn.classList.remove('active');
            btn.innerHTML = '🛒';
            btn.setAttribute('aria-pressed','false');
            btn.title = 'Add to cart';
        }
    });
}

function renderCards(category){
    if(!cardsContainer) return;
    cardsContainer.innerHTML = '';
    const list = SERVICES[category] || [];
    const row = document.createElement('div');
    row.className = 'row g-3';

    list.forEach(s => {
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
            <div class="service-card">
                <div class="service-icon">${s.icon}</div>
                <button class="add-to-cart-icon" aria-label="Add to cart" title="Add to cart" data-service="${s.title}" data-cat="${category}">🛒</button>
                <h5 class="service-title">${s.title}</h5>
                <p class="service-desc">${s.desc}</p>
                <div class="service-foot">
                    <div class="service-price">${s.price}</div>
                    <div class="service-ctas">
                        <button class="btn-secondary btn-sm book-now" data-service="${s.title}" data-cat="${category}">Book Now</button>
                    </div>
                </div>
            </div>
        `;
        row.appendChild(col);
    });

    cardsContainer.appendChild(row);

    // wire up add-to-cart icon within the new row
    qsa('.add-to-cart-icon', row).forEach(btn => {
        btn.addEventListener('click', function(){
            const service = this.getAttribute('data-service');
            const cat = this.getAttribute('data-cat');
            if(isInCart(service,cat)){
                removeFromCart(service,cat);
            } else {
                addToCart(service,cat);
            }
            renderCart();
            updateAddButtonsState();
        });
    });

    // wire up book buttons (single service) within the new row
    qsa('.book-now', row).forEach(btn => {
        btn.addEventListener('click', function(){
            const service = this.getAttribute('data-service');
            const cat = this.getAttribute('data-cat');
            openBookingModal(service, cat, false);
        });
    });

    updateAddButtonsState();
}

// Initial render + cart wiring
renderCards('inspection');
renderCart();
const bookSelectedBtn = qs('#bookSelectedBtn');
const clearCartBtn = qs('#clearCartBtn');
if(bookSelectedBtn){
  bookSelectedBtn.addEventListener('click', () => { if(cart.length === 0) return; openBookingModal(null, null, true); });
}
if(clearCartBtn){
  clearCartBtn.addEventListener('click', () => { if(!confirm('Clear selected services?')) return; cart = []; renderCart(); updateAddButtonsState(); });
}

    pillButtons.forEach(btn => {
        btn.addEventListener('click', function(){
            pillButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const cat = this.getAttribute('data-cat');
            // sync sidebar
            qsa('.sidebar-link').forEach(s => s.classList.toggle('active', s.getAttribute('data-cat') === cat));
            renderCards(cat);
            document.querySelector('#services .section-title')?.scrollIntoView({behavior:'smooth', block:'start'});
        });
    });

    // Sidebar links (synchronize with pills)
    qsa('.sidebar-link').forEach(link => {
        link.addEventListener('click', function(){
            qsa('.sidebar-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            const cat = this.getAttribute('data-cat');
            pillButtons.forEach(b => b.classList.toggle('active', b.getAttribute('data-cat') === cat));
            renderCards(cat);
            document.querySelector('#services .section-title')?.scrollIntoView({behavior:'smooth', block:'start'});
        });
    });

    // Booking modal logic
    const bookingModalEl = qs('#bookingModal');
    const bookingModal = bookingModalEl ? new bootstrap.Modal(bookingModalEl) : null;
    const serviceNameInput = qs('#serviceName');
    const serviceCategoryInput = qs('#serviceCategory');
    const bookingForm = qs('#bookingForm');

    function openBookingModal(serviceName, category, fromCart = false){
        bookingFromCart = !!fromCart;
        if(bookingFromCart){
            if(serviceNameInput) serviceNameInput.value = `Multiple services (${cart.length})`;
            if(serviceCategoryInput) serviceCategoryInput.value = 'Multiple';
            const listEl = qs('#serviceList');
            if(listEl){
                listEl.innerHTML = cart.map(i => `<li>${i.title} <small class="muted">(${CATEGORY_LABELS[i.cat] || i.cat})</small></li>`).join('');
                qs('#serviceListContainer') && (qs('#serviceListContainer').style.display = 'block');
            }
        } else {
            if(serviceNameInput) serviceNameInput.value = serviceName;
            if(serviceCategoryInput) serviceCategoryInput.value = CATEGORY_LABELS[category] || category || '';
            qs('#serviceListContainer') && (qs('#serviceListContainer').style.display = 'none');
        }
        qs('#bookingModal .modal-title') && (qs('#bookingModal .modal-title').textContent = bookingFromCart ? `Booking — ${cart.length} service${cart.length>1 ? 's' : ''}` : 'Booking');
        bookingModal?.show();
    }

    if(bookingForm){
        bookingForm.addEventListener('submit', function(e){
            e.preventDefault();
            const svc = (serviceNameInput && serviceNameInput.value) || 'Service';
            const catLabel = (serviceCategoryInput && serviceCategoryInput.value) || '';
            const nameField = qs('#bookName');
            if(nameField && !nameField.value.trim()){ alert('Please enter your name'); return; }
            if(bookingFromCart && cart.length>0){
                const names = cart.map(i => i.title).join(', ');
                alert(`Booking confirmed for ${names}${catLabel ? ' (' + catLabel + ')' : ''}! We will contact you shortly.`);
                cart = [];
                renderCart();
                updateAddButtonsState();
            } else {
                alert(`Booking confirmed for ${svc}${catLabel ? ' (' + catLabel + ')' : ''}!`);
            }
            bookingForm.reset();
            bookingModal?.hide();
        });
    }

    // Smooth scrolling for nav links
    qsa('nav.primary a[href^="#"]').forEach(a => a.addEventListener('click', function(e){
        e.preventDefault();
        const target = qs(this.getAttribute('href'));
        if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
        primaryNav?.classList.remove('show-mobile');
    }));

    // Accessibility: close mobile nav when clicking outside
    document.addEventListener('click', (e) => {
        if(!primaryNav?.contains(e.target) && !menuBtn?.contains(e.target)) primaryNav?.classList.remove('show-mobile');
    });
});