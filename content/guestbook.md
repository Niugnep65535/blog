---
title: "誰來我家"
date: 2026-12-05
build:
  list: never
  render: always
---
欸對，記得來留個言啊awa
<!-- 1. 引入 Markdown 解析器與 XSS 安全過濾器 -->
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/dompurify/dist/purify.min.js"></script>

<noscript>
哥們你沒開 JS，留個毛啊...
  <style>
    #guestbook-widget {
      display: none !important;
    }
  </style>
</noscript>
<!-- 2. 留言板主體區塊 -->
<div id="guestbook-widget" data-slug="">
  <h3>留言本 <a onclick="toggle_giscus();" style="font-size: 1rem; cursor: pointer;">切換 Giscus</a></h3>
  <div id="comments-main">
    <div class="gb-row">
      <input id="gb-nickname" placeholder="暱稱 *" maxlength="30" />
      <input id="gb-email" type="email" placeholder="Email（不會公開）" />
    </div>
    <div class="gb-row">
      <input id="gb-website" type="url" style="transition: all 0.3s !important;" placeholder="個人網站 https://...（選填）" />
    </div>
    <div class="gb-row">
      <input id="gb-auth" class="float-up" type="password" placeholder="板主 Token" hidden />
    </div>
    <!-- 回覆狀態提示條 -->
    <div id="gb-reply-banner" hidden>
      <span id="gb-reply-target"></span>
      <button type="button" id="gb-cancel-reply" class="gb-reply-btn">取消回覆</button>
    </div>
    <textarea id="gb-content" placeholder="寫下你的留言...（支援 Markdown，圖片需外部圖床，如 Meee）"
        style="min-height: 8rem; overflow-y: hidden; resize: none;"></textarea>
    <button id="gb-submit">送出留言</button>
    <br>
    <span style="font-size: 0.8rem; color: var(--ctp-secondary-text)">修改留言需寄信給 Niugnep，且需要確定留言時的 Email 與傳送的 Email 相同。不填寫 Email 將無法更改。</span>
    <div class="gb-list" id="gb-list">載入中...</div>
  </div>
</div>

<!-- 3. 留言板 JavaScript -->
<script>
  (() => {
    // 換成你部署好的 Cloudflare Worker 網址
    const WORKER_URL = 'https://comments-be.niugnep87.workers.dev';

    const widget = document.getElementById('guestbook-widget');
    const slug = widget.dataset.slug || window.location.pathname || 'home';

    const listEl = document.getElementById('gb-list');
    const submitBtn = document.getElementById('gb-submit');
    const contentInput = document.getElementById('gb-content');
    const replyBanner = document.getElementById('gb-reply-banner');
    const replyTargetText = document.getElementById('gb-reply-target');
    const cancelReplyBtn = document.getElementById('gb-cancel-reply');

    let currentParentId = null;

    // 設定 marked：開啟單次換行自動轉 <br>（符合一般留言習慣）
    if (window.marked) {
      marked.setOptions({ breaks: true, gfm: true });
    }

    // 將 Markdown 安全轉換為乾淨的 HTML
    function renderSafeMarkdown(rawText) {
      if (!window.marked || !window.DOMPurify) {
        // 若 CDN 載入失敗，退回純文字顯示確保安全
        const fallback = document.createElement('div');
        fallback.textContent = rawText;
        return fallback.innerHTML;
      }

      const rawHtml = marked.parse(rawText);
      const cleanHtml = DOMPurify.sanitize(rawHtml, {
        // 禁止圖片、內嵌框架與表單，避免版面被惡意撐爆
        FORBID_TAGS: ['img', 'iframe', 'object', 'embed', 'form', 'input', 'style'],
        FORBID_ATTR: ['style', 'onerror', 'onload']
      });

      // 讓留言內的所有外部連結預設開新分頁，並加上安全屬性
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = cleanHtml;
      tempDiv.querySelectorAll('a').forEach((a) => {
        a.target = '_blank';
        a.rel = 'noopener noreferrer nofollow';
      });
      return tempDiv.innerHTML;
    }

    function setReplyTarget(parentId, nickname) {
      currentParentId = parentId;
      replyTargetText.textContent = `正在回覆 @${nickname}`;
      replyBanner.hidden = false;
      contentInput.placeholder = `回覆 @${nickname}...（支援 Markdown）`;
      contentInput.focus();
    }

    function clearReplyTarget() {
      currentParentId = null;
      replyBanner.hidden = true;
      contentInput.placeholder = '寫下你的留言...（支援 Markdown 語法）';
    }

    cancelReplyBtn.addEventListener('click', clearReplyTarget);

    function createMessageElement(item, rootId) {
      const card = document.createElement('div');
      card.className = 'gb-item';

      const meta = document.createElement('div');
      meta.className = 'gb-meta';

      if (item.website && /^https?:\/\//i.test(item.website)) {
        const a = document.createElement('a');
        a.href = item.website;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = item.nickname;
        meta.appendChild(a);
      } else {
        const strong = document.createElement('strong');
        strong.textContent = item.nickname;
        meta.appendChild(strong);
      }

      if (item.is_admin) {
        const badge = document.createElement('span');
        badge.className = 'gb-badge';
        badge.textContent = '板主';
        meta.appendChild(badge);
      }

      const timeStr = item.time ? new Date(item.time).toLocaleString() : '剛剛';
      const timeSpan = document.createElement('span');
      timeSpan.textContent = `・ ${timeStr}`;
      meta.appendChild(timeSpan);

      const replyBtn = document.createElement('button');
      replyBtn.type = 'button';
      replyBtn.className = 'gb-reply-btn';
      replyBtn.textContent = '回覆';
      replyBtn.onclick = () => {
        setReplyTarget(rootId, item.nickname);
        if (item.id !== rootId && !contentInput.value.startsWith(`@${item.nickname}`)) {
          contentInput.value = `@${item.nickname} ` + contentInput.value;
        }
      };
      meta.appendChild(replyBtn);

      const body = document.createElement('div');
      body.className = 'gb-content';
      // 經過 DOMPurify 淨化後的 HTML 才能塞進 innerHTML
      body.innerHTML = renderSafeMarkdown(item.content);

      card.appendChild(meta);
      card.appendChild(body);
      return card;
    }

    async function loadMessages() {
      try {
        const res = await fetch(`${WORKER_URL}?slug=${encodeURIComponent(slug)}`);
        const data = await res.json();

        if (!res.ok) {
          listEl.textContent = '讀取失敗：' + (data.error || res.status);
          return;
        }

        if (!data.length) {
          listEl.innerHTML = '<p style="color:#64748b;font-size:14px;">還沒有留言，來搶頭香吧！</p>';
          return;
        }

        const rootMessages = [];
        const repliesMap = {};

        data.forEach((item) => {
          if (!item.parent_id) {
            rootMessages.push(item);
          } else {
            if (!repliesMap[item.parent_id]) repliesMap[item.parent_id] = [];
            repliesMap[item.parent_id].push(item);
          }
        });

        rootMessages.reverse();
        listEl.innerHTML = '';

        rootMessages.forEach((rootItem) => {
          const rootCard = createMessageElement(rootItem, rootItem.id);
          const childReplies = repliesMap[rootItem.id] || [];

          if (childReplies.length > 0) {
            const repliesContainer = document.createElement('div');
            repliesContainer.className = 'gb-replies';
            childReplies.forEach((replyItem) => {
              repliesContainer.appendChild(createMessageElement(replyItem, rootItem.id));
            });
            rootCard.appendChild(repliesContainer);
          }

          listEl.appendChild(rootCard);
        });
      } catch (err) {
        listEl.textContent = '網路連線失敗：' + err.message;
      }
    }

    submitBtn.addEventListener('click', async () => {
      const nickname = document.getElementById('gb-nickname').value.trim();
      const email = document.getElementById('gb-email').value.trim();
      const website = document.getElementById('gb-website').value.trim();
      const auth_token = document.getElementById('gb-auth').value.trim();
      const content = contentInput.value.trim();

      if (!nickname || !content) {
        alert('請填寫暱稱與留言內容');
        return;
      }
      if (!email && !confirm('如果填寫 Email，未來若需要更改才能確認身份。確定不填寫 Email 嗎？')) return;

      submitBtn.disabled = true;
      submitBtn.textContent = '送出中...';

      try {
        const res = await fetch(WORKER_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nickname,
            email,
            website,
            content,
            slug,
            parent_id: currentParentId,
            auth_token
          }),
        });

        const result = await res.json();
        if (!res.ok) {
          alert('送出失敗：' + (result.error || res.status));
        } else {
          contentInput.value = '';
          clearReplyTarget();
          loadMessages();
        }
      } catch (err) {
        alert('送出時發生網路錯誤：' + err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '送出留言';
      }
    });

    loadMessages();
  })();
</script>
<script>
  let og_nickname = "";
  let og_website = "";

  const emailInput = document.getElementById("gb-email");
  const nicknameInput = document.getElementById("gb-nickname");
  const websiteInput = document.getElementById("gb-website");
  const authInput = document.getElementById("gb-auth");

  emailInput.addEventListener("input", () => {
    const isOwnerEmail = emailInput.value.trim().toLowerCase() === "penguin@niugnep.idv.tw";

    if (isOwnerEmail) {
      if (!nicknameInput.disabled) {
        og_nickname = nicknameInput.value;
        og_website = websiteInput.value;
      }
      authInput.hidden = false;
      nicknameInput.disabled = true;
      nicknameInput.value = "Niugnep";
      websiteInput.disabled = true;
      websiteInput.value = "https://niugnep.idv.tw";
    } else if (nicknameInput.disabled) {
      authInput.hidden = true;
      authInput.value = "";
      nicknameInput.disabled = false;
      nicknameInput.value = og_nickname;
      websiteInput.disabled = false;
      websiteInput.value = og_website;
    }
  });
</script>

<script>
const textarea = document.getElementById('gb-content');

function autoResize() {
    textarea.style.height = 'auto'; // 先重置高度，這樣刪字時才會縮回去
    textarea.style.height = textarea.scrollHeight + 'px'; // 撐開成內容實際高度
}

textarea.addEventListener('input', autoResize);
autoResize(); // 頁面載入時如果裡面已經有預設文字，先執行一次
</script>