// Utilitaires globaux pour GENZ212 France

// Vérifier si l'utilisateur est connecté
function isAuthenticated() {
  return !!localStorage.getItem('token');
}

// Obtenir le token
function getToken() {
  return localStorage.getItem('token');
}

// Obtenir l'utilisateur
function getUser() {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
}

// Déconnexion
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/';
}

// Requête API avec authentification
async function apiRequest(url, options = {}) {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (response.status === 401) {
    logout();
    throw new Error('Session expirée');
  }

  return response;
}

// Upload de fichier
async function uploadFile(file, postData) {
  const token = getToken();
  const formData = new FormData();

  // Ajouter les données du post
  Object.keys(postData).forEach(key => {
    if (postData[key]) {
      formData.append(key, postData[key]);
    }
  });

  // Ajouter le fichier
  if (file) {
    formData.append('media', file);
  }

  const response = await fetch('/api/posts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData
  });

  if (response.status === 401) {
    logout();
    throw new Error('Session expirée');
  }

  return response;
}

// Formater une date
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'À l\'instant';
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 7) return `Il y a ${days}j`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Tronquer du texte
function truncate(text, length) {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

// Afficher une alerte
function showAlert(message, type = 'info') {
  const alertClass = type === 'error' ? 'alert-error' : type === 'success' ? 'alert-success' : 'alert-info';
  const alert = document.createElement('div');
  alert.className = `alert ${alertClass}`;
  alert.textContent = message;

  const container = document.getElementById('alertContainer') || document.body;
  container.insertBefore(alert, container.firstChild);

  setTimeout(() => {
    alert.remove();
  }, 5000);
}

// Mettre à jour le menu de navigation
function updateNavbar() {
  const navbarMenu = document.getElementById('navbarMenu');
  if (!navbarMenu) return;

  const authLinks = navbarMenu.querySelector('.auth-links');
  if (!authLinks) return;

  if (isAuthenticated()) {
    const user = getUser();
    authLinks.innerHTML = `
      <a href="/profile.html">Mon profil</a>
      <a href="/post.html" class="btn btn-primary">Publier</a>
      <a href="#" onclick="logout(); return false;">Déconnexion</a>
    `;
  } else {
    authLinks.innerHTML = `
      <a href="/login.html" class="btn btn-primary">Se connecter</a>
    `;
  }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
  updateNavbar();
});

// Export des fonctions (pour utilisation dans d'autres scripts)
window.isAuthenticated = isAuthenticated;
window.getToken = getToken;
window.getUser = getUser;
window.logout = logout;
window.apiRequest = apiRequest;
window.uploadFile = uploadFile;
window.formatDate = formatDate;
window.truncate = truncate;
window.showAlert = showAlert;
window.updateNavbar = updateNavbar;
