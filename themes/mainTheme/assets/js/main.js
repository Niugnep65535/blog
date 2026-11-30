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