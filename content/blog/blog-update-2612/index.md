---
title: 2026 年底部落格更新日誌
date: 2026-12-05
---
這禮拜段考結束後都在折騰自己的網站。

那就來整理一下部落格的更新吧！

## 全新主題
雖然這主題我是段考當天製作的。

我用這個主題取代了之前的 Hextra，因為我不是 Hextra 開發者，不知道改哪裡。

在有技術的前提下，自製主題可以讓你完全掌握專案，要修改是比較方便的。當然前提是有時間有技術。

比如，這個主題我一口氣加了四種色彩（[Catppuccin](https://catppuccin.com/) 那套），以及一大堆動畫。

![](Screenshot_20261205_212749.png)

當然肝也是真的pwp

## 文章串
我把文章串成了一堆，一直往下滑就能一直看，最多十篇。

![](Screenshot_20261205_213829.png)

可以像是在滑 Threads 一樣滑文章。

## 烘培雞
對，我直接將烘培雞整合到部落格了，這就是為啥改名叫小窩了。

![](Screenshot_20261205_212900.png)

底下又給我塞了一堆便當盒

![](Screenshot_20261205_214547.png)

不過...

這畫風，這排版，這設計...

真的沒人覺得似曾相識嗎？

![](Screenshot_20261205_214642.png)

## 留言區
這次我自製留言區啦！（好啦其實是純 vibe coding）

後端放在另一個倉庫，前端嵌入在網站裡。

架構是拿 Cloudflare Worker 當中介，由 Worker 對 Supabase 資料庫做 CRUD；欄位是模仿 Artalk（[JN](https://blog.giveanornot.com/) 那一套），架構參考了 [Leaf](https://blog.新葉喵.com/) 的設計，不過他的資料庫是 KV，我想取代 Giscus，所以沒有用 KV；還有就是我的架構沒有 honeypot，而且我也不會做。

如果輸入我的 Email，會要求輸入密碼。輸入密碼之後就會顯示為板主。

我在考慮加上一個「會員」機制，有需要的可以寄信找我要，或是額外寫登入機制啥的。

（還沒做！還沒做！先別找我要！）

## 歷年文章
這次是直接抄了 [Wiwi](https://wiwi.blog) 的，把標籤跟歷年文章塞在一個頁面，非常好用。

不過我這幾個連排版都一樣，明目張膽啊！

![](Screenshot_20261205_220515.png)

## 跑馬燈
取自[龍女](https://blog.nudoragon.com)的設計，她在上面塞了個跑馬燈，甚至來了一句「聽說有個跑馬燈是很帥的一件事情？」

我也放了awa

然後不知道放什麼，那就恭喜龍女錄取吧！

## 誰來我家
趕工寫出來的，不過也不難，貼一下就好了。

記得去留個言！

（網址自己找）

## 銘謝
這部份就是本次重構的{{< ruby text="借鑒" tip="受害" >}} 名單了。
* 全新主題 - [Catppuccin](https://catppuccin.com/)、[Hextra](https://imfing.github.io/hextra/)（動力來源，TailwindCSS 的主題改不動啊）
* 文章串 - [Wiwi.Blog](https://wiwi.blog)
* 烘培雞 - [SamHacker](https://samhacker.xyz)
* 留言區 - [ArtalkJS](https://artalk.js.org/)、[Leaf](https://blog.新葉喵.com/)
* 歷年文章 - [Wiwi.Blog](https://wiwi.blog)
* 跑馬燈 - [小透明龍女](https://blog.nudoragon.com/)
* 誰來我家 - [小透明龍女](https://blog.nudoragon.com/)、[JN](https://blog.giveanornot.com)、[Wiwi.Love](https://wiwi.love)、[Tommy](https://calke.bearblog.dev)
* 勞力 - [Gemini](https://gemini.google.com)、[Codex / ChatGPT](https://chatgpt.com)、[GitHub Copilot](https://github.com/features/copilot)

就這樣。