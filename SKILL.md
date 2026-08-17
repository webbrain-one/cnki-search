---
name: cnki-search
description: Use when searching Chinese academic literature on CNKI (知网). Triggers on keywords like 知网搜索, CNKI search, 论文搜索, 文献检索, 学术搜索. No authentication required.
---

# CNKI Literature Search (No Auth Required)

## Overview

Search Chinese academic literature on CNKI via a public mirror. Supports multiple search fields, source filters (CSSCI, CSCD, EI, PKU), and sort options. Returns title, author, source, date, citation count, download count, data type, and resource type. **No login or authentication needed.**

## Usage

```bash
node ~/.claude/skills/cnki-search/cnki-search.mjs -k "<keyword>" [options]
```

### Search Fields (`-f`)

| Code | Field |
|------|-------|
| TI | 篇名 (default) |
| AU | 作者 |
| KY | 关键词 |
| AB | 摘要 |
| FT | 全文 |
| FI | 基金 |
| RF | 参考文献 |
| SU | 主题 |

### Source Filters (`-s`, comma-separated)

| Code | Source |
|------|--------|
| cssci | CSSCI (default) |
| pku | 北大核心 |
| cscd | CSCD |
| ei | EI |
| all | 不限来源 |

### Sort Options (`--sort`)

| Value | Sort |
|-------|------|
| date-desc | 发表时间降序 (default) |
| date-asc | 发表时间升序 |
| cite-desc | 被引量降序 |
| cite-asc | 被引量升序 |
| download-desc | 下载量降序 |
| download-asc | 下载量升序 |
| relevance | 相关度 |

### Other Options

| Flag | Description |
|------|-------------|
| `-k, --keyword` | Search keyword (required) |
| `--mirror` | Mirror base URL, default `http://124.221.61.170:3344`; can also set `MIRROR_HOST` / `MIRROR_PORT` |
| `-n, --limit` | Max results (default: 20) |
| `-p, --page` | Starting page (default: 1) |
| `--json` | Output as JSON |

## Examples

```bash
# Default: title search, CSSCI, date descending
node ~/.claude/skills/cnki-search/cnki-search.mjs -k "教师评价素养"

# Search by keyword field, CSSCI + CSCD sources
node ~/.claude/skills/cnki-search/cnki-search.mjs -k "教师评价素养" -f KY -s cssci,cscd

# Search by author, all sources, sort by citation
node ~/.claude/skills/cnki-search/cnki-search.mjs -k "张三" -f AU -s all --sort cite-desc

# 60 results as JSON
node ~/.claude/skills/cnki-search/cnki-search.mjs -k "人工智能教育" -n 60 --json

# Subject search, 北大核心, sort by downloads
node ~/.claude/skills/cnki-search/cnki-search.mjs -k "课程思政" -f SU -s pku --sort download-desc
```

## From Claude Code

When the user asks to search CNKI, run the script directly via Bash. Parse the output and present results in a readable format. Use `--json` for structured data when further processing is needed.

## Key Details

| Component | Detail |
|-----------|--------|
| Auth | **None required** |
| Search mirror | `http://124.221.61.170:3344` POST /kns8s/brief/grid |
| Dependencies | Node.js >= 18, zero npm dependencies |
| Rate limit | None observed for search |
