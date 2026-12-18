// NewsHub App - Main JavaScript

class NewsHub {
    constructor() {
        // API Key should be set via config.js (gitignored) or environment variable
        this.API_KEY = window.NEWSAPI_KEY || '';
        this.API_URL = 'https://newsapi.org/v2/top-headlines';
        this.currentUser = null;
        this.speechSynthesis = window.speechSynthesis;
        this.currentUtterance = null;

        this.ageSettings = {
            kids: { categories: ['science', 'technology'] },
            teens: { categories: ['entertainment', 'sports', 'technology'] },
            adults: { categories: ['general', 'business', 'health', 'science', 'technology'] },
            seniors: { categories: ['health', 'science', 'general'] }
        };

        this.init();
    }

    init() {
        this.checkAuth();
        this.setupEventListeners();
        this.loadTheme();
    }

    // Authentication
    checkAuth() {
        const loggedInUser = sessionStorage.getItem('newshub_user');
        if (loggedInUser) {
            this.currentUser = loggedInUser;
            this.showApp();
        }
    }

    setupEventListeners() {
        // Auth form switches
        document.getElementById('show-signup')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleAuthForms('signup');
        });

        document.getElementById('show-signin')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleAuthForms('signin');
        });

        // Sign In Form
        document.getElementById('signin-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignIn();
        });

        // Sign Up Form
        document.getElementById('signup-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleSignUp();
        });

        // Sign Out
        document.getElementById('signout-btn')?.addEventListener('click', () => {
            this.handleSignOut();
        });

        // User menu toggle
        document.getElementById('user-button')?.addEventListener('click', () => {
            document.getElementById('user-dropdown').classList.toggle('hidden');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-menu')) {
                document.getElementById('user-dropdown')?.classList.add('hidden');
            }
        });

        // Controls
        document.getElementById('age-select')?.addEventListener('change', () => {
            this.updateCategories();
            this.fetchNews();
        });

        document.getElementById('category-select')?.addEventListener('change', () => {
            this.fetchNews();
        });

        document.getElementById('country-select')?.addEventListener('change', () => {
            this.fetchNews();
        });

        // Theme toggle
        document.getElementById('theme-toggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });

        // Stop speech button
        document.getElementById('stop-speech-btn')?.addEventListener('click', () => {
            this.stopSpeech();
        });
    }

    toggleAuthForms(form) {
        const signinForm = document.getElementById('signin-form');
        const signupForm = document.getElementById('signup-form');

        if (form === 'signup') {
            signinForm.classList.add('hidden');
            signupForm.classList.remove('hidden');
        } else {
            signupForm.classList.add('hidden');
            signinForm.classList.remove('hidden');
        }
    }

    handleSignIn() {
        const username = document.getElementById('signin-username').value.trim();
        const password = document.getElementById('signin-password').value.trim();

        if (!username || !password) {
            this.showNotification('Please enter both username and password', 'error');
            return;
        }

        const storedUser = localStorage.getItem(`newshub_user_${username}`);

        if (!storedUser) {
            this.showNotification('Username not found. Please create an account.', 'error');
            return;
        }

        const user = JSON.parse(storedUser);

        if (user.password !== password) {
            this.showNotification('Incorrect password', 'error');
            return;
        }

        this.currentUser = username;
        sessionStorage.setItem('newshub_user', username);
        this.showApp();
    }

    handleSignUp() {
        const username = document.getElementById('signup-username').value.trim();
        const password = document.getElementById('signup-password').value.trim();
        const confirmPassword = document.getElementById('signup-confirm-password').value.trim();

        if (!username || !password || !confirmPassword) {
            this.showNotification('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match', 'error');
            return;
        }

        if (localStorage.getItem(`newshub_user_${username}`)) {
            this.showNotification('Username already exists', 'error');
            return;
        }

        localStorage.setItem(`newshub_user_${username}`, JSON.stringify({ password }));
        this.showNotification('Account created successfully! Please sign in.', 'success');

        // Clear form and switch to sign in
        document.getElementById('signup-form').reset();
        this.toggleAuthForms('signin');
    }

    handleSignOut() {
        this.currentUser = null;
        sessionStorage.removeItem('newshub_user');
        this.stopSpeech();

        document.getElementById('app-container').classList.add('hidden');
        document.getElementById('auth-container').classList.remove('hidden');

        // Clear forms
        document.getElementById('signin-form')?.reset();
        document.getElementById('signup-form')?.reset();
    }

    showApp() {
        document.getElementById('auth-container').classList.add('hidden');
        document.getElementById('app-container').classList.remove('hidden');

        // Set user info
        const initial = this.currentUser.charAt(0).toUpperCase();
        document.getElementById('user-initial').textContent = initial;
        document.getElementById('username-display').textContent = this.currentUser;

        // Initialize
        this.updateCategories();
        this.fetchNews();
    }

    // News Functions
    updateCategories() {
        const ageGroup = document.getElementById('age-select').value;
        const categorySelect = document.getElementById('category-select');
        const categories = this.ageSettings[ageGroup].categories;

        categorySelect.innerHTML = '';
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
            categorySelect.appendChild(option);
        });

        // Only fetch if not viewing bookmarks
        if (!this.viewingBookmarks) {
            this.fetchNews();
        }
    }

    async fetchNews() {
        // Don't fetch if viewing bookmarks
        if (this.viewingBookmarks) {
            return;
        }

        const category = document.getElementById('category-select').value;
        const country = document.getElementById('country-select').value;

        this.showLoading();

        try {
            let url;
            let showingInternational = false;

            // Only use country filter for US, otherwise use international news
            if (country === 'us') {
                url = `${this.API_URL}?country=${country}&category=${category}&apiKey=${this.API_KEY}`;
            } else {
                // For other countries, fetch international news directly
                url = `${this.API_URL}?category=${category}&apiKey=${this.API_KEY}`;
                showingInternational = true;
            }

            console.log('Fetching news from:', url);

            let response = await fetch(url);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('API Error:', errorData);
                throw new Error(errorData.message || 'Failed to fetch news');
            }

            let data = await response.json();
            console.log('API Response:', data);

            // If still no articles, try without any filters
            if (data.status === 'ok' && (!data.articles || data.articles.length === 0)) {
                console.log('No articles found, trying without category filter...');
                url = `${this.API_URL}?apiKey=${this.API_KEY}`;
                response = await fetch(url);
                data = await response.json();
                showingInternational = true;
            }

            if (data.status === 'ok' && data.articles && data.articles.length > 0) {
                this.displayNews(data.articles);

                // Show notification for non-US countries
                if (showingInternational && country !== 'us') {
                    const countryNames = {
                        'gb': 'United Kingdom',
                        'ca': 'Canada',
                        'au': 'Australia',
                        'in': 'India'
                    };
                    const countryName = countryNames[country] || 'selected country';
                    this.showNotificationBanner(`Showing international ${category} news. (${countryName}-specific news limited on free tier)`);
                }
            } else if (data.status === 'error') {
                this.showError(data.message || 'API Error');
            } else {
                this.showError('No news articles found');
            }
        } catch (error) {
            console.error('Error fetching news:', error);

            // Check if it's a CORS error
            if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
                this.showError('⚠️ CORS Error Detected\n\nNewsAPI blocks requests from local files.\n\nSolution: Run a local server\n\n📌 Option 1: Python\npython -m http.server 8000\n\n📌 Option 2: Node.js\nnpx http-server\n\nThen open: http://localhost:8000');
            } else {
                this.showError(`Failed to load news: ${error.message}`);
            }
        }
    }

    showNotificationBanner(message) {
        // Remove existing banner if any
        const existingBanner = document.querySelector('.notification-banner');
        if (existingBanner) {
            existingBanner.remove();
        }

        // Create notification banner
        const banner = document.createElement('div');
        banner.className = 'notification-banner';
        banner.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4M12 8h.01"/>
            </svg>
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" aria-label="Close">×</button>
        `;

        const mainContent = document.querySelector('.main-content');
        mainContent.insertBefore(banner, mainContent.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (banner.parentElement) {
                banner.remove();
            }
        }, 5000);
    }

    showLoading() {
        document.getElementById('loading-state').classList.remove('hidden');
        document.getElementById('error-state').classList.add('hidden');
        document.getElementById('news-grid').classList.add('hidden');
    }

    showError(message) {
        const errorMessageEl = document.getElementById('error-message');
        errorMessageEl.innerHTML = message.replace(/\n/g, '<br>');
        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('error-state').classList.remove('hidden');
        document.getElementById('news-grid').classList.add('hidden');
    }

    displayNews(articles) {
        const newsGrid = document.getElementById('news-grid');
        newsGrid.innerHTML = '';

        const validArticles = articles.filter(article =>
            article.title &&
            article.title !== '[Removed]' &&
            article.description
        );

        validArticles.forEach(article => {
            const card = this.createNewsCard(article);
            newsGrid.appendChild(card);
        });

        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('error-state').classList.add('hidden');
        document.getElementById('news-grid').classList.remove('hidden');
    }

    createNewsCard(article) {
        const card = document.createElement('div');
        card.className = 'news-card';

        const imgSrc = article.urlToImage || 'https://via.placeholder.com/400x200/667eea/ffffff?text=No+Image';
        const title = article.title || 'No title';
        const description = article.description || 'No description available';
        const source = article.source?.name || 'Unknown';
        const date = article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : '';
        const isBookmarked = this.isBookmarked(article);

        card.innerHTML = `
            <button class="bookmark-icon ${isBookmarked ? 'bookmarked' : ''}" title="${isBookmarked ? 'Remove bookmark' : 'Bookmark'}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="${isBookmarked ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
            </button>
            <img src="${imgSrc}" alt="${this.escapeHtml(title)}" class="news-image"
                 onerror="this.src='https://via.placeholder.com/400x200/667eea/ffffff?text=No+Image'">
            <div class="news-content">
                <h3 class="news-title">${this.escapeHtml(title)}</h3>
                <p class="news-description">${this.escapeHtml(description)}</p>
                <div class="news-meta">
                    <span class="news-source">${this.escapeHtml(source)}</span>
                    <span class="news-date">${date}</span>
                </div>
                <div class="news-actions">
                    <a href="${article.url}" target="_blank" class="btn btn-primary btn-small">
                        Read More
                    </a>
                    <button class="btn btn-secondary btn-small btn-icon" title="Read aloud">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                        </svg>
                    </button>
                </div>
            </div>
        `;

        // Bookmark button
        const bookmarkBtn = card.querySelector('.bookmark-icon');
        bookmarkBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const nowBookmarked = this.bookmarkArticle(article);
            bookmarkBtn.classList.toggle('bookmarked', nowBookmarked);
            bookmarkBtn.querySelector('svg').setAttribute('fill', nowBookmarked ? 'currentColor' : 'none');
            bookmarkBtn.title = nowBookmarked ? 'Remove bookmark' : 'Bookmark';
        });

        // Read aloud functionality
        const readAloudBtn = card.querySelector('.btn-icon');
        readAloudBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.readAloud(`${title}. ${description}`);
        });

        return card;
    }

    readAloud(text) {
        if (!('speechSynthesis' in window)) {
            this.showNotification('Text-to-speech is not supported in your browser', 'error');
            return;
        }

        this.stopSpeech();

        this.currentUtterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance.lang = 'en-US';
        this.currentUtterance.rate = 0.9;
        this.currentUtterance.pitch = 1;

        this.currentUtterance.onend = () => {
            document.getElementById('stop-speech-btn').classList.add('hidden');
        };

        this.speechSynthesis.speak(this.currentUtterance);
        document.getElementById('stop-speech-btn').classList.remove('hidden');
    }

    stopSpeech() {
        if (this.speechSynthesis.speaking) {
            this.speechSynthesis.cancel();
        }
        document.getElementById('stop-speech-btn').classList.add('hidden');
    }

    // Theme
    loadTheme() {
        const theme = localStorage.getItem('newshub_theme') || 'light';
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            document.querySelector('.sun-icon')?.classList.add('hidden');
            document.querySelector('.moon-icon')?.classList.remove('hidden');
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('newshub_theme', newTheme);

        const sunIcon = document.querySelector('.sun-icon');
        const moonIcon = document.querySelector('.moon-icon');

        if (newTheme === 'dark') {
            sunIcon?.classList.add('hidden');
            moonIcon?.classList.remove('hidden');
        } else {
            sunIcon?.classList.remove('hidden');
            moonIcon?.classList.add('hidden');
        }
    }

    // Utilities
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        // Simple alert for now - could be enhanced with custom toast notifications
        alert(message);
    }

    // === BOOKMARK FUNCTIONALITY ===

    getBookmarks() {
        const data = localStorage.getItem(`newshub_bookmarks_${this.currentUser}`);
        return data ? JSON.parse(data) : [];
    }

    saveBookmarks(bookmarks) {
        localStorage.setItem(`newshub_bookmarks_${this.currentUser}`, JSON.stringify(bookmarks));
        this.updateBookmarkCount();
    }

    isBookmarked(article) {
        const bookmarks = this.getBookmarks();
        return bookmarks.some(b => b.url === article.url);
    }

    bookmarkArticle(article) {
        const bookmarks = this.getBookmarks();
        const index = bookmarks.findIndex(b => b.url === article.url);

        if (index > -1) {
            // Remove bookmark
            bookmarks.splice(index, 1);
            this.saveBookmarks(bookmarks);
            return false; // Not bookmarked
        } else {
            // Add bookmark
            bookmarks.unshift({
                ...article,
                bookmarkedAt: Date.now()
            });
            this.saveBookmarks(bookmarks);
            return true; // Bookmarked
        }
    }

    updateBookmarkCount() {
        const count = this.getBookmarks().length;
        const badge = document.getElementById('bookmark-count');
        if (badge) {
            badge.textContent = count;
        }
    }

    showBookmarks() {
        const bookmarks = this.getBookmarks();
        const newsGrid = document.getElementById('news-grid');
        const emptyState = document.getElementById('empty-state');
        const backBar = document.getElementById('back-to-news-bar');

        // Set viewing mode
        this.viewingBookmarks = true;

        // Show back button
        if (backBar) {
            backBar.classList.remove('hidden');
        }

        if (bookmarks.length === 0) {
            newsGrid.innerHTML = '';
            newsGrid.classList.add('hidden');
            emptyState.classList.remove('hidden');
            emptyState.innerHTML = `
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
                </svg>
                <h3>No bookmarks yet</h3>
                <p>Click the bookmark icon on any article to save it here</p>
            `;
            return;
        }

        emptyState.classList.add('hidden');
        this.allArticles = bookmarks;
        this.displayNews(bookmarks);
    }

    backToNews() {
        // Reset viewing mode
        this.viewingBookmarks = false;

        // Hide back button
        const backBar = document.getElementById('back-to-news-bar');
        if (backBar) {
            backBar.classList.add('hidden');
        }

        // Remove any notification banners
        const existingBanner = document.querySelector('.notification-banner');
        if (existingBanner) {
            existingBanner.remove();
        }

        // Clear search if active
        const searchInput = document.getElementById('search-input');
        if (searchInput && searchInput.value) {
            searchInput.value = '';
            document.getElementById('clear-search')?.classList.add('hidden');
        }

        // Fetch fresh news
        this.fetchNews();
    }

    // === SEARCH FUNCTIONALITY ===
    setupSearch() {
        const searchInput = document.getElementById('search-input');
        const clearBtn = document.getElementById('clear-search');

        if (!searchInput) return;

        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            const query = e.target.value.trim();

            // Show/hide clear button
            if (query) {
                clearBtn?.classList.remove('hidden');
            } else {
                clearBtn?.classList.add('hidden');
            }

            // Debounced search (300ms delay)
            searchTimeout = setTimeout(() => {
                this.searchArticles(query);
            }, 300);
        });

        clearBtn?.addEventListener('click', () => {
            searchInput.value = '';
            clearBtn.classList.add('hidden');
            this.searchArticles('');
            searchInput.focus();
        });

        // Keyboard shortcut: Press "/" to focus search
        document.addEventListener('keydown', (e) => {
            if (e.key === '/' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                searchInput.focus();
            }
        });
    }

    searchArticles(query) {
        const newsGrid = document.getElementById('news-grid');
        const emptyState = document.getElementById('empty-state');
        const categoryCount = document.getElementById('category-count');

        if (!this.allArticles || this.allArticles.length === 0) {
            return;
        }

        if (!query) {
            // Show all articles when search is cleared
            this.displayNews(this.allArticles);
            emptyState.classList.add('hidden');
            return;
        }

        // Filter articles by search query
        const filtered = this.allArticles.filter(article => {
            const searchText = `${article.title} ${article.description} ${article.source?.name || ''}`.toLowerCase();
            return searchText.includes(query.toLowerCase());
        });

        if (filtered.length > 0) {
            // Show filtered results
            newsGrid.innerHTML = '';
            filtered.forEach(article => {
                const card = this.createNewsCard(article);
                newsGrid.appendChild(card);
            });
            newsGrid.classList.remove('hidden');
            emptyState.classList.add('hidden');
            categoryCount.textContent = filtered.length;
        } else {
            // Show empty state
            newsGrid.classList.add('hidden');
            emptyState.classList.remove('hidden');
            categoryCount.textContent = 0;
        }
    }

    // Store all articles for searching
    displayNews(articles) {
        // Store articles for search functionality
        this.allArticles = articles;

        const newsGrid = document.getElementById('news-grid');
        newsGrid.innerHTML = '';

        const validArticles = articles.filter(article =>
            article.title &&
            article.title !== '[Removed]' &&
            article.description
        );

        validArticles.forEach(article => {
            const card = this.createNewsCard(article);
            newsGrid.appendChild(card);
        });

        document.getElementById('loading-state').classList.add('hidden');
        document.getElementById('error-state').classList.add('hidden');
        document.getElementById('empty-state').classList.add('hidden');
        document.getElementById('news-grid').classList.remove('hidden');

        // Update article count
        const categoryCount = document.getElementById('category-count');
        if (categoryCount) {
            categoryCount.textContent = validArticles.length;
        }
    }
}

// Initialize app with search functionality
const app = new NewsHub();

// Setup search when app loads
window.addEventListener('load', () => {
    app.setupSearch();
    app.updateBookmarkCount();

    // Bookmarks button handler
    document.getElementById('bookmarks-btn')?.addEventListener('click', () => {
        app.showBookmarks();
        document.getElementById('user-dropdown').classList.add('hidden');
    });
});
