# CNKI Search / 知网文献搜索

A zero-dependency Node.js CLI tool for searching Chinese academic literature on CNKI. No authentication required.

一个零依赖的 Node.js 命令行工具，用于搜索中国知网（CNKI）学术文献。无需登录或鉴权。

## Features / 功能

- **Multiple search fields / 多种搜索字段**: Title, Author, Keyword, Abstract, Full-text, Fund, Reference, Subject
- **Source filters / 来源筛选**: CSSCI, CSCD, EI, SCI, PKU (北大核心), AMI, or no filter
- **Sort options / 排序方式**: Date, Citation count, Download count, Relevance (ascending or descending)
- **Output formats / 输出格式**: Human-readable text or JSON
- **Zero dependencies / 零依赖**: Only requires Node.js >= 18
- **No auth required / 无需鉴权**: Search is completely open

## Installation / 安装

```bash
git clone https://github.com/yixin-1024/cnki-search.git
cd cnki-search
chmod +x cnki-search.mjs
```

## Usage / 使用

```bash
node cnki-search.mjs -k "<keyword>" [options]
```

### Search Fields / 搜索字段 (`-f`)

| Code | Field / 字段 |
|------|-------------|
| `TI` | Title / 篇名 (default) |
| `AU` | Author / 作者 |
| `KY` | Keyword / 关键词 |
| `AB` | Abstract / 摘要 |
| `FT` | Full-text / 全文 |
| `FI` | Fund / 基金 |
| `RF` | Reference / 参考文献 |
| `SU` | Subject / 主题 |

### Source Filters / 来源筛选 (`-s`, comma-separated)

| Code | Source / 来源 |
|------|-------------|
| `cssci` | CSSCI (default) |
| `pku` | PKU / 北大核心 |
| `cscd` | CSCD |
| `ei` | EI |
| `all` | No filter / 不限来源 |

Multiple sources can be combined: `-s cssci,cscd`

可以组合多个来源：`-s cssci,cscd`

### Sort Options / 排序方式 (`--sort`)

| Value | Sort / 排序 |
|-------|------------|
| `date-desc` | Date descending / 时间降序 (default) |
| `date-asc` | Date ascending / 时间升序 |
| `cite-desc` | Citation descending / 被引降序 |
| `cite-asc` | Citation ascending / 被引升序 |
| `download-desc` | Download descending / 下载降序 |
| `download-asc` | Download ascending / 下载升序 |
| `relevance` | Relevance / 相关度 |

### Other Options / 其他选项

| Flag | Description / 说明 |
|------|-------------------|
| `-k, --keyword` | Search keyword (required) / 搜索关键词（必填） |
| `--mirror` | Mirror base URL, default `http://124.221.61.170:3344`; can also set `MIRROR_HOST` / `MIRROR_PORT` / 镜像地址，默认 `http://124.221.61.170:3344`，也可设置 `MIRROR_HOST` / `MIRROR_PORT` 环境变量 |
| `-n, --limit` | Max results, default 20 / 最大结果数，默认 20 |
| `-p, --page` | Starting page, default 1 / 起始页，默认 1 |
| `--json` | Output as JSON / 以 JSON 格式输出 |
| `-h, --help` | Show help / 显示帮助 |

## Examples / 示例

```bash
# Search by title in CSSCI, sorted by date (default)
# 在 CSSCI 中按篇名搜索，按时间倒序（默认）
node cnki-search.mjs -k "教师评价素养"

# Search by keyword, CSSCI + CSCD sources
# 按关键词搜索，限 CSSCI 和 CSCD
node cnki-search.mjs -k "教师评价素养" -f KY -s cssci,cscd

# Search by author, all sources, sorted by citations
# 按作者搜索，不限来源，按被引量排序
node cnki-search.mjs -k "张三" -f AU -s all --sort cite-desc

# Get 60 results as JSON
# 获取 60 条结果，JSON 格式
node cnki-search.mjs -k "人工智能教育" -n 60 --json

# Search by subject in PKU core journals, sorted by downloads
# 在北大核心中按主题搜索，按下载量排序
node cnki-search.mjs -k "课程思政" -f SU -s pku --sort download-desc
```

## Claude Code Skill / Claude Code 技能

This tool can also be used as a [Claude Code](https://claude.com/claude-code) skill. Copy the `cnki-search` directory to `~/.claude/skills/` and Claude will automatically use it when you ask to search CNKI.

本工具也可作为 [Claude Code](https://claude.com/claude-code) 技能使用。将 `cnki-search` 目录复制到 `~/.claude/skills/`，Claude 在你要求搜索知网时会自动调用。

## License / 许可

[MIT](LICENSE)
