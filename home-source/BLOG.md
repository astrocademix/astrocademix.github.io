# 在 AstroCademiX 发布分享

在 `home-source/src/content/blog/` 下新建 Markdown 文件。建议用小写英文和连字符命名，例如 `first-note.md` 对应 `/home/blog/first-note/`。

复制以下模板，把日期改成实际发布日期。正文从二级标题开始，页面会自动显示文章标题。

```markdown
---
title: "文章标题"
description: "用一两句话介绍这篇文章。"
pubDate: 2026-12-12
authors: ["作者姓名"]
tags: ["研究笔记"]
draft: true
---

## 想分享的问题

在这里写正文。
```

- `title`、`description` 和 `pubDate` 必填。多人署名时按顺序填写 `authors`，例如 `["作者一", "作者二"]`。
- 在 `home-source/` 运行 `npm run dev`。把 `draft` 改为 `false` 后，可在本地的 `/home/blog/` 预览。保留 `true` 会隐藏列表项与文章页，但公开仓库中的原文件仍可见。
- 发布时保留 `draft: false` 或删掉该字段，将文章合并到 `main`。部署完成后，博客按 `pubDate` 从新到旧排列。未来日期不会延迟发布。
