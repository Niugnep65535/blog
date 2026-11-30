document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');

    if (!toggleBtn || !nav) return;

    toggleBtn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', isOpen);
        toggleBtn.textContent = isOpen ? '✕' : '☰';
        // 選單打開時鎖住背景頁面捲動   
    });
});

document.addEventListener('DOMContentLoaded', () => {
    const select = document.getElementById('theme-select');
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    // 計算並套用實際主題 ('light' 或 'dark')
    function applyTheme(mode) {
        const resolved = mode === 'system'
            ? (mediaQuery.matches ? 'dark' : 'light')
            : mode;
        document.documentElement.dataset.theme = resolved;
    }

    // 1. 初始化：讀取 localStorage，沒有就預設 'system'
    const savedMode = localStorage.getItem('theme') || 'system';
    if (select) select.value = savedMode;
    applyTheme(savedMode);

    // 2. 監聽選單切換
    if (select) {
        select.addEventListener('change', (e) => {
            const newMode = e.target.value;
            localStorage.setItem('theme', newMode);
            applyTheme(newMode);
        });
    }

    // 3. 當設定為「按照裝置」時，若系統自動切換日夜模式也跟著同步
    mediaQuery.addEventListener('change', () => {
        if ((localStorage.getItem('theme') || 'system') === 'system') {
            applyTheme('system');
        }
    });
});