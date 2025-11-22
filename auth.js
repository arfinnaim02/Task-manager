/*
 * Authentication & User Management for ZenithView
 *
 * This module provides helper functions to manage users, authentication
 * sessions and role checking. It stores users and the current user in
 * localStorage. A default admin user is created if none exist.
 */

const USER_STORAGE_KEY = 'zenithview_users';
const CURRENT_USER_KEY = 'zenithview_current_user';

/** Load the array of users from localStorage. If no users exist, return [] */
function loadUsers() {
  try {
    const u = JSON.parse(localStorage.getItem(USER_STORAGE_KEY));
    return Array.isArray(u) ? u : [];
  } catch (e) {
    return [];
  }
}

/** Save the array of users to localStorage */
function saveUsers(users) {
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
}

/** Return the user object for the currently logged-in user, or null */
function getCurrentUser() {
  const userId = localStorage.getItem(CURRENT_USER_KEY);
  if (!userId) return null;
  const users = loadUsers();
  return users.find(u => u.id === userId) || null;
}

/** Set the current user session by user ID */
function setCurrentUser(userId) {
  localStorage.setItem(CURRENT_USER_KEY, userId);
}

/** Remove current user session */
function logout() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

/** Ensure there is at least one admin user; create a default if not */
function initDefaultAdmin() {
  let users = loadUsers();
  const hasAdmin = users.some(u => u.role === 'admin');
  if (!hasAdmin) {
    users.push({
      id: uid(),
      username: 'admin',
      password: 'admin123',
      name: 'Administrator',
      role: 'admin'
    });
    saveUsers(users);
  }
}

/** Check if a user is logged in; if not, redirect to login page */
function ensureLoggedIn() {
  initDefaultAdmin();
  const user = getCurrentUser();
  if (!user) {
    window.location.href = 'login.html';
  }
}

/** Check if current user is admin; if not, redirect to dashboard */
function ensureAdmin() {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    window.location.href = 'index.html';
  }
}