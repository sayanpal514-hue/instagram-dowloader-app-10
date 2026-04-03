document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('insta-url');
    const downloadBtn = document.getElementById('download-btn');
    const previewSection = document.getElementById('preview-section');
    const errorMsg = document.getElementById('error-message');
    const themeToggle = document.getElementById('theme-toggle');
    const progressContainer = document.getElementById('progress-container');
    const progressBar = progressContainer.querySelector('.progress-bar');
    const historySection = document.getElementById('history-section');
    const historyList = document.getElementById('history-list');
    const clearHistoryBtn = document.getElementById('clear-history');
    
    // Media preview elements
    const mediaThumb = document.getElementById('media-thumb');
    const mediaTitle = document.getElementById('media-title');
    const actionsContainer = document.querySelector('.actions');

    // State
    let history = JSON.parse(localStorage.getItem('instasnap_history') || '[]');

    // Theme Logic
    const currentTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    themeToggle.addEventListener('click', () => {
        const targetTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', targetTheme);
        localStorage.setItem('theme', targetTheme);
        updateThemeIcon(targetTheme);
    });

    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    // History Logic
    function saveToHistory(data, url) {
        const item = {
            url: url,
            title: data.title,
            timestamp: Date.now()
        };
        
        // Remove duplicate if exists
        history = history.filter(h => h.url !== url);
        history.unshift(item);
        history = history.slice(0, 5); // Keep last 5
        
        localStorage.setItem('instasnap_history', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        if (history.length === 0) {
            historySection.classList.add('hidden');
            return;
        }

        historySection.classList.remove('hidden');
        historyList.innerHTML = '';
        
        history.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.title = item.title || 'Instagram Media';
            div.innerHTML = `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.2); font-size: 2rem; color: var(--accent);"><i class="fab fa-instagram"></i></div>`;
            div.addEventListener('click', () => {
                urlInput.value = item.url;
                handleExtraction();
            });
            historyList.appendChild(div);
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        localStorage.removeItem('instasnap_history');
        renderHistory();
    });

    // Extraction Logic
    async function handleExtraction() {
        const url = urlInput.value.trim();
        
        if (!url) {
            showError('Please enter an Instagram URL.');
            return;
        }

        if (!url.includes('instagram.com')) {
            showError('Please enter a valid Instagram URL.');
            return;
        }

        // State: Loading
        hideError();
        setLoading(true);
        previewSection.classList.add('hidden');
        animateProgressBar(0, 90, 1500);

        try {
            const response = await fetch('/api/download', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url }),
            });

            const data = await response.json();

            if (data.success) {
                animateProgressBar(90, 100, 200);
                setTimeout(() => {
                    displayPreview(data);
                    saveToHistory(data, url);
                    progressContainer.classList.add('hidden');
                }, 300);
            } else {
                showError(data.error || 'Failed to extract media. Try again.');
                progressContainer.classList.add('hidden');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Unable to connect to the server. Please make sure the backend is running.');
            progressContainer.classList.add('hidden');
        } finally {
            setLoading(false);
        }
    }

    function displayPreview(data) {
        mediaThumb.src = data.thumbnail || 'https://via.placeholder.com/600x400?text=No+Thumbnail';
        mediaTitle.textContent = data.title || 'Instagram Post';
        
        actionsContainer.innerHTML = '';

        data.items.forEach((item, index) => {
            const downloadLink = document.createElement('a');
            const filename = `instasnap-${index + 1}.${item.ext || 'media'}`;
            const proxyUrl = `/api/proxy?url=${encodeURIComponent(item.url)}&filename=${encodeURIComponent(filename)}`;
            
            downloadLink.href = proxyUrl;
            downloadLink.className = 'download-btn secondary';
            downloadLink.innerHTML = `<i class="fas fa-download"></i> Download ${item.type.charAt(0).toUpperCase() + item.type.slice(1)} ${data.items.length > 1 ? (index + 1) : ''}`;
            
            actionsContainer.appendChild(downloadLink);
        });

        previewSection.classList.remove('hidden');
        previewSection.scrollIntoView({ behavior: 'smooth' });
    }

    function setLoading(isLoading) {
        if (isLoading) {
            downloadBtn.disabled = true;
            downloadBtn.style.opacity = '0.7';
            progressContainer.classList.remove('hidden');
            progressBar.style.width = '0%';
        } else {
            downloadBtn.disabled = false;
            downloadBtn.style.opacity = '1';
        }
    }

    function animateProgressBar(start, end, duration) {
        let startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const currentWidth = start + (end - start) * progress;
            progressBar.style.width = currentWidth + '%';
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        }
        window.requestAnimationFrame(step);
    }

    function showError(message) {
        errorMsg.querySelector('span').textContent = message;
        errorMsg.classList.remove('hidden');
    }

    function hideError() {
        errorMsg.classList.add('hidden');
    }

    // Init
    renderHistory();

    // Event Listeners
    downloadBtn.addEventListener('click', handleExtraction);
    
    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleExtraction();
        }
    });

    urlInput.addEventListener('input', () => {
        if (!errorMsg.classList.contains('hidden')) {
            hideError();
        }
    });
});
