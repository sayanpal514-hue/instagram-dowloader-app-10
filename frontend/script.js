document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const urlInput       = document.getElementById('insta-url');
    const downloadBtn    = document.getElementById('download-btn');
    const btnText        = downloadBtn.querySelector('.btn-text');
    const btnLoader      = downloadBtn.querySelector('.btn-loader');
    const previewSection = document.getElementById('preview-section');
    const errorBox       = document.getElementById('error-message');
    const themeToggle    = document.getElementById('theme-toggle');
    const progressTrack  = document.getElementById('progress-container');
    const progressFill   = progressTrack.querySelector('.progress-fill');
    const historySection = document.getElementById('history-section');
    const historyList    = document.getElementById('history-list');
    const clearHistoryBtn= document.getElementById('clear-history');
    const mediaThumb     = document.getElementById('media-thumb');
    const mediaTitle     = document.getElementById('media-title');
    const downloadActions= document.getElementById('download-actions');
    const resetBtn       = document.getElementById('reset-btn');
    const videoBadge     = document.getElementById('video-badge');
    const pasteBtn       = document.getElementById('paste-btn');
    const toast          = document.getElementById('toast');
    const toastMsg       = document.getElementById('toast-msg');

    // State
    let history = JSON.parse(localStorage.getItem('instasnap_history') || '[]');

    // ─── Theme ───────────────────────────────────────────────
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
    });

    function updateThemeIcon(theme) {
        themeToggle.querySelector('i').className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    // ─── Paste Button ─────────────────────────────────────────
    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            urlInput.value = text;
            urlInput.focus();
            showToast('Pasted from clipboard');
        } catch {
            urlInput.focus();
        }
    });

    // ─── Toast ────────────────────────────────────────────────
    let toastTimer;
    function showToast(msg) {
        toastMsg.textContent = msg;
        toast.classList.remove('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.add('hidden'), 2500);
    }

    // ─── FAQ Accordion ────────────────────────────────────────
    document.querySelectorAll('.faq-item').forEach(item => {
        item.querySelector('.faq-q').addEventListener('click', () => {
            const isOpen = item.classList.contains('open');
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
            if (!isOpen) item.classList.add('open');
        });
    });

    // ─── Reset ────────────────────────────────────────────────
    resetBtn.addEventListener('click', () => {
        previewSection.classList.add('hidden');
        urlInput.value = '';
        urlInput.focus();
    });

    // ─── History ──────────────────────────────────────────────
    function saveToHistory(data, url) {
        history = history.filter(h => h.url !== url);
        history.unshift({ url, title: data.title, timestamp: Date.now() });
        history = history.slice(0, 8);
        localStorage.setItem('instasnap_history', JSON.stringify(history));
        renderHistory();
    }

    function renderHistory() {
        if (!history.length) { historySection.classList.add('hidden'); return; }
        historySection.classList.remove('hidden');
        historyList.innerHTML = '';
        history.forEach(item => {
            const div = document.createElement('div');
            div.className = 'history-item';
            div.title = item.title || 'Instagram Media';
            div.innerHTML = `<i class="fab fa-instagram"></i>`;
            div.addEventListener('click', () => {
                urlInput.value = item.url;
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => handleExtraction(), 200);
            });
            historyList.appendChild(div);
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        history = [];
        localStorage.removeItem('instasnap_history');
        renderHistory();
    });

    // ─── Main Extraction ──────────────────────────────────────
    async function handleExtraction() {
        const url = urlInput.value.trim();
        if (!url)                            { showError('Please enter an Instagram URL.'); return; }
        if (!url.includes('instagram.com')) { showError('Please enter a valid Instagram URL.'); return; }

        hideError();
        setLoading(true);
        previewSection.classList.add('hidden');
        animateProgress(0, 85, 1800);

        try {
            const res  = await fetch('/api/download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });
            const data = await res.json();

            if (data.success) {
                animateProgress(85, 100, 250);
                setTimeout(() => {
                    displayPreview(data);
                    saveToHistory(data, url);
                    progressTrack.classList.add('hidden');
                    showToast('Media extracted!');
                }, 300);
            } else {
                showError(data.error || 'Failed to extract. Try again.');
                progressTrack.classList.add('hidden');
            }
        } catch {
            showError('Cannot reach the server. Make sure the backend is running.');
            progressTrack.classList.add('hidden');
        } finally {
            setLoading(false);
        }
    }

    function displayPreview(data) {
        mediaThumb.src = data.thumbnail || '';
        mediaTitle.textContent = data.title || 'Instagram Post';

        const hasVideo = data.items && data.items.some(i => i.type === 'video');
        videoBadge.classList.toggle('hidden', !hasVideo);

        downloadActions.innerHTML = '';
        (data.items || []).forEach((item, idx) => {
            const a = document.createElement('a');
            const filename = `instasnap-${idx + 1}.${item.ext || 'media'}`;
            a.href = `/api/proxy?url=${encodeURIComponent(item.url)}&filename=${encodeURIComponent(filename)}`;
            a.className = 'dl-btn';
            const label = item.type.charAt(0).toUpperCase() + item.type.slice(1);
            const num   = data.items.length > 1 ? ` ${idx + 1}` : '';
            a.innerHTML = `
                <span class="dl-left">
                    <i class="fas fa-download"></i>
                    Download ${label}${num}
                </span>
                <span class="dl-badge">${item.ext || 'media'}</span>
            `;
            downloadActions.appendChild(a);
        });

        previewSection.classList.remove('hidden');
        previewSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // ─── UI Helpers ───────────────────────────────────────────
    function setLoading(on) {
        downloadBtn.disabled = on;
        btnText.classList.toggle('hidden', on);
        btnLoader.classList.toggle('hidden', !on);
        if (on) {
            progressTrack.classList.remove('hidden');
            progressFill.style.width = '0%';
        }
    }

    function animateProgress(from, to, duration) {
        let start = null;
        function step(ts) {
            if (!start) start = ts;
            const p = Math.min((ts - start) / duration, 1);
            progressFill.style.width = (from + (to - from) * p) + '%';
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    function showError(msg) {
        errorBox.querySelector('span').textContent = msg;
        errorBox.classList.remove('hidden');
    }
    function hideError() { errorBox.classList.add('hidden'); }

    // ─── Init ─────────────────────────────────────────────────
    renderHistory();

    downloadBtn.addEventListener('click', handleExtraction);
    urlInput.addEventListener('keydown', e => { if (e.key === 'Enter') handleExtraction(); });
    urlInput.addEventListener('input',   () => { if (!errorBox.classList.contains('hidden')) hideError(); });
});
