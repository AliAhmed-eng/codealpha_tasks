(function () {
  'use strict';

  var USER_KEY = 'arizonaxCurrentUser';
  var TOKEN_KEY = 'arizonaxToken';

  function getUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function setSession(user, token) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function getFirstName(name) {
    if (!name) return '';
    return name.split(' ')[0];
  }

  function getInitial(name) {
    if (!name) return 'A';
    return name.trim()[0].toUpperCase();
  }

  var profileButton = document.getElementById('profileButton');
  var profileDropdown = document.getElementById('profileDropdown');
  var profileAvatar = document.getElementById('profileAvatar');
  var profileAvatarLarge = document.getElementById('profileAvatarLarge');
  var profileName = document.getElementById('profileName');
  var profileCompactName = document.getElementById('profileCompactName');
  var profileEmailTruncated = document.getElementById('profileEmailTruncated');
  var profileCaret = document.getElementById('profileCaret');
  var profileAuthSection = document.getElementById('profileAuthSection');
  var profileGuestSection = document.getElementById('profileGuestSection');
  var profileMenu = document.getElementById('profileMenu');

  var loginBtn = document.getElementById('loginDropdownBtn');
  var registerBtn = document.getElementById('registerDropdownBtn');
  var myAccountBtn = document.getElementById('accountSettingsBtn');
  var myWishlistBtn = document.getElementById('myWishlistBtn');
  var myCartBtn = document.getElementById('myCartBtn');
  var myReviewsBtn = document.getElementById('myReviewsBtn');
  var signOutBtn = document.getElementById('signOutBtn');

  var isOpen = false;

  function openDropdown() {
    console.log('openDropdown called, isOpen was:', isOpen, 'stack:', new Error().stack);
    profileDropdown.classList.remove('hidden');
    profileDropdown.classList.add('is-open');
    profileButton.setAttribute('aria-expanded', 'true');
    profileDropdown.setAttribute('aria-hidden', 'false');
    isOpen = true;
  }

  function closeDropdown() {
    if (!profileDropdown) return;
    profileDropdown.classList.remove('is-open');
    profileDropdown.setAttribute('aria-hidden', 'true');
    if (profileButton) profileButton.setAttribute('aria-expanded', 'false');
    window.setTimeout(function () {
      if (!profileDropdown.classList.contains('is-open')) {
        profileDropdown.style.display = '';
        profileDropdown.classList.add('hidden');
      }
    }, 200);
    isOpen = false;
  }

  function toggleDropdown(e) {
    if (e) e.stopPropagation();
    if (isOpen) closeDropdown();
    else openDropdown();
  }

  function updateUI() {
    var user = getUser();
    var authenticated = user && user.name;

    if (profileAuthSection) profileAuthSection.classList.toggle('hidden', !authenticated);
    if (profileGuestSection) profileGuestSection.classList.toggle('hidden', authenticated);

    if (profileButton) {
      if (authenticated) {
        profileButton.href = profileDropdown ? '#' : 'account-settings.html';
      } else {
        profileButton.href = 'login.html';
      }
    }

    if (authenticated) {
      var name = user.name || 'Customer';
      var first = getFirstName(name);

      if (profileCompactName) profileCompactName.textContent = first;
      if (profileAvatar) profileAvatar.textContent = getInitial(name);
      if (profileAvatarLarge) profileAvatarLarge.textContent = getInitial(name);
      if (profileName) profileName.textContent = name;
      if (profileEmailTruncated) profileEmailTruncated.textContent = user.email || '';
      if (profileCaret) profileCaret.textContent = '\u25BE';
    } else {
      if (profileAvatar) profileAvatar.textContent = 'A';
      if (profileCaret) profileCaret.textContent = '';
    }
  }

  function handleLogout() {
    clearSession();
    closeDropdown();
    updateUI();
    var toast = document.getElementById('messageToast');
    if (toast) {
      toast.textContent = 'You have been signed out.';
      toast.classList.remove('hidden');
      setTimeout(function () { toast.classList.add('hidden'); }, 2800);
    }
  }

  function wireEvents() {
    if (profileButton) {
      profileButton.addEventListener('click', function (e) {
        console.log('profileButton CLICKED');
        var user = getUser();
        if (user && user.name) {
          e.preventDefault();
          if (profileDropdown) {
            toggleDropdown(e);
          } else {
            window.location.assign('account-settings.html');
          }
        } else if (profileDropdown) {
          e.preventDefault();
          toggleDropdown(e);
        }
      });
    }

    if (loginBtn) {
      loginBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDropdown();
        window.location.assign('login.html');
      });
    }

    if (registerBtn) {
      registerBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDropdown();
        window.location.assign('register.html');
      });
    }

    if (myAccountBtn) {
      myAccountBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDropdown();
        window.location.assign('account-settings.html');
      });
    }

    if (myWishlistBtn) {
      myWishlistBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDropdown();
        window.location.assign('wishlist.html');
      });
    }

    if (myCartBtn) {
      myCartBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDropdown();
        window.location.assign('cart.html');
      });
    }

    if (myReviewsBtn) {
      myReviewsBtn.addEventListener('click', function (e) {
        e.preventDefault();
        closeDropdown();
        window.location.assign('reviews.html');
      });
    }

    if (signOutBtn) {
      signOutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        handleLogout();
      });
    }

    document.addEventListener('click', function (e) {
      if (profileMenu && !profileMenu.contains(e.target)) {
        if (isOpen) closeDropdown();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) closeDropdown();
    });
  }

  init();

  function init() {
    console.log('auth-system init - profileButton:', profileButton, 'profileDropdown:', profileDropdown);
    updateUI();
    wireEvents();
  }

  window.ArizonaXAuth = {
    getUser: getUser,
    getToken: getToken,
    clearSession: clearSession,
    setSession: setSession,
    updateUI: updateUI,
    closeDropdown: closeDropdown,
    openDropdown: openDropdown,
  };
})();
