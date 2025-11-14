// ===========================
// BASE DE DONNÉES (LocalStorage)
// ===========================

// Structure de données
const database = {
    videos: [],
    articles: [],
    podcasts: [],
    events: [],
    testimonials: [],
    photos: [],
    documents: []
};

// Charger les données depuis LocalStorage
function loadData() {
    const savedData = localStorage.getItem('memoryCollectiveData');
    if (savedData) {
        Object.assign(database, JSON.parse(savedData));
    } else {
        // Données d'exemple pour démarrer
        initializeSampleData();
    }
    updateAllCounts();
}

// Sauvegarder les données dans LocalStorage
function saveData() {
    localStorage.setItem('memoryCollectiveData', JSON.stringify(database));
    updateAllCounts();
}

// Données d'exemple
function initializeSampleData() {
    database.videos = [
        {
            id: 1,
            title: "Manifestation du 15 Mars 2024",
            description: "Grande mobilisation pour la justice sociale",
            category: "manifestations",
            date: "2024-03-15",
            url: "https://example.com/video1",
            thumbnail: ""
        },
        {
            id: 2,
            title: "Interview - Porte-parole du mouvement",
            description: "Discussion sur les revendications principales",
            category: "interviews",
            date: "2024-03-10",
            url: "https://example.com/video2",
            thumbnail: ""
        }
    ];

    database.articles = [
        {
            id: 1,
            title: "Le mouvement prend de l'ampleur",
            source: "Le Monde",
            excerpt: "Des milliers de personnes se sont rassemblées aujourd'hui pour manifester leur soutien aux revendications du mouvement social...",
            date: "2024-03-16",
            url: "https://example.com/article1",
            category: "national",
            tags: ["manifestation", "mobilisation", "justice sociale"]
        },
        {
            id: 2,
            title: "Analyse : Les racines de la protestation",
            source: "Mediapart",
            excerpt: "Une analyse approfondie des causes systémiques qui ont mené à la création de ce mouvement social sans précédent...",
            date: "2024-03-14",
            url: "https://example.com/article2",
            category: "online",
            tags: ["analyse", "contexte", "histoire"]
        }
    ];

    database.podcasts = [
        {
            id: 1,
            title: "Voix de la résistance - Épisode 1",
            description: "Premiers témoignages des acteurs du mouvement",
            duration: "45:30",
            date: "2024-03-12",
            category: "temoignages",
            audioUrl: ""
        },
        {
            id: 2,
            title: "Débat : L'avenir du mouvement",
            description: "Discussion entre militants et observateurs",
            duration: "1:12:45",
            date: "2024-03-08",
            category: "debats",
            audioUrl: ""
        }
    ];

    database.events = [
        {
            id: 1,
            title: "Naissance du mouvement",
            description: "Première assemblée générale et création du collectif",
            date: "2024-01-15"
        },
        {
            id: 2,
            title: "Première grande manifestation",
            description: "Plus de 10 000 personnes dans les rues",
            date: "2024-02-20"
        },
        {
            id: 3,
            title: "Conférence de presse nationale",
            description: "Présentation des revendications officielles",
            date: "2024-03-05"
        }
    ];

    database.testimonials = [
        {
            id: 1,
            name: "Marie L.",
            role: "Militante depuis janvier 2024",
            text: "Ce mouvement représente l'espoir d'un changement réel. Nous sommes unis par des valeurs communes de justice et d'égalité.",
            date: "2024-03-10"
        },
        {
            id: 2,
            name: "Ahmed K.",
            role: "Coordinateur local",
            text: "La force de notre mouvement réside dans sa diversité et dans l'engagement sans faille de ses membres.",
            date: "2024-03-08"
        }
    ];

    database.photos = [
        {
            id: 1,
            title: "Manifestation Place de la République",
            description: "15 mars 2024",
            category: "manifestations",
            date: "2024-03-15",
            url: ""
        },
        {
            id: 2,
            title: "Assemblée Générale",
            description: "Débat démocratique",
            category: "actions",
            date: "2024-03-01",
            url: ""
        }
    ];

    database.documents = [
        {
            id: 1,
            title: "Manifeste du mouvement",
            description: "Document fondateur - Version 2024",
            type: "communiques",
            date: "2024-01-15",
            fileUrl: "#"
        },
        {
            id: 2,
            title: "Rapport d'activité - Q1 2024",
            description: "Bilan des actions du premier trimestre",
            type: "rapports",
            date: "2024-03-30",
            fileUrl: "#"
        }
    ];

    saveData();
}

// ===========================
// NAVIGATION TABS
// ===========================

function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');

            // Retirer la classe active de tous les boutons et contenus
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Ajouter la classe active au bouton et contenu sélectionné
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            // Recharger le contenu de l'onglet
            loadTabContent(targetTab);
        });
    });
}

// ===========================
// RECHERCHE
// ===========================

function initSearch() {
    const searchBtn = document.querySelector('.search-btn');
    const searchOverlay = document.getElementById('searchOverlay');
    const closeSearch = document.querySelector('.close-search');
    const searchInput = document.getElementById('searchInput');

    searchBtn.addEventListener('click', () => {
        searchOverlay.classList.add('active');
        searchInput.focus();
    });

    closeSearch.addEventListener('click', () => {
        searchOverlay.classList.remove('active');
        searchInput.value = '';
        document.getElementById('searchResults').innerHTML = '';
    });

    searchInput.addEventListener('input', (e) => {
        performSearch(e.target.value);
    });
}

function performSearch(query) {
    const resultsContainer = document.getElementById('searchResults');

    if (query.length < 2) {
        resultsContainer.innerHTML = '';
        return;
    }

    const results = [];
    const searchTerm = query.toLowerCase();

    // Rechercher dans toutes les catégories
    ['videos', 'articles', 'podcasts', 'testimonials', 'documents'].forEach(category => {
        database[category].forEach(item => {
            const searchText = JSON.stringify(item).toLowerCase();
            if (searchText.includes(searchTerm)) {
                results.push({ category, item });
            }
        });
    });

    displaySearchResults(results);
}

function displaySearchResults(results) {
    const resultsContainer = document.getElementById('searchResults');

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 20px;">Aucun résultat trouvé</p>';
        return;
    }

    let html = `<h3 style="color: var(--texte-blanc); margin-bottom: 15px;">${results.length} résultat(s) trouvé(s)</h3>`;

    results.forEach(({ category, item }) => {
        html += `
            <div class="activity-item" onclick="closeSearchAndNavigate('${category}', ${item.id})">
                <h4>${item.title || item.name}</h4>
                <p>${item.description || item.excerpt || item.text || ''}</p>
                <span class="activity-time">${category.toUpperCase()}</span>
            </div>
        `;
    });

    resultsContainer.innerHTML = html;
}

function closeSearchAndNavigate(category, itemId) {
    document.getElementById('searchOverlay').classList.remove('active');
    // Navigation vers la catégorie appropriée
    const tabMap = {
        videos: 'videos',
        articles: 'articles',
        podcasts: 'podcasts',
        testimonials: 'temoignages',
        documents: 'documents'
    };

    const tab = tabMap[category];
    if (tab) {
        document.querySelector(`[data-tab="${tab}"]`).click();
    }
}

// ===========================
// CHARGEMENT DES CONTENUS
// ===========================

function loadTabContent(tabName) {
    switch(tabName) {
        case 'accueil':
            loadAccueil();
            break;
        case 'videos':
            loadVideos();
            break;
        case 'articles':
            loadArticles();
            break;
        case 'podcasts':
            loadPodcasts();
            break;
        case 'timeline':
            loadTimeline();
            break;
        case 'temoignages':
            loadTestimonials();
            break;
        case 'photos':
            loadPhotos();
            break;
        case 'documents':
            loadDocuments();
            break;
    }
}

// ===========================
// ACCUEIL
// ===========================

function loadAccueil() {
    updateAllCounts();
    loadRecentActivity();
}

function updateAllCounts() {
    document.getElementById('videoCount').textContent = database.videos.length;
    document.getElementById('articleCount').textContent = database.articles.length;
    document.getElementById('podcastCount').textContent = database.podcasts.length;
    document.getElementById('testimonialCount').textContent = database.testimonials.length;
}

function loadRecentActivity() {
    const recentItems = [];

    // Collecter les derniers éléments de chaque catégorie
    database.videos.slice(-3).forEach(item => recentItems.push({ ...item, type: 'Vidéo' }));
    database.articles.slice(-3).forEach(item => recentItems.push({ ...item, type: 'Article' }));
    database.podcasts.slice(-3).forEach(item => recentItems.push({ ...item, type: 'Podcast' }));

    // Trier par date
    recentItems.sort((a, b) => new Date(b.date) - new Date(a.date));

    const container = document.getElementById('recentItems');

    if (recentItems.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair);">Aucune activité récente</p>';
        return;
    }

    container.innerHTML = recentItems.slice(0, 5).map(item => `
        <div class="activity-item">
            <h4>${item.title}</h4>
            <p>${item.description || item.excerpt || ''}</p>
            <span class="activity-time">${item.type} - ${formatDate(item.date)}</span>
        </div>
    `).join('');
}

// ===========================
// VIDÉOS
// ===========================

function loadVideos(filter = 'all') {
    const container = document.getElementById('videoGrid');
    let videos = database.videos;

    if (filter !== 'all') {
        videos = videos.filter(v => v.category === filter);
    }

    if (videos.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucune vidéo disponible</p>';
        return;
    }

    container.innerHTML = videos.map(video => `
        <div class="media-card">
            <div class="media-thumbnail">
                ${video.thumbnail ?
                    `<img src="${video.thumbnail}" alt="${video.title}">` :
                    '<i class="fas fa-video"></i>'
                }
                <div class="play-overlay">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="media-info">
                <h3>${video.title}</h3>
                <p>${video.description}</p>
                <div class="media-meta">
                    <span class="category-badge">${getCategoryLabel(video.category)}</span>
                    <span>${formatDate(video.date)}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Filtre vidéos
document.addEventListener('DOMContentLoaded', () => {
    const videoFilter = document.getElementById('videoFilter');
    if (videoFilter) {
        videoFilter.addEventListener('change', (e) => {
            loadVideos(e.target.value);
        });
    }
});

// ===========================
// ARTICLES
// ===========================

function loadArticles(filter = 'all') {
    const container = document.getElementById('articleList');
    let articles = database.articles;

    if (filter !== 'all') {
        articles = articles.filter(a => a.category === filter);
    }

    if (articles.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucun article disponible</p>';
        return;
    }

    container.innerHTML = articles.map(article => `
        <div class="article-item">
            <div class="article-header">
                <div class="article-title">
                    <h3>${article.title}</h3>
                    <span class="article-source">${article.source}</span>
                </div>
                <span class="article-date">${formatDate(article.date)}</span>
            </div>
            <p class="article-excerpt">${article.excerpt}</p>
            <div class="article-tags">
                ${article.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
        </div>
    `).join('');
}

// Filtre articles
document.addEventListener('DOMContentLoaded', () => {
    const articleFilter = document.getElementById('articleFilter');
    if (articleFilter) {
        articleFilter.addEventListener('change', (e) => {
            loadArticles(e.target.value);
        });
    }
});

// ===========================
// PODCASTS
// ===========================

function loadPodcasts(filter = 'all') {
    const container = document.getElementById('podcastList');
    let podcasts = database.podcasts;

    if (filter !== 'all') {
        podcasts = podcasts.filter(p => p.category === filter);
    }

    if (podcasts.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucun podcast disponible</p>';
        return;
    }

    container.innerHTML = podcasts.map((podcast, index) => `
        <div class="podcast-item">
            <div class="podcast-header">
                <div class="podcast-cover">
                    ${podcast.coverUrl ?
                        `<img src="${podcast.coverUrl}" alt="${podcast.title}">` :
                        '<i class="fas fa-podcast"></i>'
                    }
                </div>
                <div class="podcast-details">
                    <h3>${podcast.title}</h3>
                    <p>${podcast.description}</p>
                    <div class="podcast-meta">
                        <span><i class="fas fa-clock"></i> ${podcast.duration}</span>
                        <span><i class="fas fa-calendar"></i> ${formatDate(podcast.date)}</span>
                        <span class="category-badge">${getCategoryLabel(podcast.category)}</span>
                    </div>
                </div>
            </div>
            <div class="audio-player">
                <div class="audio-controls">
                    <button class="play-btn" onclick="togglePlay(${index})">
                        <i class="fas fa-play" id="playIcon${index}"></i>
                    </button>
                    <div class="progress-bar" onclick="seek(event, ${index})">
                        <div class="progress-fill" id="progress${index}"></div>
                    </div>
                    <span class="time-display" id="time${index}">0:00 / ${podcast.duration}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Contrôles audio (simulation)
function togglePlay(index) {
    const icon = document.getElementById(`playIcon${index}`);
    if (icon.classList.contains('fa-play')) {
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
        // Simulation de lecture
        simulateAudioProgress(index);
    } else {
        icon.classList.add('fa-play');
        icon.classList.remove('fa-pause');
    }
}

function simulateAudioProgress(index) {
    // Simulation simple - à remplacer par un vrai lecteur audio
    let progress = 0;
    const interval = setInterval(() => {
        const icon = document.getElementById(`playIcon${index}`);
        if (!icon || icon.classList.contains('fa-play')) {
            clearInterval(interval);
            return;
        }
        progress += 1;
        document.getElementById(`progress${index}`).style.width = progress + '%';
        if (progress >= 100) {
            clearInterval(interval);
            icon.classList.add('fa-play');
            icon.classList.remove('fa-pause');
            document.getElementById(`progress${index}`).style.width = '0%';
        }
    }, 100);
}

function seek(event, index) {
    const progressBar = event.currentTarget;
    const clickPosition = event.offsetX;
    const width = progressBar.offsetWidth;
    const percentage = (clickPosition / width) * 100;
    document.getElementById(`progress${index}`).style.width = percentage + '%';
}

// Filtre podcasts
document.addEventListener('DOMContentLoaded', () => {
    const podcastFilter = document.getElementById('podcastFilter');
    if (podcastFilter) {
        podcastFilter.addEventListener('change', (e) => {
            loadPodcasts(e.target.value);
        });
    }
});

// ===========================
// TIMELINE
// ===========================

function loadTimeline() {
    const container = document.getElementById('timelineContainer');
    const events = [...database.events].sort((a, b) => new Date(b.date) - new Date(a.date));

    if (events.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucun événement dans la chronologie</p>';
        return;
    }

    container.innerHTML = events.map(event => `
        <div class="timeline-item">
            <div class="timeline-marker"></div>
            <div class="timeline-content">
                <div class="timeline-date">${formatDate(event.date)}</div>
                <h3>${event.title}</h3>
                <p>${event.description}</p>
            </div>
        </div>
    `).join('');
}

// ===========================
// TÉMOIGNAGES
// ===========================

function loadTestimonials() {
    const container = document.getElementById('testimonialGrid');
    const testimonials = database.testimonials;

    if (testimonials.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucun témoignage disponible</p>';
        return;
    }

    container.innerHTML = testimonials.map(testimonial => `
        <div class="testimonial-card">
            <div class="testimonial-header">
                <div class="testimonial-avatar">
                    ${testimonial.avatar ?
                        `<img src="${testimonial.avatar}" alt="${testimonial.name}">` :
                        testimonial.name.charAt(0)
                    }
                </div>
                <div class="testimonial-author">
                    <h4>${testimonial.name}</h4>
                    <p>${testimonial.role}</p>
                </div>
            </div>
            <p class="testimonial-text">"${testimonial.text}"</p>
        </div>
    `).join('');
}

// ===========================
// GALERIE PHOTOS
// ===========================

function loadPhotos(filter = 'all') {
    const container = document.getElementById('photoGallery');
    let photos = database.photos;

    if (filter !== 'all') {
        photos = photos.filter(p => p.category === filter);
    }

    if (photos.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucune photo disponible</p>';
        return;
    }

    container.innerHTML = photos.map(photo => `
        <div class="photo-item">
            ${photo.url ?
                `<img src="${photo.url}" alt="${photo.title}">` :
                '<div class="photo-placeholder"><i class="fas fa-image"></i></div>'
            }
            <div class="photo-overlay">
                <h4>${photo.title}</h4>
                <p>${photo.description}</p>
            </div>
        </div>
    `).join('');
}

// Filtre photos
document.addEventListener('DOMContentLoaded', () => {
    const photoFilter = document.getElementById('photoFilter');
    if (photoFilter) {
        photoFilter.addEventListener('change', (e) => {
            loadPhotos(e.target.value);
        });
    }
});

// ===========================
// DOCUMENTS
// ===========================

function loadDocuments(filter = 'all') {
    const container = document.getElementById('documentList');
    let documents = database.documents;

    if (filter !== 'all') {
        documents = documents.filter(d => d.type === filter);
    }

    if (documents.length === 0) {
        container.innerHTML = '<p style="color: var(--texte-gris-clair); padding: 40px; text-align: center;">Aucun document disponible</p>';
        return;
    }

    container.innerHTML = documents.map(doc => `
        <div class="document-item">
            <div class="document-icon">
                <i class="fas fa-file-pdf"></i>
            </div>
            <div class="document-info">
                <h4>${doc.title}</h4>
                <p>${doc.description}</p>
                <span style="font-size: 0.85rem; color: var(--texte-gris-clair);">${formatDate(doc.date)}</span>
            </div>
            <div class="document-actions">
                <button class="doc-btn" onclick="downloadDocument(${doc.id})">
                    <i class="fas fa-download"></i> Télécharger
                </button>
            </div>
        </div>
    `).join('');
}

function downloadDocument(id) {
    const doc = database.documents.find(d => d.id === id);
    if (doc && doc.fileUrl && doc.fileUrl !== '#') {
        window.open(doc.fileUrl, '_blank');
    } else {
        alert('Le document sera bientôt disponible au téléchargement');
    }
}

// Filtre documents
document.addEventListener('DOMContentLoaded', () => {
    const documentFilter = document.getElementById('documentFilter');
    if (documentFilter) {
        documentFilter.addEventListener('change', (e) => {
            loadDocuments(e.target.value);
        });
    }
});

// ===========================
// MODAL D'AJOUT
// ===========================

function openAddModal(type) {
    const modal = document.getElementById('addModal');
    const modalTitle = document.getElementById('modalTitle');
    const formFields = document.getElementById('formFields');

    const titles = {
        video: 'Ajouter une vidéo',
        article: 'Ajouter un article',
        podcast: 'Ajouter un podcast',
        event: 'Ajouter un événement',
        testimonial: 'Ajouter un témoignage',
        photo: 'Ajouter une photo',
        document: 'Ajouter un document'
    };

    modalTitle.textContent = titles[type] || 'Ajouter du contenu';
    formFields.innerHTML = getFormFieldsForType(type);

    modal.classList.add('active');

    // Gérer la soumission du formulaire
    const form = document.getElementById('addForm');
    form.onsubmit = (e) => {
        e.preventDefault();
        handleFormSubmit(type, new FormData(form));
        closeModal();
    };
}

function getFormFieldsForType(type) {
    const commonFields = `
        <div class="form-group">
            <label>Titre *</label>
            <input type="text" name="title" required>
        </div>
        <div class="form-group">
            <label>Description</label>
            <textarea name="description"></textarea>
        </div>
        <div class="form-group">
            <label>Date</label>
            <input type="date" name="date" value="${new Date().toISOString().split('T')[0]}">
        </div>
    `;

    const typeSpecificFields = {
        video: `
            ${commonFields}
            <div class="form-group">
                <label>Catégorie</label>
                <select name="category">
                    <option value="manifestations">Manifestations</option>
                    <option value="interviews">Interviews</option>
                    <option value="documentaires">Documentaires</option>
                    <option value="conferences">Conférences</option>
                </select>
            </div>
            <div class="form-group">
                <label>URL de la vidéo</label>
                <input type="url" name="url">
            </div>
        `,
        article: `
            ${commonFields}
            <div class="form-group">
                <label>Source</label>
                <input type="text" name="source" required>
            </div>
            <div class="form-group">
                <label>Catégorie</label>
                <select name="category">
                    <option value="national">Presse Nationale</option>
                    <option value="international">Presse Internationale</option>
                    <option value="local">Presse Locale</option>
                    <option value="online">Médias en Ligne</option>
                </select>
            </div>
            <div class="form-group">
                <label>URL de l'article</label>
                <input type="url" name="url">
            </div>
            <div class="form-group">
                <label>Tags (séparés par des virgules)</label>
                <input type="text" name="tags">
            </div>
        `,
        podcast: `
            ${commonFields}
            <div class="form-group">
                <label>Durée (ex: 45:30)</label>
                <input type="text" name="duration" placeholder="45:30">
            </div>
            <div class="form-group">
                <label>Catégorie</label>
                <select name="category">
                    <option value="interviews">Interviews</option>
                    <option value="analyses">Analyses</option>
                    <option value="temoignages">Témoignages Audio</option>
                    <option value="debats">Débats</option>
                </select>
            </div>
            <div class="form-group">
                <label>URL audio</label>
                <input type="url" name="audioUrl">
            </div>
        `,
        event: commonFields,
        testimonial: `
            <div class="form-group">
                <label>Nom *</label>
                <input type="text" name="name" required>
            </div>
            <div class="form-group">
                <label>Rôle</label>
                <input type="text" name="role">
            </div>
            <div class="form-group">
                <label>Témoignage *</label>
                <textarea name="text" required></textarea>
            </div>
            <div class="form-group">
                <label>Date</label>
                <input type="date" name="date" value="${new Date().toISOString().split('T')[0]}">
            </div>
        `,
        photo: `
            ${commonFields}
            <div class="form-group">
                <label>Catégorie</label>
                <select name="category">
                    <option value="manifestations">Manifestations</option>
                    <option value="actions">Actions</option>
                    <option value="portraits">Portraits</option>
                    <option value="archives">Archives Historiques</option>
                </select>
            </div>
            <div class="form-group">
                <label>URL de l'image</label>
                <input type="url" name="url">
            </div>
        `,
        document: `
            ${commonFields}
            <div class="form-group">
                <label>Type</label>
                <select name="type">
                    <option value="communiques">Communiqués</option>
                    <option value="rapports">Rapports</option>
                    <option value="tracts">Tracts</option>
                    <option value="juridique">Documents Juridiques</option>
                </select>
            </div>
            <div class="form-group">
                <label>URL du fichier</label>
                <input type="url" name="fileUrl">
            </div>
        `
    };

    return typeSpecificFields[type] || commonFields;
}

function handleFormSubmit(type, formData) {
    const data = Object.fromEntries(formData);

    // Générer un ID unique
    const maxId = Math.max(0, ...database[getDbKey(type)].map(item => item.id || 0));
    data.id = maxId + 1;

    // Traiter les tags pour les articles
    if (type === 'article' && data.tags) {
        data.tags = data.tags.split(',').map(tag => tag.trim());
    }

    // Utiliser description comme excerpt pour les articles
    if (type === 'article') {
        data.excerpt = data.description;
    }

    // Ajouter à la base de données
    const dbKey = getDbKey(type);
    database[dbKey].push(data);
    saveData();

    // Recharger le contenu
    loadTabContent(getTabName(type));

    // Notification
    showNotification('Contenu ajouté avec succès !');
}

function getDbKey(type) {
    const mapping = {
        video: 'videos',
        article: 'articles',
        podcast: 'podcasts',
        event: 'events',
        testimonial: 'testimonials',
        photo: 'photos',
        document: 'documents'
    };
    return mapping[type] || 'videos';
}

function getTabName(type) {
    const mapping = {
        video: 'videos',
        article: 'articles',
        podcast: 'podcasts',
        event: 'timeline',
        testimonial: 'temoignages',
        photo: 'photos',
        document: 'documents'
    };
    return mapping[type] || 'accueil';
}

function closeModal() {
    document.getElementById('addModal').classList.remove('active');
}

// Fermer la modal en cliquant sur X
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.querySelector('.close-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Fermer en cliquant en dehors de la modal
    const modal = document.getElementById('addModal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
});

// ===========================
// NOTIFICATIONS
// ===========================

function showNotification(message) {
    // Créer un élément de notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: var(--rouge-identite);
        color: var(--texte-blanc);
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 4000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ===========================
// UTILITAIRES
// ===========================

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function getCategoryLabel(category) {
    const labels = {
        manifestations: 'Manifestation',
        interviews: 'Interview',
        documentaires: 'Documentaire',
        conferences: 'Conférence',
        national: 'National',
        international: 'International',
        local: 'Local',
        online: 'En ligne',
        analyses: 'Analyse',
        temoignages: 'Témoignage',
        debats: 'Débat',
        actions: 'Action',
        portraits: 'Portrait',
        archives: 'Archives',
        communiques: 'Communiqué',
        rapports: 'Rapport',
        tracts: 'Tract',
        juridique: 'Juridique'
    };
    return labels[category] || category;
}

// ===========================
// INITIALISATION
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initTabs();
    initSearch();
    loadAccueil();

    console.log('Mémoire Collective - Application chargée avec succès');
    console.log('Base de données:', database);
});
