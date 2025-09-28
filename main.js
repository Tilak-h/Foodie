
    const API_BASE_URL = '';
    
    var swiper = new Swiper(".mySwiper", {
      loop:true,
      navigation: {
        nextEl: "#next",
        prevEl: "#prev",
      },
    });

    // Simple shopping cart implementation using API
    document.addEventListener('DOMContentLoaded', async function(){
      // Fetch products from API
      let products = [];
      try {
        const response = await fetch(`${API_BASE_URL}/api/products`);
        const data = await response.json();
        if (response.ok && data.products) {
          products = data.products;
        } else {
          console.error('Failed to load products:', data.error);
          // Fallback to local data if API fails
          products = [
            { id: 'burger', name: 'Double Chicken Burger', price: 200, image: './img/burger.png', rating: 4, desc: 'Juicy double chicken patty with fresh lettuce and sauce.' },
            { id: 'pizza', name: 'Pizza', price: 150, image: './img/pizza.png', rating: 5, desc: 'Cheesy delight with classic toppings baked to perfection.' },
            { id: 'sandwich', name: 'Sandwich', price: 120, image: './img/sandwich.png', rating: 4, desc: 'Fresh veggies and cheese layered in toasted bread.' },
            { id: 'fried-chicken', name: 'Fried Chicken', price: 180, image: './img/fried-chicken.png', rating: 5, desc: 'Crispy golden fried chicken, tender inside.' },
            { id: 'spaghetti', name: 'Spaghetti', price: 130, image: './img/spaghetti.png', rating: 4, desc: 'Classic spaghetti tossed in rich tomato sauce.' },
            { id: 'lasagna', name: 'Lasagna', price: 160, image: './img/lasagna.png', rating: 5, desc: 'Layers of pasta, cheese and sauce baked together.' },
            { id: 'spring-roll', name: 'Spring Roll', price: 90, image: './img/spring-roll.png', rating: 3, desc: 'Crispy rolls filled with veggies.' },
            { id: 'chicken-roll', name: 'Chicken Roll', price: 110, image: './img/chicken-roll.png', rating: 4, desc: 'Grilled chicken wrapped with spicy sauces.' },
          ];
        }
      } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to local data if API fails
        products = [
          { id: 'burger', name: 'Double Chicken Burger', price: 200, image: './img/burger.png', rating: 4, desc: 'Juicy double chicken patty with fresh lettuce and sauce.' },
          { id: 'pizza', name: 'Pizza', price: 150, image: './img/pizza.png', rating: 5, desc: 'Cheesy delight with classic toppings baked to perfection.' },
          { id: 'sandwich', name: 'Sandwich', price: 120, image: './img/sandwich.png', rating: 4, desc: 'Fresh veggies and cheese layered in toasted bread.' },
          { id: 'fried-chicken', name: 'Fried Chicken', price: 180, image: './img/fried-chicken.png', rating: 5, desc: 'Crispy golden fried chicken, tender inside.' },
          { id: 'spaghetti', name: 'Spaghetti', price: 130, image: './img/spaghetti.png', rating: 4, desc: 'Classic spaghetti tossed in rich tomato sauce.' },
          { id: 'lasagna', name: 'Lasagna', price: 160, image: './img/lasagna.png', rating: 5, desc: 'Layers of pasta, cheese and sauce baked together.' },
          { id: 'spring-roll', name: 'Spring Roll', price: 90, image: './img/spring-roll.png', rating: 3, desc: 'Crispy rolls filled with veggies.' },
          { id: 'chicken-roll', name: 'Chicken Roll', price: 110, image: './img/chicken-roll.png', rating: 4, desc: 'Grilled chicken wrapped with spicy sauces.' },
        ];
      }
      
      // Initialize the rest of the application now that products are loaded
      initializeApp(products);
    });
    
    function initializeApp(products) {
      const cardList = document.querySelector('.card-list');
      const cartList = document.querySelector('.cart-list');
      const cartTotalEl = document.querySelector('.cart-total');
      const cartValueEl = document.querySelector('.cart-value');
      const cartTab = document.querySelector('.cart-tab');
      const hamburger = document.querySelector('.hamburger');
      const cartIcon = document.querySelector('.cart-icon');
      const closeBtn = document.querySelector('.close-btn');
      const detailPanel = document.querySelector('.item-detail');
      const clearBtn = document.querySelector('.clear-cart-btn');
      const checkoutBtn = document.querySelector('.checkout-btn');
      const searchInput = document.querySelector('.search-input');
      const searchDropdown = document.querySelector('.search-dropdown');

      // Format amounts in Indian Rupees (INR)
      const formatINR = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
      });
      const currency = (n) => formatINR.format(n);

      const cart = {};

      function renderProducts(){
        if (!cardList) return;
        const html = products.map(p => `
          <div class="order-card" data-id="${p.id}">
            <span class="eye-badge" title="View details"><i class="fa-solid fa-eye"></i></span>
            <div class="card-image">
              <img src="${p.image}" alt="${p.name}">
            </div>
            <h4>${p.name}</h4>
            <h4 class="price">${currency(p.price)}</h4>
            <a href="#" class="btn add-to-cart" data-id="${p.id}">Add to cart</a>
          </div>
        `).join('');
        cardList.innerHTML = html;
      }

      function updateBadge(){
        if (!cartValueEl) return;
        const totalQty = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
        cartValueEl.textContent = totalQty;
      }

      function updateTotal(){
        const total = Object.values(cart).reduce((sum, item) => sum + item.qty * item.product.price, 0);
        if (cartTotalEl) cartTotalEl.textContent = currency(total);
      }

      function renderCart(){
        if (!cartList) return;
        if (Object.keys(cart).length === 0){
          cartList.innerHTML = `<div class="text-center" style="padding:1rem; color: gray;">Your cart is empty.</div>`;
          updateTotal();
          updateBadge();
          return;
        }
        const html = Object.values(cart).map(({product, qty}) => `
          <div class="item" data-id="${product.id}">
            <div class="item-image">
              <img src="${product.image}" alt="${product.name}">
            </div>
            <div>
              <h4>${product.name}</h4>
              <h2 class="item-total">${currency(product.price * qty)}</h2>
            </div>
            <div class="flex">
              <a href="#" class="quality-btn dec" aria-label="decrease"><i class="fa-solid fa-minus"></i></a>
              <h4 class="quality-value">${qty}</h4>
              <a href="#" class="quality-btn inc" aria-label="increase"><i class="fa-solid fa-plus"></i></a>
            </div>
          </div>
        `).join('');
        cartList.innerHTML = html;
        updateTotal();
        updateBadge();
        updateSearchQuantities();
      }

      function addToCart(id){
        const product = products.find(p => p.id === id);
        if (!product) return;
        if (!cart[id]) cart[id] = { product, qty: 0 };
        cart[id].qty += 1;
        renderCart();
      }

      function renderStars(starCount){
        const n = Math.max(0, Math.min(5, starCount || 0));
        return new Array(n).fill(0).map(() => '<i class="fa-solid fa-star"></i>').join('');
      }

      function showDetail(id){
        if (!detailPanel) return;
        const product = products.find(p => p.id === id);
        if (!product) return;
        detailPanel.innerHTML = `
          <div class="detail-header">
            <h4>${product.name}</h4>
            <a href="#" class="close-detail" aria-label="Close">&times;</a>
          </div>
          <div class="detail-body">
            <img src="${product.image}" alt="${product.name}">
            <div>
              <div class="stars">${renderStars(product.rating)}</div>
              <p class="para" style="margin:0;">${product.desc || ''}</p>
              <h4 class="price" style="margin-top:.4rem;">${currency(product.price)}</h4>
            </div>
          </div>
          <div class="mt-one-half">
            <a href="#" class="btn add-to-cart" data-id="${product.id}">Add to cart</a>
          </div>
        `;
        detailPanel.classList.add('open');
        detailPanel.setAttribute('aria-hidden','false');
      }

      function changeQty(id, delta){
        if (!cart[id]) return;
        cart[id].qty += delta;
        if (cart[id].qty <= 0){
          delete cart[id];
        }
        renderCart();
      }

      function clearCart(){
        Object.keys(cart).forEach(id => delete cart[id]);
        renderCart();
      }

      async function handleCheckout(){
        // Check if cart is empty
        if (Object.keys(cart).length === 0){
          alert('Your cart is empty. Please add items before checkout.');
          return;
        }
        
        // Check if user is logged in
        const user = JSON.parse(localStorage.getItem('foodie_user') || 'null');
        if (!user) {
          alert('Please sign in to place an order.');
          window.location.href = 'sign-in.html';
          return;
        }
        
        try {
          // Prepare order items
          const items = Object.values(cart).map(item => ({
            productId: item.product.id,
            quantity: item.qty,
            price: item.product.price
          }));
          
          const response = await fetch(`${API_BASE_URL}/api/orders`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              userId: user.id,
              items: items
            })
          });
          
          const data = await response.json();
          
          if (response.ok) {
            alert(`Your order has been placed successfully! Order ID: ${data.orderId}`);
            clearCart();
            closeCart();
          } else {
            alert(`Failed to place order: ${data.error}`);
          }
        } catch (error) {
          console.error('Checkout error:', error);
          alert('Failed to place order. Please try again.');
        }
      }

      function searchProducts(query){
        if (!query.trim()){
          hideSearchDropdown();
          return;
        }
        
        const filteredProducts = products.filter(product => 
          product.name.toLowerCase().includes(query.toLowerCase())
        );
        
        renderSearchResults(filteredProducts);
      }
      
      function renderSearchResults(results){
        if (!searchDropdown) return;
        
        if (results.length === 0){
          searchDropdown.innerHTML = '<div style="padding: 1rem; text-align: center; color: #999;">No items found</div>';
          showSearchDropdown();
          return;
        }
        
        const html = results.map(product => {
          const currentQty = cart[product.id] ? cart[product.id].qty : 0;
          return `
            <div class="search-item" data-id="${product.id}">
              <div class="search-item-info">
                <img src="${product.image}" alt="${product.name}" class="search-item-image">
                <div class="search-item-details">
                  <h5>${product.name}</h5>
                  <div class="search-price">${currency(product.price)}</div>
                </div>
              </div>
              <div class="search-item-controls">
                <a href="#" class="search-qty-btn search-dec" data-id="${product.id}" aria-label="decrease">
                  <i class="fa-solid fa-minus"></i>
                </a>
                <span class="search-qty-value">${currentQty}</span>
                <a href="#" class="search-qty-btn search-inc" data-id="${product.id}" aria-label="increase">
                  <i class="fa-solid fa-plus"></i>
                </a>
              </div>
            </div>
          `;
        }).join('');
        
        searchDropdown.innerHTML = html;
        showSearchDropdown();
      }
      
      function showSearchDropdown(){
        if (searchDropdown) searchDropdown.style.display = 'block';
      }
      
      function hideSearchDropdown(){
        if (searchDropdown) searchDropdown.style.display = 'none';
      }
      
      function updateSearchQuantities(){
        // Update quantities in search dropdown if it's visible
        const searchItems = searchDropdown?.querySelectorAll('.search-item');
        if (searchItems){
          searchItems.forEach(item => {
            const id = item.getAttribute('data-id');
            const qtyElement = item.querySelector('.search-qty-value');
            if (qtyElement){
              const currentQty = cart[id] ? cart[id].qty : 0;
              qtyElement.textContent = currentQty;
            }
          });
        }
      }

      function openCart(){
        if (!cartTab) return;
        cartTab.classList.add('active');
        cartTab.setAttribute('aria-hidden','false');
      }
      function closeCart(){
        if (!cartTab) return;
        cartTab.classList.remove('active');
        cartTab.setAttribute('aria-hidden','true');
      }

      // Event bindings
      if (cardList){
        cardList.addEventListener('click', (e) => {
          const addBtn = e.target.closest('.add-to-cart');
          if (addBtn){
            e.preventDefault();
            addToCart(addBtn.dataset.id);
            openCart();
            return;
          }
          const eye = e.target.closest('.eye-badge');
          const card = e.target.closest('.order-card');
          if (eye || card){
            // prevent triggering when clicking inside add-to-cart button already handled
            const id = (eye || card).closest('.order-card').getAttribute('data-id');
            e.preventDefault();
            showDetail(id);
          }
        });
      }
      if (cartList){
        cartList.addEventListener('click', (e) => {
          const inc = e.target.closest('.inc');
          const dec = e.target.closest('.dec');
          const itemEl = e.target.closest('.item');
          if (!itemEl) return;
          const id = itemEl.getAttribute('data-id');
          if (inc){ e.preventDefault(); changeQty(id, +1); }
          else if (dec){ e.preventDefault(); changeQty(id, -1); }
        });
      }

      if (hamburger){
        hamburger.addEventListener('click', (e) => { e.preventDefault(); openCart(); });
      }
      if (cartIcon){
        cartIcon.addEventListener('click', (e) => { e.preventDefault(); openCart(); });
      }
      if (closeBtn){
        closeBtn.addEventListener('click', (e) => { e.preventDefault(); closeCart(); });
      }
      if (clearBtn){
        clearBtn.addEventListener('click', (e) => { e.preventDefault(); clearCart(); });
      }
      if (checkoutBtn){
        checkoutBtn.addEventListener('click', (e) => { e.preventDefault(); handleCheckout(); });
      }
      
      // Search functionality
      if (searchInput){
        searchInput.addEventListener('input', (e) => {
          searchProducts(e.target.value);
        });
        
        searchInput.addEventListener('focus', () => {
          if (searchInput.value.trim()) {
            searchProducts(searchInput.value);
          }
        });
      }
      
      if (searchDropdown){
        searchDropdown.addEventListener('click', (e) => {
          const inc = e.target.closest('.search-inc');
          const dec = e.target.closest('.search-dec');
          
          if (inc || dec){
            e.preventDefault();
            const id = (inc || dec).getAttribute('data-id');
            
            if (inc){
              addToCart(id);
              openCart();
            } else if (dec){
              changeQty(id, -1);
            }
            
            // Re-render search results to update quantities
            if (searchInput.value.trim()) {
              searchProducts(searchInput.value);
            }
          }
        });
      }
      
      // Close search dropdown when clicking outside
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')){
          hideSearchDropdown();
        }
      });
      document.addEventListener('keydown', (e) => { 
        if (e.key === 'Escape'){
          closeCart();
          if (detailPanel){ detailPanel.classList.remove('open'); detailPanel.setAttribute('aria-hidden','true'); }
        }
      });

      if (detailPanel){
        detailPanel.addEventListener('click', (e) => {
          if (e.target.closest('.close-detail')){
            e.preventDefault();
            detailPanel.classList.remove('open');
            detailPanel.setAttribute('aria-hidden','true');
          }
        });
      }

      // Initial render
      renderProducts();
      renderCart();
      closeCart();
    } // End of initializeApp function
