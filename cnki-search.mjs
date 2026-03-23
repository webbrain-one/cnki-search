#!/usr/bin/env node
/**
 * CNKI Literature Search Tool
 *
 * Search Chinese academic literature on CNKI mirror (no auth required).
 * Supports multiple search fields, source filters, and sort options.
 *
 * Usage:
 *   node cnki-search.mjs -k "教师评价素养"
 *   node cnki-search.mjs -k "教师评价素养" --field KY --source cssci --sort cite-desc
 *   node cnki-search.mjs -k "张三" --field AU --source all --sort date-desc -n 50
 */

import http from "http";
import { URLSearchParams } from "url";

// ── Constants ────────────────────────────────────────────────────────────────

const MIRROR_HOST = "124.221.61.170";
const MIRROR_PORT = 3344;
const MIRROR_ORIGIN = `http://${MIRROR_HOST}:${MIRROR_PORT}`;
const SEARCH_PATH = "/kns8s/brief/grid";

const DEFAULT_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36";

const PRODUCT_STR =
  "YSTT4HG0,LSTPFY1C,RMJLXHZ3,JQIRZIYA,JUP3MUPD,1UR4K4HZ,BPBAFJ5S,R79MZMCB,MPMFIG1A,EMRPGLPA,J708GVCE,ML4DRIDX,WQ0UVIAA,NB3BWEHK,XVLO76FD,HR1YT1Z9,BLZOG7CK,PWFIRAGL,NN3FJMUV,NLBO1Z6R,";
const KUAKU_CODE =
  "YSTT4HG0,LSTPFY1C,JUP3MUPD,MPMFIG1A,EMRPGLPA,WQ0UVIAA,BLZOG7CK,PWFIRAGL,NN3FJMUV,NLBO1Z6R";

// ── Search field mapping ─────────────────────────────────────────────────────

const FIELD_MAP = {
  TI: { code: "TI", label: "篇名" },
  AU: { code: "AU", label: "作者" },
  KY: { code: "KY", label: "关键词" },
  AB: { code: "AB", label: "摘要" },
  FT: { code: "FT", label: "全文" },
  FI: { code: "FI", label: "基金" },
  RF: { code: "RF", label: "参考文献" },
  SU: { code: "SU", label: "主题" },
};

// ── Source filter mapping ────────────────────────────────────────────────────

const SOURCE_FILTERS = {
  cssci:  { key: "P0209", title: "CSSCI", value: "P0209" },
  pku:    { key: "P0202", title: "北大核心", value: "P0202" },
  cscd:   { key: "P0201", title: "CSCD",  value: "P0201" },
  ei:     { key: "P0210", title: "EI",    value: "P0210" },
};

// ── Sort mapping ─────────────────────────────────────────────────────────────

const SORT_MAP = {
  "date-desc":     { field: "PT",  type: "DESC" },
  "date-asc":      { field: "PT",  type: "ASC"  },
  "cite-desc":     { field: "FFD", type: "DESC" },
  "cite-asc":      { field: "FFD", type: "ASC"  },
  "download-desc": { field: "FDL", type: "DESC" },
  "download-asc":  { field: "FDL", type: "ASC"  },
  "relevance":     { field: "",    type: "DESC" },
};

// ── HTTP Helper ──────────────────────────────────────────────────────────────

function httpRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = http.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || 80,
        path: parsed.pathname + parsed.search,
        method: options.method || "GET",
        headers: { "User-Agent": DEFAULT_UA, ...options.headers },
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const body = Buffer.concat(chunks);
          resolve({ status: res.statusCode, headers: res.headers, text: () => body.toString("utf8") });
        });
      }
    );
    req.on("error", reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

// ── Search Body Builder ──────────────────────────────────────────────────────

function buildSearchBody(keyword, {
  field = "TI",
  sources = ["cssci"],
  sort = "date-desc",
  page = 1,
  pageSize = 20,
} = {}) {
  const fieldInfo = FIELD_MAP[field] || FIELD_MAP.TI;
  const sortInfo = SORT_MAP[sort] || SORT_MAP["date-desc"];

  // Build source filter children
  const sourceChildren = [];
  if (!sources.includes("all")) {
    for (const src of sources) {
      const f = SOURCE_FILTERS[src];
      if (f) {
        sourceChildren.push({
          Key: "LYBSM", Title: "", Logic: 0,
          Items: [{ Key: f.key, Title: f.title, Logic: 1, Field: "LYBSM", Operator: "DEFAULT", Value: f.value, Value2: "", Name: "LYBSM", ExtendType: 0 }],
          ChildItems: [],
        });
      }
    }
  }

  const qGroups = [{
    Key: "Subject", Title: "", Logic: 0,
    Items: [{ Field: fieldInfo.code, Value: keyword, Operator: "TOPRANK", Logic: 0, Title: fieldInfo.label }],
    ChildItems: [],
  }];

  if (sourceChildren.length > 0) {
    qGroups.push({
      Key: "SCDBGroup", Title: "", Logic: 0, Items: [],
      ChildItems: sourceChildren,
    });
  }

  const queryJson = JSON.stringify({
    Platform: "", Resource: "CROSSDB", Classid: "WD0FTY92",
    Products: "CJFQ,CAPJ,CJTL,CDFD,CMFD,CPFD,IPFD,CPVD,CCND,WBFD,SCSF,SCHF,SCSD,SNAD,CCJD,CJFN,CCVD",
    QNode: { QGroup: qGroups },
    ExScope: 1, SearchType: 2, Rlang: "CHINESE", KuaKuCode: KUAKU_CODE, Expands: {}, SearchFrom: 2,
  });

  const asideLabel = `${fieldInfo.label}：${keyword}`;

  return new URLSearchParams({
    boolSearch: "true", QueryJson: queryJson, pageNum: String(page), pageSize: String(pageSize),
    dstyle: "listmode", boolSortSearch: "true", productStr: PRODUCT_STR,
    aside: asideLabel, searchFrom: "资源范围：总库", subject: "",
    turnpage: "8Kf6r96aVUubfe4hUZXU-w!!", language: "", uniplatform: "",
    CurPage: String(page), sortField: sortInfo.field, sortType: sortInfo.type,
  }).toString();
}

// ── HTML Parser ──────────────────────────────────────────────────────────────

function parseSearchResults(html) {
  const articles = [];
  const totalMatch = html.match(/<em>([\d,]+)<\/em>/);
  const total = totalMatch ? parseInt(totalMatch[1].replace(/,/g, "")) : 0;
  const rows = html.split(/<tr>/g).slice(2);
  for (const row of rows) {
    const titleMatch = row.match(/class="fz14"[^>]*>(.+?)<\/a>/s);
    if (!titleMatch) continue;
    const title = titleMatch[1].replace(/<[^>]+>/g, "").trim();
    const hrefMatch = row.match(/class="fz14"[^>]*href="([^"]*)"/);
    const abstractUrl = hrefMatch ? hrefMatch[1].replace(/&amp;/g, "&") : "";
    const vMatch = abstractUrl.match(/abstract\?v=(.+)$/);
    const articleV = vMatch ? vMatch[1] : "";
    const fileidMatch = row.match(/data-filename="([^"]+)"/);
    const dbnameMatch = row.match(/data-dbname="([^"]+)"/);
    const fileid = fileidMatch ? fileidMatch[1] : "";
    const dbname = dbnameMatch ? dbnameMatch[1] : "";
    const dateMatch = row.match(/class="date">([^<]+)</);
    const date = dateMatch ? dateMatch[1].trim() : "";
    const authorMatch = row.match(/class='author'>(.*?)<\/td>/s);
    const author = authorMatch ? authorMatch[1].replace(/<[^>]+>/g, "").trim() : "";
    const sourceMatch = row.match(/class="source">(.*?)<\/td>/s);
    const source = sourceMatch ? sourceMatch[1].replace(/<[^>]+>/g, "").trim() : "";
    const quoteMatch = row.match(/class="quoteCnt"[^>]*>(\d+)<\/a>/);
    const quoteCount = quoteMatch ? parseInt(quoteMatch[1]) : 0;
    const downloadMatch = row.match(/class="downloadCnt"[^>]*>(\d+)<\/a>/);
    const downloadCount = downloadMatch ? parseInt(downloadMatch[1]) : 0;
    const dataTypeMatch = row.match(/class="data">\s*<span>([^<]+)<\/span>/);
    const dataType = dataTypeMatch ? dataTypeMatch[1].trim() : "";
    const resourceMatch = row.match(/data-resource="([^"]+)"/);
    const resource = resourceMatch ? resourceMatch[1] : "";

    articles.push({ title, author, source, date, fileid, dbname, articleV, quoteCount, downloadCount, dataType, resource });
  }
  return { total, articles };
}

// ── Search Function ──────────────────────────────────────────────────────────

async function search(keyword, options = {}) {
  const { page = 1, pageSize = 20 } = options;
  const body = buildSearchBody(keyword, { ...options, page, pageSize });
  const res = await httpRequest(`${MIRROR_ORIGIN}${SEARCH_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      Accept: "*/*", Origin: MIRROR_ORIGIN, "X-Requested-With": "XMLHttpRequest",
      Cookie: "drlang=both; SID_kns_new=kns15018108",
    },
    body,
  });
  return parseSearchResults(res.text());
}

// ── CLI ──────────────────────────────────────────────────────────────────────

function printHelp() {
  console.log(`
CNKI Literature Search Tool (No Auth Required)

Usage:
  cnki-search.mjs --keyword <keyword> [options]

Search Fields (-f, --field):
  TI  篇名 (default)    AU  作者       KY  关键词
  AB  摘要               FT  全文       FI  基金
  RF  参考文献           SU  主题

Source Filters (-s, --source, comma-separated):
  cssci  CSSCI (default)   pku    北大核心
  cscd   CSCD              ei     EI
  all    不限来源

Sort Options (--sort):
  date-desc (default)   date-asc       cite-desc
  cite-asc              download-desc  download-asc
  relevance

Other Options:
  -k, --keyword <str>   Search keyword (required)
  -f, --field <code>    Search field (default: TI)
  -s, --source <list>   Source filters, comma-separated (default: cssci)
  --sort <mode>         Sort mode (default: date-desc)
  -n, --limit <n>       Max results to fetch (default: 20)
  -p, --page <n>        Starting page (default: 1)
  --json                Output as JSON
  -h, --help            Show this help

Examples:
  # Search by title, CSSCI, date descending (default)
  cnki-search.mjs -k "教师评价素养"

  # Search by keyword, multiple source filters
  cnki-search.mjs -k "教师评价素养" -f KY -s cssci,cscd

  # Search by author, all sources, sorted by citation count
  cnki-search.mjs -k "张三" -f AU -s all --sort cite-desc

  # Get up to 60 results as JSON
  cnki-search.mjs -k "人工智能教育" -n 60 --json
`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    keyword: "", field: "TI", sources: ["cssci"], sort: "date-desc",
    limit: 20, page: 1, json: false,
  };
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--keyword": case "-k": opts.keyword = args[++i]; break;
      case "--field": case "-f": opts.field = (args[++i] || "").toUpperCase(); break;
      case "--source": case "-s": opts.sources = (args[++i] || "").split(",").map(s => s.trim().toLowerCase()); break;
      case "--sort": opts.sort = args[++i]; break;
      case "--limit": case "-n": opts.limit = parseInt(args[++i]); break;
      case "--page": case "-p": opts.page = parseInt(args[++i]); break;
      case "--json": opts.json = true; break;
      case "--help": case "-h": printHelp(); process.exit(0);
    }
  }
  return opts;
}

function formatResults(articles, total, opts) {
  const lines = [];
  lines.push(`# CNKI Search Results`);
  lines.push(`# Query: ${opts.keyword} | Field: ${FIELD_MAP[opts.field]?.label || opts.field} | Source: ${opts.sources.join(",")} | Sort: ${opts.sort}`);
  lines.push(`# Total: ${total} | Showing: ${articles.length}\n`);
  articles.forEach((a, i) => {
    lines.push(`${i + 1}. ${a.title}`);
    lines.push(`   Author: ${a.author || "N/A"} | Source: ${a.source || "N/A"} | Date: ${a.date}`);
    lines.push(`   Cited: ${a.quoteCount} | Downloads: ${a.downloadCount} | Type: ${a.dataType || "N/A"} | Resource: ${a.resource || "N/A"}`);
    lines.push(`   FileID: ${a.fileid} | DB: ${a.dbname}`);
    lines.push("");
  });
  return lines.join("\n");
}

async function main() {
  const opts = parseArgs();
  if (!opts.keyword) { console.error("Error: --keyword is required."); process.exit(1); }
  if (!FIELD_MAP[opts.field]) {
    console.error(`Error: unknown field "${opts.field}". Valid: ${Object.keys(FIELD_MAP).join(", ")}`);
    process.exit(1);
  }
  if (!opts.sources.includes("all")) {
    for (const s of opts.sources) {
      if (!SOURCE_FILTERS[s]) {
        console.error(`Error: unknown source "${s}". Valid: ${Object.keys(SOURCE_FILTERS).join(", ")}, all`);
        process.exit(1);
      }
    }
  }
  if (!SORT_MAP[opts.sort]) {
    console.error(`Error: unknown sort "${opts.sort}". Valid: ${Object.keys(SORT_MAP).join(", ")}`);
    process.exit(1);
  }

  const allArticles = [];
  const totalPages = Math.ceil(opts.limit / 20);

  for (let page = opts.page; page < opts.page + totalPages; page++) {
    if (allArticles.length >= opts.limit) break;
    process.stderr.write(`Searching CNKI for "${opts.keyword}" (page ${page})...\n`);
    const { total, articles } = await search(opts.keyword, {
      field: opts.field, sources: opts.sources, sort: opts.sort,
      page, pageSize: 20,
    });
    if (page === opts.page) process.stderr.write(`Found ${total} total results.\n`);
    allArticles.push(...articles);
    if (articles.length < 20) break;
  }

  const trimmed = allArticles.slice(0, opts.limit);

  if (trimmed.length === 0) {
    console.error("No results found.");
    process.exit(1);
  }

  if (opts.json) {
    console.log(JSON.stringify({ total: allArticles.length, query: { keyword: opts.keyword, field: opts.field, sources: opts.sources, sort: opts.sort }, articles: trimmed }, null, 2));
  } else {
    console.log(formatResults(trimmed, allArticles.length >= opts.limit ? `${opts.limit}+` : allArticles.length, opts));
  }
}

main().catch((err) => { console.error(`Error: ${err.message}`); process.exit(1); });
