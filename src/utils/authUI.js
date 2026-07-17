// Auth UI - navbar state + logout handling
import authService from './authService.js';

const authProfileLink = document.getElementById('auth-profile-link');
const authProfileIcon = document.getElementById('auth-profile-icon');
const mobileAuthLink = document.getElementById('mobile-auth-link');
const mobileAuthIcon = document.getElementById('mobile-auth-icon');
const mobileAuthText = document.getElementById('mobile-auth-text');

function updateNavbar(user, loading) {
  if (!authProfileLink && !mobileAuthLink) {
    return;
  }

  const isSignedIn = !!user;
  if (isSignedIn) {
    // User is logged in: show profile icon and link to profile
    if (authProfileLink && authProfileIcon) {
      authProfileLink.href = getProfilePageUrl();
      authProfileLink.setAttribute('aria-label', 'Profile');
      authProfileIcon.textContent = 'person';
      authProfileIcon.classList.add('text-primary');
    }

    if (mobileAuthLink && mobileAuthIcon) {
      mobileAuthLink.href = getProfilePageUrl();
      mobileAuthLink.setAttribute('aria-label', 'Profile');
      mobileAuthIcon.textContent = 'person';
      mobileAuthText && (mobileAuthText.textContent = 'Profile');
    }
  } else if (!loading) {
    // User is logged out: show login icon and link to auth
    if (authProfileLink && authProfileIcon) {
      authProfileLink.href = getAuthPageUrl();
      authProfileLink.setAttribute('aria-label', 'Sign in');
      authProfileIcon.textContent = 'person';
      authProfileIcon.classList.remove('text-primary');
    }

    if (mobileAuthLink && mobileAuthIcon) {
      mobileAuthLink.href = getAuthPageUrl();
      mobileAuthLink.setAttribute('aria-label', 'Sign in');
      mobileAuthIcon.textContent = 'person';
      mobileAuthText && (mobileAuthText.textContent = 'Sign In / Register');
    }
  }
}

function getProfilePageUrl() {
  return window.location.pathname.includes('/src/pages/')
    ? 'profile.html'
    : 'src/pages/profile.html';
}

function getAuthPageUrl() {
  return window.location.pathname.includes('/src/pages/')
    ? 'auth.html'
    : 'src/pages/auth.html';
}

authService.subscribe((user, loading) => {
  updateNavbar(user, loading);
});

// Also update navbar immediately with current user on page load
const currentUser = authService.getCurrentUser?.() || authService.currentUser;
if (currentUser !== null && currentUser !== undefined) {
  updateNavbar(currentUser, false);
}

