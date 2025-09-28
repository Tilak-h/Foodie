// API-based client-side auth and profile UI management
(function(){
  const API_BASE_URL = '';
  
  function getUser(){
    try { return JSON.parse(localStorage.getItem('foodie_user')); } catch { return null; }
  }
  function setUser(u){ localStorage.setItem('foodie_user', JSON.stringify(u)); }
  function clearUser(){ localStorage.removeItem('foodie_user'); }
  function initialsFromName(name){
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    const first = parts[0] ? parts[0][0] : '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  }

  function updateProfileUI(){
    const user = getUser();

    // Toggle nav Sign in button
    const navSignIn = document.querySelector('.nav-signin-btn');
    if (navSignIn){ navSignIn.style.display = user ? 'none' : ''; }

    // Toggle profile menu visibility of actions and fill info
    const nameEls = document.querySelectorAll('.profile-name');
    const emailEls = document.querySelectorAll('.profile-email');
    const avatarEls = document.querySelectorAll('.avatar');
    const signInLinks = document.querySelectorAll('.sign-in-link');
    const signUpLinks = document.querySelectorAll('.sign-up-link');
    const signOutBtns = document.querySelectorAll('.sign-out-btn');

    if (user){
      nameEls.forEach(el => el.textContent = user.fullName || 'User');
      emailEls.forEach(el => el.textContent = user.email || '');
      avatarEls.forEach(el => el.textContent = initialsFromName(user.fullName));
      signInLinks.forEach(el => el.style.display = 'none');
      signUpLinks.forEach(el => el.style.display = 'none');
      signOutBtns.forEach(el => el.style.display = 'inline-block');
    } else {
      nameEls.forEach(el => el.textContent = 'Guest');
      emailEls.forEach(el => el.textContent = '');
      avatarEls.forEach(el => el.textContent = '');
      signInLinks.forEach(el => el.style.display = 'inline-block');
      signUpLinks.forEach(el => el.style.display = 'inline-block');
      signOutBtns.forEach(el => el.style.display = 'none');
    }
  }

  function bindProfileMenu(){
    const container = document.querySelector('.profile-container');
    if (!container) return;
    const icon = container.querySelector('.profile-icon');
    const menu = container.querySelector('.profile-menu');
    if (!icon || !menu) return;

    icon.addEventListener('click', function(e){
      e.preventDefault();
      const isOpen = menu.classList.toggle('open');
      icon.setAttribute('aria-expanded', String(isOpen));
      menu.setAttribute('aria-hidden', String(!isOpen));
    });

    document.addEventListener('click', function(e){
      if (!menu.classList.contains('open')) return;
      if (container.contains(e.target)) return;
      menu.classList.remove('open');
      icon.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    });
  }

  function bindSignOut(){
    document.addEventListener('click', function(e){
      const btn = e.target.closest('.sign-out-btn');
      if (!btn) return;
      e.preventDefault();
      clearUser();
      updateProfileUI();
      // Redirect to sign-in after sign-out
      try { window.location.href = 'sign-in.html'; } catch {}
    });
  }

  function bindAuthForms(){
    // Show/hide password toggles
    document.addEventListener('click', function(e){
      const btn = e.target.closest('.toggle-password');
      if (!btn) return;
      e.preventDefault();
      const wrapper = btn.closest('.input-with-icon');
      const input = wrapper ? wrapper.querySelector('input[type="password"], input[type="text"]') : null;
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      const icon = btn.querySelector('i');
      if (icon){
        icon.classList.toggle('fa-eye');
        icon.classList.toggle('fa-eye-slash');
      }
    });

    const signUpForm = document.getElementById('sign-up-form');
    if (signUpForm){
      signUpForm.addEventListener('submit', async function(e){
        e.preventDefault();
        const fullName = signUpForm.fullName?.value?.trim();
        const email = signUpForm.email?.value?.trim();
        const phone = signUpForm.phone?.value?.trim();
        const address = signUpForm.address?.value?.trim();
        const password = signUpForm.password?.value || '';
        const error = signUpForm.querySelector('.form-error');
        if (error) error.textContent = '';
        
        if (!fullName || !email || !password){
          if (error) error.textContent = 'Please fill in name, email, and password.';
          return;
        }
        if (password.length < 6){
          if (error) error.textContent = 'Password must be at least 6 characters.';
          return;
        }
        
        try {
          const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ fullName, email, phone, address, password })
          });
          
          const data = await response.json();
          
          if (response.ok) {
            setUser(data.user);
            window.location.href = 'index.html';
          } else {
            if (error) error.textContent = data.error || 'Registration failed';
          }
        } catch (err) {
          if (error) error.textContent = 'Network error. Please try again.';
          console.error('Registration error:', err);
        }
      });
    }

    const signInForm = document.getElementById('sign-in-form');
    if (signInForm){
      signInForm.addEventListener('submit', async function(e){
        e.preventDefault();
        const email = signInForm.email?.value?.trim();
        const password = signInForm.password?.value || '';
        const error = signInForm.querySelector('.form-error');
        if (error) error.textContent = '';
        
        if (!email || !password) {
          if (error) error.textContent = 'Please enter email and password.';
          return;
        }
        
        try {
          const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
          });
          
          const data = await response.json();
          
          if (response.ok) {
            setUser(data.user);
            window.location.href = 'index.html';
          } else {
            if (error) error.textContent = data.error || 'Login failed';
          }
        } catch (err) {
          if (error) error.textContent = 'Network error. Please try again.';
          console.error('Login error:', err);
        }
      });
    }
  }

  function enforceAuth(){
    // Allow guest browsing - users only need to sign in for checkout
    // This function can be used to redirect already logged-in users away from auth pages
    const user = getUser();
    const path = (window.location.pathname || '').toLowerCase();
    const isAuthPage = path.endsWith('sign-in.html') || path.endsWith('sign-up.html');
    
    // If user is already logged in and on an auth page, redirect to main page
    if (user && isAuthPage) {
      try { window.location.href = 'index.html'; } catch {}
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    enforceAuth();
    updateProfileUI();
    bindProfileMenu();
    bindSignOut();
    bindAuthForms();
  });
})();
