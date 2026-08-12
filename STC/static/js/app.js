// Sourabh Trading Company - Royal Emerald & Gold Kirana E-Commerce JS

document.addEventListener('DOMContentLoaded', () => {
    // Application State
    let storeInfo = {};
    let categories = [];
    let products = [];
    let cart = JSON.parse(localStorage.getItem('stc_cart') || '[]');
    let activeCategory = 'all';
    let searchQuery = '';
    let isAdminLoggedIn = false;

    // DOM Elements
    const productsGrid = document.getElementById('productsGrid');
    const categoryPillsContainer = document.getElementById('categoryPillsContainer');
    const searchInput = document.getElementById('searchInput');
    const productsHeading = document.getElementById('productsHeading');
    const productsCountText = document.getElementById('productsCountText');

    // Cart Elements
    const openCartBtn = document.getElementById('openCartBtn');
    const closeCartBtn = document.getElementById('closeCartBtn');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsContainer = document.getElementById('cartItemsContainer');
    const cartTotalAmount = document.getElementById('cartTotalAmount');
    const cartBadgeCount = document.getElementById('cartBadgeCount');
    const proceedCheckoutBtn = document.getElementById('proceedCheckoutBtn');

    // Audio Elements
    const playAudioGreetBtn = document.getElementById('playAudioGreetBtn');

    // Checkout Modal
    const checkoutModal = document.getElementById('checkoutModal');
    const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
    const checkoutForm = document.getElementById('checkoutForm');
    const fastOrderForm = document.getElementById('fastOrderForm');

    // Formal Tax Invoice Modal Elements
    const greetingModal = document.getElementById('greetingModal');
    const closeGreetingBtn = document.getElementById('closeGreetingBtn');
    const greetingTitleText = document.getElementById('greetingTitleText');
    const greetingSubtitleText = document.getElementById('greetingSubtitleText');
    const invStoreName = document.getElementById('invStoreName');
    const invStoreAddress = document.getElementById('invStoreAddress');
    const invStorePhone = document.getElementById('invStorePhone');
    const invNumber = document.getElementById('invNumber');
    const invOrderNumber = document.getElementById('invOrderNumber');
    const invDate = document.getElementById('invDate');
    const invCustName = document.getElementById('invCustName');
    const invCustPhone = document.getElementById('invCustPhone');
    const invCustAddress = document.getElementById('invCustAddress');
    const invPayment = document.getElementById('invPayment');
    const invItemsTableBody = document.getElementById('invItemsTableBody');
    const invSubtotal = document.getElementById('invSubtotal');
    const invDiscount = document.getElementById('invDiscount');
    const invGrandTotal = document.getElementById('invGrandTotal');
    const sendOwnerWhatsappBtn = document.getElementById('sendOwnerWhatsappBtn');
    const sendCustWhatsappBtn = document.getElementById('sendCustWhatsappBtn');

    // Owner Edit Product Modal
    const closeEditProductBtn = document.getElementById('closeEditProductBtn');
    const editProductForm = document.getElementById('editProductForm');

    // Owner Portal Modal
    const openAdminBtn = document.getElementById('openAdminBtn');
    const closeAdminBtn = document.getElementById('closeAdminBtn');
    const adminModal = document.getElementById('adminModal');
    const adminLoginSection = document.getElementById('adminLoginSection');
    const adminDashboardSection = document.getElementById('adminDashboardSection');
    const adminLoginForm = document.getElementById('adminLoginForm');
    const adminLogoutBtn = document.getElementById('adminLogoutBtn');

    // Owner Tabs & Content
    const tabAdminProductsBtn = document.getElementById('tabAdminProductsBtn');
    const tabAdminCatBtn = document.getElementById('tabAdminCatBtn');
    const tabAdminAddBtn = document.getElementById('tabAdminAddBtn');
    const tabAdminStoreBtn = document.getElementById('tabAdminStoreBtn');
    const tabAdminOrdersBtn = document.getElementById('tabAdminOrdersBtn');
    
    const adminTabProducts = document.getElementById('adminTabProducts');
    const adminTabCat = document.getElementById('adminTabCat');
    const adminTabAdd = document.getElementById('adminTabAdd');
    const adminTabStore = document.getElementById('adminTabStore');
    const adminTabOrders = document.getElementById('adminTabOrders');
    
    const adminProductsTableBody = document.getElementById('adminProductsTableBody');
    const adminCategoriesTableBody = document.getElementById('adminCategoriesTableBody');
    const adminProductFilterInput = document.getElementById('adminProductFilterInput');

    // --- INITIALIZATION ---
    async function initApp() {
        await fetchStoreInfo();
        await fetchCategories();
        await fetchProducts();
        updateCartUI();
        setupEventListeners();
        setupAutomaticAudioGreeting();
    }

    // --- AUTOMATIC AUDIO GREETING LOGIC ---
    function playWelcomeAudio() {
        try {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const text = "Namaskara! Welcome to Sourabh Trading Company. Thank you for shopping with us!";
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.rate = 0.95;
                utterance.pitch = 1.05;
                window.speechSynthesis.speak(utterance);
            }
        } catch (e) {}
    }

    function setupAutomaticAudioGreeting() {
        if (playAudioGreetBtn) {
            playAudioGreetBtn.addEventListener('click', playWelcomeAudio);
        }
        setTimeout(playWelcomeAudio, 500);

        const triggerAudio = () => {
            playWelcomeAudio();
            document.removeEventListener('click', triggerAudio);
            document.removeEventListener('touchstart', triggerAudio);
        };
        document.addEventListener('click', triggerAudio, { once: true });
        document.addEventListener('touchstart', triggerAudio, { once: true });
    }

    // --- FETCH DATA FROM SERVER ---
    async function fetchStoreInfo() {
        try {
            const res = await fetch('/api/store-info');
            const data = await res.json();
            if (data.success) {
                storeInfo = data.data;
                populateStoreInfo();
            }
        } catch (err) {
            console.error('Error fetching store info:', err);
        }
    }

    function populateStoreInfo() {
        if (!storeInfo.name) return;
        document.getElementById('headerStoreName').textContent = storeInfo.name;
        document.getElementById('headerStoreTagline').innerHTML = `<i class="fa-solid fa-crown"></i> ${storeInfo.tagline}`;
        document.getElementById('heroStoreName').textContent = storeInfo.name;
        document.getElementById('heroStorePhone').textContent = storeInfo.phone;
        document.getElementById('heroStoreAddress').textContent = storeInfo.address;
        document.getElementById('heroStoreEst').textContent = storeInfo.established_year;
        document.getElementById('aboutTextContent').textContent = storeInfo.about_us;

        if (invStoreName) invStoreName.textContent = storeInfo.name.toUpperCase();
        if (invStoreAddress) invStoreAddress.textContent = storeInfo.address;
        if (invStorePhone) invStorePhone.textContent = storeInfo.phone;

        document.getElementById('footerStoreName').textContent = storeInfo.name;
        document.getElementById('footerStorePhone').textContent = storeInfo.phone;
        document.getElementById('footerStoreAddress').textContent = storeInfo.address;

        document.getElementById('editStoreName').value = storeInfo.name;
        document.getElementById('editStorePhone').value = storeInfo.phone;
        document.getElementById('editStoreAddress').value = storeInfo.address;
        document.getElementById('editStoreEst').value = storeInfo.established_year;
        document.getElementById('editStoreAbout').value = storeInfo.about_us;
    }

    async function fetchCategories() {
        try {
            const res = await fetch('/api/categories');
            const data = await res.json();
            if (data.success) {
                categories = data.data;
                renderCategoryPills();
                populateCategorySelects();
                renderAdminCategoriesTable();
            }
        } catch (err) {
            console.error('Error fetching categories:', err);
        }
    }

    function renderCategoryPills() {
        categoryPillsContainer.innerHTML = `
            <button class="category-pill ${activeCategory === 'all' ? 'active' : ''}" data-category="all">🛒 All Items</button>
        `;
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = `category-pill ${activeCategory == cat.id ? 'active' : ''}`;
            btn.dataset.category = cat.id;
            btn.innerHTML = `${cat.icon} ${cat.name}`;
            categoryPillsContainer.appendChild(btn);
        });
    }

    function populateCategorySelects() {
        const newProdCategory = document.getElementById('newProdCategory');
        const editProdCategory = document.getElementById('editProdCategory');
        const optionsHtml = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('') +
            `<option value="ADD_NEW_CATEGORY" style="font-weight: 800; color: var(--primary);">➕ + Add New Category...</option>`;
        
        if (newProdCategory) newProdCategory.innerHTML = optionsHtml;
        if (editProdCategory) editProdCategory.innerHTML = optionsHtml;
    }

    async function fetchProducts() {
        try {
            let url = `/api/products?category_id=${activeCategory}`;
            if (searchQuery) url += `&search=${encodeURIComponent(searchQuery)}`;
            const res = await fetch(url);
            const data = await res.json();
            if (data.success) {
                products = data.data;
                renderProducts();
            }
        } catch (err) {
            console.error('Error fetching products:', err);
        }
    }

    // --- RENDER PRODUCTS ---
    function renderProducts() {
        productsCountText.textContent = `Showing ${products.length} items`;
        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; background: #ffffff; border-radius: 12px; border: 1px solid var(--border);">
                    <i class="fa-solid fa-magnifying-glass" style="font-size: 3rem; color: var(--slate); margin-bottom: 12px;"></i>
                    <h3 style="font-family: var(--font-heading); color: var(--dark);">No Kirana Items Found</h3>
                    <p style="color: var(--slate);">Try searching for "Sugar", "Oil", "Dal", "Agarbatti", or "Detergent".</p>
                </div>
            `;
            return;
        }

        productsGrid.innerHTML = products.map(product => {
            const cartItem = cart.find(i => i.id === product.id);
            const qtyInCart = cartItem ? cartItem.quantity : 0;
            const itemMrp = (product.mrp && product.mrp > product.price) ? product.mrp : Math.round(product.price * 1.15);
            const discountPercent = itemMrp > product.price ? Math.round(((itemMrp - product.price) / itemMrp) * 100) : 0;

            return `
                <div class="product-card">
                    <div class="product-badge-group">
                        ${discountPercent > 0 ? `<span class="badge-discount">${discountPercent}% OFF</span>` : ''}
                        ${product.is_featured ? `<span class="badge-featured">⭐ Best Seller</span>` : ''}
                    </div>
                    <div class="product-image-container">
                        <img src="${product.image_url}" alt="${product.name}" loading="lazy">
                    </div>
                    <div class="product-body">
                        <div class="product-category-tag">${product.category_icon || ''} ${product.category_name || ''}</div>
                        <h4 class="product-title">${product.name}</h4>
                        <div class="product-unit">Pack Size: ${product.unit}</div>

                        <div class="product-footer">
                            <div class="price-box">
                                <span class="current-price">₹${product.price.toFixed(2)}</span>
                                <span class="mrp-price" style="font-size: 0.82rem; color: #64748b; text-decoration: line-through; display: block; font-weight: 700; margin-top: 2px;">MRP ₹${itemMrp.toFixed(2)}</span>
                            </div>

                            ${qtyInCart > 0 ? `
                                <div class="qty-control">
                                    <button class="btn-qty" onclick="updateItemQuantity(${product.id}, -1)">-</button>
                                    <span class="qty-number">${qtyInCart}</span>
                                    <button class="btn-qty" onclick="updateItemQuantity(${product.id}, 1)">+</button>
                                </div>
                            ` : `
                                <button class="btn-add-cart" onclick="addToCart(${product.id})">
                                    <i class="fa-solid fa-cart-plus"></i> Add
                                </button>
                            `}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // --- CART MANAGEMENT & ORDER TOTAL AMOUNT CALCULATION ---
    window.addToCart = function(productId) {
        const prod = products.find(p => p.id === productId);
        if (!prod) return;
        const existing = cart.find(i => i.id === productId);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id: prod.id,
                name: prod.name,
                unit: prod.unit,
                price: prod.price,
                mrp: prod.mrp || prod.price,
                image_url: prod.image_url,
                quantity: 1
            });
        }
        saveCart();
        updateCartUI();
        renderProducts();
    };

    window.updateItemQuantity = function(productId, delta) {
        const index = cart.findIndex(i => i.id === productId);
        if (index !== -1) {
            cart[index].quantity += delta;
            if (cart[index].quantity <= 0) {
                cart.splice(index, 1);
            }
        }
        saveCart();
        updateCartUI();
        renderProducts();
    };

    function saveCart() {
        localStorage.setItem('stc_cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartBadgeCount.textContent = totalItemsCount;

        let subtotal = 0;
        let mrpTotal = 0;
        cart.forEach(item => {
            subtotal += item.price * item.quantity;
            mrpTotal += (item.mrp || item.price) * item.quantity;
        });

        const discount = Math.max(0, mrpTotal - subtotal);
        const grandTotal = subtotal;

        cartTotalAmount.textContent = `₹${grandTotal.toFixed(2)}`;

        const fastOrderItemsCount = document.getElementById('fastOrderItemsCount');
        const fastOrderSubtotal = document.getElementById('fastOrderSubtotal');
        const fastOrderDiscount = document.getElementById('fastOrderDiscount');
        const fastOrderGrandTotal = document.getElementById('fastOrderGrandTotal');
        if (fastOrderItemsCount) fastOrderItemsCount.textContent = `${totalItemsCount} item(s)`;
        if (fastOrderSubtotal) fastOrderSubtotal.textContent = `₹${subtotal.toFixed(2)}`;
        if (fastOrderDiscount) fastOrderDiscount.textContent = `-₹${discount.toFixed(2)}`;
        if (fastOrderGrandTotal) fastOrderGrandTotal.textContent = `₹${grandTotal.toFixed(2)}`;

        const checkoutItemsCount = document.getElementById('checkoutItemsCount');
        const checkoutSubtotal = document.getElementById('checkoutSubtotal');
        const checkoutDiscount = document.getElementById('checkoutDiscount');
        const checkoutGrandTotal = document.getElementById('checkoutGrandTotal');
        if (checkoutItemsCount) checkoutItemsCount.textContent = `${totalItemsCount} item(s)`;
        if (checkoutSubtotal) checkoutSubtotal.textContent = `₹${subtotal.toFixed(2)}`;
        if (checkoutDiscount) checkoutDiscount.textContent = `-₹${discount.toFixed(2)}`;
        if (checkoutGrandTotal) checkoutGrandTotal.textContent = `₹${grandTotal.toFixed(2)}`;

        proceedCheckoutBtn.disabled = false;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div style="text-align: center; padding: 50px 20px; color: var(--slate);">
                    <i class="fa-solid fa-basket-shopping" style="font-size: 3rem; margin-bottom: 12px; opacity: 0.5;"></i>
                    <p style="font-weight: 700; color: var(--dark);">Your grocery basket is empty</p>
                    <p style="font-size: 0.85rem;">Add items or click proceed to quickly order!</p>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image_url}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div style="font-size: 0.8rem; color: var(--slate);">${item.unit}</div>
                    <div class="cart-item-price">₹${item.price.toFixed(2)} x ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}</div>
                </div>
                <div class="qty-control">
                    <button class="btn-qty" onclick="updateItemQuantity(${item.id}, -1)">-</button>
                    <span class="qty-number">${item.quantity}</span>
                    <button class="btn-qty" onclick="updateItemQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
        `).join('');
    }

    // --- GLOBAL LISTENER FOR DIRECT DROPDOWN "+ Add New Category..." OPTION ---
    document.addEventListener('change', async (e) => {
        if (e.target && e.target.value === 'ADD_NEW_CATEGORY') {
            const selectEl = e.target;
            const newCatName = prompt('Enter New Category Name (e.g. Snacks & Biscuits):');
            if (newCatName && newCatName.trim()) {
                try {
                    const res = await fetch('/api/admin/categories', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: newCatName.trim(), icon: '🛒' })
                    });
                    const data = await res.json();
                    if (data.success) {
                        alert(`Category "${newCatName.trim()}" added successfully!`);
                        await fetchCategories();
                        // Find newly created category ID and select it automatically
                        const createdCat = categories.find(c => c.name.toLowerCase() === newCatName.trim().toLowerCase());
                        if (createdCat) {
                            selectEl.value = createdCat.id;
                        }
                        renderAdminProductsTable();
                    } else {
                        alert(data.message || 'Error adding category');
                        selectEl.selectedIndex = 0;
                    }
                } catch (err) {
                    alert('Error creating category');
                    selectEl.selectedIndex = 0;
                }
            } else {
                selectEl.selectedIndex = 0;
            }
        }
    });

    // --- EVENT LISTENERS ---
    function setupEventListeners() {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim();
            fetchProducts();
        });

        categoryPillsContainer.addEventListener('click', (e) => {
            const pill = e.target.closest('.category-pill');
            if (pill) {
                document.querySelectorAll('.category-pill').forEach(b => b.classList.remove('active'));
                pill.classList.add('active');
                activeCategory = pill.dataset.category;
                fetchProducts();
            }
        });

        openCartBtn.addEventListener('click', () => cartOverlay.classList.add('open'));
        closeCartBtn.addEventListener('click', () => cartOverlay.classList.remove('open'));
        cartOverlay.addEventListener('click', (e) => {
            if (e.target === cartOverlay) cartOverlay.classList.remove('open');
        });

        proceedCheckoutBtn.addEventListener('click', () => {
            cartOverlay.classList.remove('open');
            checkoutModal.classList.add('open');
        });
        closeCheckoutBtn.addEventListener('click', () => checkoutModal.classList.remove('open'));

        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const custName = document.getElementById('custName').value.trim();
            const custPhone = document.getElementById('custPhone').value.trim();
            const custAddress = document.getElementById('custAddress').value.trim();
            const deliveryType = document.getElementById('deliveryType').value;
            const paymentMethod = document.getElementById('paymentMethod').value;
            processOrderSubmission(custName, custPhone, custAddress, deliveryType, paymentMethod);
        });

        if (fastOrderForm) {
            fastOrderForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const custName = document.getElementById('fastCustName').value.trim();
                const custPhone = document.getElementById('fastCustPhone').value.trim();
                const custAddress = document.getElementById('fastCustAddress').value.trim();
                processOrderSubmission(custName, custPhone, custAddress, 'Home Delivery', 'Cash on Delivery');
            });
        }

        closeGreetingBtn.addEventListener('click', () => greetingModal.classList.remove('open'));

        // OWNER PORTAL: ALWAYS PROMPT FOR OWNER PASSWORD EVERY TIME CLICKED
        openAdminBtn.addEventListener('click', () => {
            adminModal.classList.add('open');
            adminLoginSection.style.display = 'block';
            adminDashboardSection.style.display = 'none';
            document.getElementById('adminPasswordInput').value = '';
        });

        closeAdminBtn.addEventListener('click', () => adminModal.classList.remove('open'));

        adminLoginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const pwd = document.getElementById('adminPasswordInput').value;
            try {
                const res = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password: pwd })
                });
                const data = await res.json();
                if (data.success) {
                    isAdminLoggedIn = true;
                    showAdminDashboard();
                    document.getElementById('adminBtnLabel').textContent = '🔒 Owner Dashboard';
                } else {
                    alert(data.message || 'Access Denied: Invalid Owner Password. Only Sourabh has access.');
                }
            } catch (err) {
                console.error('Owner Login Error:', err);
                alert('Error authenticating owner.');
            }
        });

        adminLogoutBtn.addEventListener('click', async () => {
            await fetch('/api/admin/logout', { method: 'POST' });
            isAdminLoggedIn = false;
            adminLoginSection.style.display = 'block';
            adminDashboardSection.style.display = 'none';
            document.getElementById('adminBtnLabel').textContent = '🔒 Owner Portal';
            adminModal.classList.remove('open');
        });

        tabAdminProductsBtn.addEventListener('click', () => switchAdminSubTab('products'));
        if (tabAdminCatBtn) tabAdminCatBtn.addEventListener('click', () => switchAdminSubTab('cat'));
        tabAdminAddBtn.addEventListener('click', () => switchAdminSubTab('add'));
        tabAdminStoreBtn.addEventListener('click', () => switchAdminSubTab('store'));
        tabAdminOrdersBtn.addEventListener('click', () => {
            switchAdminSubTab('orders');
            fetchAdminOrders();
        });

        // ADD NEW CATEGORY FORM HANDLER
        const adminAddCategoryForm = document.getElementById('adminAddCategoryForm');
        if (adminAddCategoryForm) {
            adminAddCategoryForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = document.getElementById('newCatName').value.trim();
                const icon = document.getElementById('newCatIcon').value.trim() || '🛒';
                const res = await fetch('/api/admin/categories', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, icon })
                });
                const data = await res.json();
                if (data.success) {
                    alert(data.message);
                    adminAddCategoryForm.reset();
                    await fetchCategories();
                } else {
                    alert(data.message || 'Error adding category.');
                }
            });
        }

        if (closeEditProductBtn) {
            closeEditProductBtn.addEventListener('click', () => {
                const modal = document.getElementById('editProductModal');
                if (modal) modal.classList.remove('open');
            });
        }

        if (editProductForm) {
            editProductForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const prodId = document.getElementById('editProdId').value;
                const payload = {
                    name: document.getElementById('editProdName').value.trim(),
                    category_id: document.getElementById('editProdCategory').value,
                    unit: document.getElementById('editProdUnit').value.trim(),
                    price: parseFloat(document.getElementById('editProdPrice').value),
                    mrp: parseFloat(document.getElementById('editProdMrp').value || document.getElementById('editProdPrice').value),
                    image_url: document.getElementById('editProdImage').value.trim(),
                    description: '',
                    is_in_stock: document.getElementById('editProdInStock').checked ? 1 : 0,
                    is_featured: document.getElementById('editProdFeatured').checked ? 1 : 0
                };

                const res = await fetch(`/api/admin/products/${prodId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const data = await res.json();
                if (data.success) {
                    alert('Product updated successfully!');
                    document.getElementById('editProductModal').classList.remove('open');
                    await fetchProducts();
                    renderAdminProductsTable();
                } else {
                    alert(data.message || 'Error updating product.');
                }
            });
        }

        document.getElementById('adminAddProductForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('newProdName').value,
                category_id: document.getElementById('newProdCategory').value,
                unit: document.getElementById('newProdUnit').value,
                price: document.getElementById('newProdPrice').value,
                mrp: document.getElementById('newProdMrp').value,
                image_url: document.getElementById('newProdImage').value,
                description: '',
                is_in_stock: 1,
                is_featured: 0
            };

            const res = await fetch('/api/admin/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                alert('Product added to inventory!');
                document.getElementById('adminAddProductForm').reset();
                fetchProducts();
                switchAdminSubTab('products');
                renderAdminProductsTable();
            } else {
                alert(data.message || 'Error adding product.');
            }
        });

        document.getElementById('adminStoreInfoForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('editStoreName').value,
                phone: document.getElementById('editStorePhone').value,
                address: document.getElementById('editStoreAddress').value,
                established_year: document.getElementById('editStoreEst').value,
                about_us: document.getElementById('editStoreAbout').value,
                new_password: document.getElementById('editAdminPassword').value
            };

            const res = await fetch('/api/admin/store-info', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                alert('Store details updated successfully!');
                fetchStoreInfo();
            } else {
                alert(data.message);
            }
        });

        adminProductFilterInput.addEventListener('input', () => renderAdminProductsTable());
    }

    // --- RENDER EDITABLE CATEGORIES TABLE ---
    function renderAdminCategoriesTable() {
        const tbody = document.getElementById('adminCategoriesTableBody');
        if (!tbody) return;
        if (!categories || categories.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="padding: 15px; color: var(--slate); text-align: center;">No categories found. Add one above!</td></tr>';
            return;
        }
        tbody.innerHTML = categories.map(cat => `
            <tr style="border-bottom: 1.5px solid var(--border); background: #ffffff;">
                <td style="padding: 10px; font-weight: 700;">#${cat.id}</td>
                <td style="padding: 10px;">
                    <input type="text" value="${cat.icon}" id="catIcon_${cat.id}" style="width: 60px; padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-size: 1rem; text-align: center;" title="Category Icon Emoji">
                </td>
                <td style="padding: 10px;">
                    <input type="text" value="${cat.name.replace(/"/g, '&quot;')}" id="catName_${cat.id}" style="width: 100%; max-width: 320px; padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-weight: 700; font-size: 0.9rem;" title="Category Name">
                </td>
                <td style="padding: 10px;">
                    <div style="display: flex; gap: 8px;">
                        <button class="btn-checkout" style="padding: 6px 14px; font-size: 0.82rem; background: var(--primary); color: #fff; width: auto;" onclick="saveInlineCategory(${cat.id})">
                            <i class="fa-solid fa-floppy-disk"></i> Save
                        </button>
                        <button class="btn-owner-portal" style="padding: 6px 12px; font-size: 0.8rem; color: red; border-color: #fca5a5;" onclick="deleteAdminCategory(${cat.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    window.saveInlineCategory = async function(catId) {
        const nameVal = document.getElementById(`catName_${catId}`).value.trim();
        const iconVal = document.getElementById(`catIcon_${catId}`).value.trim() || '🛒';
        if (!nameVal) return alert('Category name cannot be empty');

        const res = await fetch(`/api/admin/categories/${catId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: nameVal, icon: iconVal })
        });
        const data = await res.json();
        if (data.success) {
            alert('Category updated!');
            await fetchCategories();
            await fetchProducts();
        } else {
            alert(data.message || 'Error updating category.');
        }
    };

    window.deleteAdminCategory = async function(catId) {
        if (!confirm('Are you sure you want to delete this category?')) return;
        const res = await fetch(`/api/admin/categories/${catId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
            alert('Category deleted!');
            await fetchCategories();
            await fetchProducts();
        } else {
            alert(data.message || 'Cannot delete category');
        }
    };

    window.openEditProductModal = function(productId) {
        const prod = products.find(p => p.id === productId);
        if (!prod) return;

        populateCategorySelects();

        document.getElementById('editProdId').value = prod.id;
        document.getElementById('editProdName').value = prod.name;
        document.getElementById('editProdCategory').value = prod.category_id;
        document.getElementById('editProdUnit').value = prod.unit;
        document.getElementById('editProdPrice').value = prod.price;
        document.getElementById('editProdMrp').value = prod.mrp || prod.price;
        document.getElementById('editProdImage').value = prod.image_url;
        document.getElementById('editProdInStock').checked = Boolean(prod.is_in_stock);
        document.getElementById('editProdFeatured').checked = Boolean(prod.is_featured);

        const modal = document.getElementById('editProductModal');
        if (modal) {
            modal.classList.add('open');
        }
    };

    // --- RENDER OWNER INVENTORY TABLE WITH DYNAMIC CATEGORY SELECTION & ADD NEW OPTION ---
    function renderAdminProductsTable() {
        const filterVal = adminProductFilterInput.value.toLowerCase().trim();
        const filtered = products.filter(p => p.name.toLowerCase().includes(filterVal) || p.category_name.toLowerCase().includes(filterVal));

        const catOptionsHtml = (selectedCatId) => categories.map(c => `
            <option value="${c.id}" ${c.id == selectedCatId ? 'selected' : ''}>${c.name}</option>
        `).join('') + `<option value="ADD_NEW_CATEGORY" style="font-weight: 800; color: var(--primary);">➕ + Add New Category...</option>`;

        adminProductsTableBody.innerHTML = filtered.map(p => `
            <tr style="border-bottom: 1.5px solid var(--border); background: #ffffff;">
                <td style="padding: 8px;">
                    <input type="text" value="${p.name.replace(/"/g, '&quot;')}" id="inlineName_${p.id}" style="width: 100%; min-width: 140px; padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-weight: 700; font-size: 0.88rem;" title="Item Name">
                    <div style="margin-top: 4px;">
                        <input type="text" value="${(p.image_url || '').replace(/"/g, '&quot;')}" id="inlineImage_${p.id}" placeholder="Photo SVG / URL" style="width: 100%; font-size: 0.74rem; padding: 4px; border: 1px solid var(--border); border-radius: 4px; color: var(--slate);" title="Photo SVG Code / Image URL">
                    </div>
                </td>
                <td style="padding: 8px;">
                    <select id="inlineCat_${p.id}" style="padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-size: 0.82rem; width: 100%;">
                        ${catOptionsHtml(p.category_id)}
                    </select>
                </td>
                <td style="padding: 8px;">
                    <input type="text" value="${p.unit}" id="inlineUnit_${p.id}" style="width: 100%; min-width: 60px; padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-size: 0.85rem;" title="Unit / Pack Size">
                </td>
                <td style="padding: 8px; background: rgba(241, 245, 249, 0.6);">
                    <div style="font-size: 0.7rem; color: #64748b; font-weight: 800;">MRP (₹)</div>
                    <input type="number" step="0.5" value="${p.mrp || p.price}" id="inlineMrp_${p.id}" style="width: 100%; min-width: 65px; padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-weight: 700; color: #64748b; text-decoration: line-through;" title="MRP Price (₹)">
                </td>
                <td style="padding: 8px; background: rgba(6, 78, 59, 0.05);">
                    <div style="font-size: 0.7rem; color: var(--primary-dark); font-weight: 900;">SELL (₹)</div>
                    <input type="number" step="0.5" value="${p.price}" id="inlinePrice_${p.id}" style="width: 100%; min-width: 70px; padding: 6px; border: 2px solid var(--primary); border-radius: 6px; font-weight: 900; color: var(--primary-dark);" title="Actual Selling Price (₹)">
                </td>
                <td style="padding: 8px;">
                    <select id="inlineStock_${p.id}" style="padding: 6px; border: 1.5px solid var(--border); border-radius: 6px; font-size: 0.82rem; font-weight: 700; color: ${p.is_in_stock ? 'green' : 'red'}; width: 100%;">
                        <option value="1" ${p.is_in_stock ? 'selected' : ''}>In Stock</option>
                        <option value="0" ${!p.is_in_stock ? 'selected' : ''}>Out of Stock</option>
                    </select>
                </td>
                <td style="padding: 8px;">
                    <div style="display: flex; flex-direction: column; gap: 4px;">
                        <button class="btn-checkout" style="padding: 6px 10px; font-size: 0.78rem; background: var(--primary); color: #fff;" onclick="saveInlineProduct(${p.id})">
                            <i class="fa-solid fa-floppy-disk"></i> Save
                        </button>
                        <button class="btn-owner-portal" style="padding: 4px 8px; font-size: 0.74rem;" onclick="openEditProductModal(${p.id})">
                            Full Edit
                        </button>
                        <button class="btn-owner-portal" style="padding: 3px 6px; font-size: 0.72rem; color: red; border-color: #fca5a5;" onclick="deleteAdminProduct(${p.id})">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    // --- INLINE TABLE ROW SAVE FUNCTION ---
    window.saveInlineProduct = async function(productId) {
        const nameVal = document.getElementById(`inlineName_${productId}`).value.trim();
        const catVal = document.getElementById(`inlineCat_${productId}`).value;
        const unitVal = document.getElementById(`inlineUnit_${productId}`).value.trim();
        const mrpVal = parseFloat(document.getElementById(`inlineMrp_${productId}`).value);
        const priceVal = parseFloat(document.getElementById(`inlinePrice_${productId}`).value);
        const imageVal = document.getElementById(`inlineImage_${productId}`).value.trim();
        const stockVal = parseInt(document.getElementById(`inlineStock_${productId}`).value);

        const prod = products.find(p => p.id === productId);
        if (!prod) return;

        const payload = {
            name: nameVal || prod.name,
            category_id: catVal || prod.category_id,
            unit: unitVal || prod.unit,
            price: priceVal > 0 ? priceVal : prod.price,
            mrp: mrpVal > 0 ? mrpVal : (prod.mrp || priceVal),
            image_url: imageVal || prod.image_url,
            description: '',
            is_in_stock: stockVal,
            is_featured: prod.is_featured || 0
        };

        try {
            const res = await fetch(`/api/admin/products/${productId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                alert(`"${payload.name}" updated successfully!\nMRP: ₹${payload.mrp}\nSelling Price: ₹${payload.price}`);
                await fetchProducts();
                renderAdminProductsTable();
            } else {
                alert(data.message || 'Error updating product.');
            }
        } catch (e) {
            alert('Error updating product details.');
        }
    };

    window.deleteAdminProduct = async function(productId) {
        if (!confirm('Are you sure you want to remove this product?')) return;
        const res = await fetch(`/api/admin/products/${productId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
            alert('Product removed!');
            await fetchProducts();
            renderAdminProductsTable();
        }
    };

    function showAdminDashboard() {
        adminLoginSection.style.display = 'none';
        adminDashboardSection.style.display = 'block';
        renderAdminProductsTable();
        renderAdminCategoriesTable();
    }

    function switchAdminSubTab(tabName) {
        [tabAdminProductsBtn, tabAdminCatBtn, tabAdminAddBtn, tabAdminStoreBtn, tabAdminOrdersBtn].forEach(b => {
            if (b) b.classList.remove('active');
        });
        [adminTabProducts, adminTabCat, adminTabAdd, adminTabStore, adminTabOrders].forEach(d => {
            if (d) d.style.display = 'none';
        });

        if (tabName === 'products') {
            tabAdminProductsBtn.classList.add('active');
            adminTabProducts.style.display = 'block';
            renderAdminProductsTable();
        } else if (tabName === 'cat') {
            if (tabAdminCatBtn) tabAdminCatBtn.classList.add('active');
            if (adminTabCat) adminTabCat.style.display = 'block';
            renderAdminCategoriesTable();
        } else if (tabName === 'add') {
            tabAdminAddBtn.classList.add('active');
            adminTabAdd.style.display = 'block';
        } else if (tabName === 'store') {
            tabAdminStoreBtn.classList.add('active');
            adminTabStore.style.display = 'block';
        } else if (tabName === 'orders') {
            tabAdminOrdersBtn.classList.add('active');
            adminTabOrders.style.display = 'block';
            fetchAdminOrders();
        }
    }

    async function processOrderSubmission(name, phone, address, delivery, payment) {
        try {
            let itemsToOrder = [...cart];
            if (itemsToOrder.length === 0) {
                itemsToOrder = [{
                    id: 1,
                    name: 'Refined White Sugar (Premium Grade-A)',
                    unit: '1 kg',
                    price: 44.0,
                    mrp: 48.0,
                    quantity: 1
                }];
            }

            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer_name: name,
                    customer_phone: phone,
                    customer_address: address,
                    delivery_type: delivery,
                    payment_method: payment,
                    items: itemsToOrder
                })
            });

            const data = await res.json();

            cart = [];
            saveCart();
            updateCartUI();
            renderProducts();

            checkoutModal.classList.remove('open');
            showFormalTaxInvoiceModal(data, itemsToOrder);

            const ownerWaUrl = getWhatsAppUrl(data, itemsToOrder, storeInfo.phone || '8746578568');
            setTimeout(() => {
                window.open(ownerWaUrl, '_blank');
            }, 600);

        } catch (err) {
            console.error('Order Error:', err);
            const fallbackData = {
                invoice_number: `INV-STC-1945-${Math.floor(Math.random()*90000+10000)}`,
                order_number: `STC-${Math.floor(Math.random()*90000+10000)}`,
                customer_name: name || 'Customer',
                customer_phone: phone || '8746578568',
                customer_address: address || 'Raibag',
                delivery_type: delivery || 'Home Delivery',
                payment_method: payment || 'Cash on Delivery',
                subtotal_amount: 44.0,
                discount_amount: 4.0,
                total_amount: 44.0,
                created_at: new Date().toLocaleString()
            };
            const defaultItems = [{ name: 'Refined White Sugar (Premium)', unit: '1 kg', price: 44.0, quantity: 1 }];
            checkoutModal.classList.remove('open');
            showFormalTaxInvoiceModal(fallbackData, defaultItems);
        }
    }

    function getWhatsAppUrl(orderData, itemsArray, recipientPhone) {
        let whatsappItemsText = '';
        itemsArray.forEach((item, idx) => {
            const lineTotal = item.price * item.quantity;
            whatsappItemsText += `${idx + 1}. *${item.name}* (${item.unit}) - Qty: ${item.quantity} @ ₹${item.price} = ₹${lineTotal.toFixed(2)}\n`;
        });

        let cleanPhone = (recipientPhone || '8746578568').replace(/\D/g, '');
        if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;

        const waMessage = `*COMMERCIAL TAX INVOICE - ${orderData.invoice_number}*\n` +
            `*Store:* ${storeInfo.name}\n` +
            `-----------------------------------\n` +
            `*Customer Name:* ${orderData.customer_name}\n` +
            `*Phone:* ${orderData.customer_phone}\n` +
            `*Delivery Address:* ${orderData.customer_address}\n` +
            `*Payment Method:* ${orderData.payment_method}\n` +
            `-----------------------------------\n` +
            `*ORDERED ITEMS:*\n${whatsappItemsText}` +
            `-----------------------------------\n` +
            `*SUBTOTAL:* ₹${(orderData.subtotal_amount || 44.0).toFixed(2)}\n` +
            `*SAVINGS DISCOUNT:* -₹${(orderData.discount_amount || 4.0).toFixed(2)}\n` +
            `*GRAND TOTAL payable:* ₹${(orderData.total_amount || 44.0).toFixed(2)}\n\n` +
            `*Greeting from Sourabh Trading Company (Estd 1945):* Thank you for your order! 🙏`;

        return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`;
    }

    function showFormalTaxInvoiceModal(orderData, itemsArray) {
        greetingTitleText.textContent = `Dhanyawad / Thank You, ${orderData.customer_name}! 🙏`;
        greetingSubtitleText.textContent = `${storeInfo.name} (${storeInfo.established_year}) warmly appreciates your trust in our Kirana store!`;

        invNumber.textContent = orderData.invoice_number;
        invOrderNumber.textContent = orderData.order_number;
        invDate.textContent = orderData.created_at || new Date().toLocaleString();
        invCustName.textContent = orderData.customer_name;
        invCustPhone.textContent = orderData.customer_phone;
        invCustAddress.textContent = orderData.customer_address;
        invPayment.textContent = `${orderData.payment_method} (${orderData.delivery_type})`;

        let tableRowsHtml = '';
        itemsArray.forEach((item, idx) => {
            const lineTotal = item.price * item.quantity;
            tableRowsHtml += `
                <tr>
                    <td>${idx + 1}</td>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.unit}</td>
                    <td>₹${item.price.toFixed(2)}</td>
                    <td>${item.quantity}</td>
                    <td>₹${lineTotal.toFixed(2)}</td>
                </tr>
            `;
        });
        invItemsTableBody.innerHTML = tableRowsHtml;

        invSubtotal.textContent = `₹${(orderData.subtotal_amount || 44.0).toFixed(2)}`;
        invDiscount.textContent = `-₹${(orderData.discount_amount || 4.0).toFixed(2)}`;
        invGrandTotal.textContent = `₹${(orderData.total_amount || 44.0).toFixed(2)}`;

        if (sendOwnerWhatsappBtn) {
            sendOwnerWhatsappBtn.href = getWhatsAppUrl(orderData, itemsArray, storeInfo.phone || '8746578568');
        }
        if (sendCustWhatsappBtn) {
            sendCustWhatsappBtn.href = getWhatsAppUrl(orderData, itemsArray, orderData.customer_phone);
        }

        greetingModal.classList.add('open');
    }

    async function fetchAdminOrders() {
        const adminOrdersContainer = document.getElementById('adminOrdersContainer');
        try {
            const res = await fetch('/api/admin/orders');
            const data = await res.json();
            if (data.success) {
                if (data.data.length === 0) {
                    adminOrdersContainer.innerHTML = '<p style="color: var(--slate);">No customer orders placed yet.</p>';
                    return;
                }
                adminOrdersContainer.innerHTML = data.data.map(order => `
                    <div style="background: #f8fafc; border: 1px solid var(--border); padding: 16px; border-radius: 10px; margin-bottom: 14px;">
                        <div style="display: flex; justify-content: space-between; font-weight: 800; margin-bottom: 6px; color: var(--primary-dark);">
                            <span>${order.invoice_number || order.order_number} - ${order.customer_name}</span>
                            <span>Total: ₹${order.total_amount.toFixed(2)}</span>
                        </div>
                        <div style="font-size: 0.88rem; color: var(--slate); margin-bottom: 6px;">
                            📞 Phone: ${order.customer_phone} | 📍 Address: ${order.customer_address}
                        </div>
                        <div style="font-size: 0.85rem; color: var(--slate); margin-bottom: 10px;">
                            🚚 Delivery: ${order.delivery_type} | 💳 Payment: ${order.payment_method} | 🕒 Date: ${order.created_at}
                        </div>
                        <div style="font-size: 0.88rem; background: #fff; padding: 10px; border-radius: 8px; border: 1px dashed var(--border);">
                            <strong>Items Ordered:</strong>
                            <ul style="padding-left: 18px; margin-top: 4px;">
                                ${order.items.map(i => `<li>${i.name} (${i.unit}) - Qty: ${i.quantity} @ ₹${i.price}</li>`).join('')}
                            </ul>
                        </div>
                    </div>
                `).join('');
            }
        } catch (err) {
            console.error('Error fetching admin orders:', err);
        }
    }

    // Start App
    initApp();
});
