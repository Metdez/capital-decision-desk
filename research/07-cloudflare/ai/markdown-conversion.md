---
title: Workers AI toMarkdown (document to Markdown) and related conversion features
type: concept
domain: platform
confidence: HIGH
sources:
  - https://developers.cloudflare.com/workers-ai/features/markdown-conversion/
  - https://developers.cloudflare.com/workers-ai/features/markdown-conversion/supported-formats/
  - https://developers.cloudflare.com/workers-ai/features/markdown-conversion/how-it-works/
  - https://developers.cloudflare.com/workers-ai/features/markdown-conversion/conversion-options/
  - https://developers.cloudflare.com/browser-run/quick-actions/markdown-endpoint/
related:
  - ./ai-search.md
  - ./models.md
  - ./workers-ai.md
  - ./browser-run-for-ai.md
  - ./README.md
  - ../../01-data/bridges/docs/ocr-needs.md
updated: 2026-12-05
---

# toMarkdown (PDF to Markdown?)

`env.AI.toMarkdown(files, {conversionOptions})` or `POST /accounts/{id}/ai/tomarkdown` (multipart) converts documents to Markdown ([overview](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/)).

## Supported formats ([formats](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/supported-formats/))

PDF; images (jpeg, jpg, png, webp, svg, gif, bmp); HTML/HTM; XML; Excel (xlsx, xlsm, xlsb, xls, et) and docx; ODS/ODT; CSV; Apple Numbers.

## Does it handle PDFs? Yes for digital PDFs. Not for scans (as documented).

From "how it works" ([source](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/how-it-works/)):

- PDF: extract metadata (can be disabled with `pdf.metadata=false`), parse each page in sequence, try to get a `StructTree` (tagged PDF, ISO 14289) and build semantic Markdown from it; **if there is no StructTree, extract the page text "as-is"**. No OCR or layout model is described, so a scanned (image-only) PDF would return little or no text (inference from the doc; not tested).
- Images: resized to at most 1280x720, run through an object-detection model (`@cf/facebook/detr-resnet-50`), then described by `@cf/google/gemma-4-26b-a4b-it` using a prompt that includes detected objects. This yields a caption-style description, not a faithful transcription of page text. `descriptionLanguage` option (en, it, de, es, fr, pt), best effort.
- HTML: strips script/style, extracts meta and JSON-LD, `cssSelector` and `hostname` options.
- Pricing: free for most formats; images incur Workers AI usage for the two models above ([pricing note](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/)).
- Output `format: markdown|text`.

## What to do for scanned inspection reports

1. If a PDF has a text layer, `toMarkdown` is a free first pass.
2. If not, use **AI Search with OCR** for retrieval ([ai-search.md](./ai-search.md)) and/or render pages to images and send them to a **vision LLM** (Grok vision, gemma-4, qwen3.8) or **Clairic** for typed extraction ([models.md](./models.md)). Rendering PDF pages to PNG is not provided by Workers AI; options are a container Sandbox or a client-side pdf.js step (design note, unverified).

## Adjacent conversion features

- **Browser Run `/markdown`** renders a dynamic page in a real browser, then converts ([markdown endpoint](https://developers.cloudflare.com/browser-run/quick-actions/markdown-endpoint/)); see [browser-run-for-ai.md](./browser-run-for-ai.md).
- **Markdown for Agents:** real-time conversion for Cloudflare zones via content negotiation (`Accept: text/markdown`); the docs sites themselves serve `index.md` this way ([overview](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/)).

## Open questions

- Actual `toMarkdown` output on one of our scanned PDFs (empty string vs garbage)?
- Per-file size limit for `toMarkdown` (AI Search says 4 MiB for PDFs without OCR; the binding docs not read).
- Whether the `/ai/tomarkdown` endpoint now applies OCR to image-only PDF pages (docs silent).
