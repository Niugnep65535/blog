document.addEventListener('DOMContentLoaded', () => {
    const toggleBtn = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');

    if (!toggleBtn || !nav) return;

    toggleBtn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', isOpen);
        toggleBtn.textContent = isOpen ? '✕' : '☰';
        // 選單打開時鎖住背景頁面捲動   

        document.querySelectorAll(".menu-opt").forEach((el, i) => {
            el.classList.remove("fadein-right", "fadeout-right");

            // 強制瀏覽器重新計算動畫
            void el.offsetWidth;

            el.classList.add(isOpen ? "fadein-right" : "fadeout-right");
            el.style.animationDelay = `${i * 0.05}s`;
        });
    });
});


document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.querySelector('.search');
    const searchModal = document.querySelector('.search-modal');
    const searchBox = document.querySelector('.search-box');

    if (!searchBtn || !searchModal || !searchBox) return;

    const searchInput = searchBox.querySelector('#search-input');
    const resultsContainer = searchBox.querySelector('#search-results');

    let searchIndexPromise = null;

    // 載入搜尋索引（Promise 快取）
    async function loadSearchIndex() {
        if (!searchIndexPromise) {
            searchIndexPromise = fetch('/index.json')
                .then(res => {
                    if (!res.ok) {
                        throw new Error(`HTTP ${res.status}`);
                    }
                    return res.json();
                })
                .catch(error => {
                    searchIndexPromise = null;
                    throw error;
                });
        }

        return searchIndexPromise;
    }

    // 關閉搜尋視窗
    function closeModal() {
        searchModal.classList.remove('is-open');
        searchBtn.setAttribute('aria-expanded', 'false');
        searchModal.setAttribute('aria-hidden', 'true');
        searchBox.classList.remove('is-open');
    }

    // 開啟 / 關閉搜尋視窗
    searchBtn.addEventListener('click', async () => {
        const isOpen = searchModal.classList.toggle('is-open');

        searchBtn.setAttribute('aria-expanded', String(isOpen));
        searchModal.setAttribute('aria-hidden', String(!isOpen));
        searchBox.classList.toggle('is-open', isOpen);

        if (!isOpen) return;

        searchInput?.focus();

        try {
            await loadSearchIndex();
        } catch (error) {
            console.error('搜尋索引載入失敗：', error);
        }
    });

    // 點擊外部關閉
    document.addEventListener('click', e => {
        if (!searchModal.classList.contains('is-open')) return;

        if (
            searchModal.contains(e.target) &&
            !searchBtn.contains(e.target)
        ) {
            closeModal();
        }
    });

    // ESC 關閉
    document.addEventListener('keydown', e => {
        if (
            e.key === 'Escape' &&
            searchModal.classList.contains('is-open')
        ) {
            closeModal();
        }
    });

    // 搜尋邏輯
    if (searchInput && resultsContainer) {
        searchInput.addEventListener('input', async e => {
            const query = e.target.value.trim().toLowerCase();

            resultsContainer.replaceChildren();

            if (!query) return;

            let searchIndex;

            try {
                searchIndex = await loadSearchIndex();
            } catch {
                resultsContainer.textContent = '搜尋索引載入失敗';
                return;
            }

            const matches = searchIndex.filter(page => {
                const title = String(page.title || '').toLowerCase();
                const content = String(page.content || '').toLowerCase();

                const tags = Array.isArray(page.tags)
                    ? page.tags
                    : [];

                return (
                    title.includes(query) ||
                    content.includes(query) ||
                    tags.some(tag =>
                        String(tag).toLowerCase().includes(query)
                    )
                );
            });

            if (matches.length === 0) {
                const li = document.createElement('li');
                li.textContent = '找不到相關文章';
                resultsContainer.appendChild(li);
                return;
            }

            matches.forEach(page => {
                const li = document.createElement('li');
                const a = document.createElement('a');

                a.href = page.permalink || '#';
                a.textContent = page.title || '未命名文章';

                li.appendChild(a);
                resultsContainer.appendChild(li);
            });
        });
    }
});


document.querySelectorAll('.copy-code-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const wrapper = btn.closest('.code-block-wrapper');
    const code = wrapper.querySelector('code').innerText;

    navigator.clipboard.writeText(code).then(() => {
      const originalText = btn.innerText;
      btn.innerText = '已複製！';
      setTimeout(() => {
        btn.innerText = originalText;
      }, 2000);
    });
  });
});

if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('has-reveal');
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.post-article:not(.dont-observe), .article-content > *:not(.dont-observe), .post-tags > *:not(.dont-observe)')
        .forEach(el => el.classList.add('float-up'));

    const items = document.querySelectorAll('.float-up:not(.dont-observe), .float-down:not(.dont-observe)');
    if (!('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            currentObserver.unobserve(entry.target);
        });
    }, {
        threshold: 0.05,
        rootMargin: '0px 0px -40px 0px'
    });

    items.forEach(el => observer.observe(el));
});
