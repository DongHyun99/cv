/*
 * content/*.md 를 읽어서 페이지를 만든다.
 * 각 항목은 "## 제목" + "- key: value" 줄들로 쓰고, date 기준 최신순으로 자동 정렬된다.
 * 형식은 README.md 참고.
 */

// 섹션 순서와 사용하는 파일. 순서를 바꾸거나 줄을 지우면 페이지에도 그대로 반영된다.
const SECTIONS = [
  { id: "news", title: "News", file: "news.md", render: renderNews },
  { id: "publications", title: "Publications", file: "publications.md", render: renderPubs, detail: renderPubDetails },
  { id: "patents", title: "Patents", file: "patents.md", render: renderPatents },
  { id: "research", title: "Research Projects", file: "research.md", render: renderResearch },
  { id: "experience", title: "Experience", file: "experience.md", render: renderTimeline },
  { id: "education", title: "Education", file: "education.md", render: renderTimeline },
  { id: "domestic", title: "Domestic Publications", file: "domestic.md", render: renderDomestic },
  { id: "awards", title: "Awards", file: "awards.md", render: renderAwards },
];

// 논문 썸네일 자동 탐색 확장자 (앞에서부터 시도)
const THUMB_EXT = ["png", "jpg", "jpeg", "webp", "pdf"];

// PDF 썸네일을 그릴 때만 불러오는 pdf.js
const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs";
const PDFJS_WORKER = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";

// 논문 항목에서 버튼으로 보여줄 링크 키 (이 순서대로 표시)
const PUB_LINKS = ["paper", "arxiv", "pdf", "code", "project", "slides", "poster", "video", "bibtex"];

const PROFILE_LINKS = [
  ["email", "Email", "mail"], ["scholar", "Scholar", "cap"], ["alphaxiv", "alphaXiv", "alpha"], ["github", "GitHub", "github"],
  ["linkedin", "LinkedIn", "in"], ["twitter", "X", "x"], ["cv", "CV", "doc"],
];
const ICON = {
  mail: '<path d="M3 6h18v12H3z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="2"/>',
  cap: '<path d="M12 4 1 9.5l11 5.5 11-5.5z"/><path d="M5 12.5V17c2 2 12 2 14 0v-4.5l-7 3.5z"/>',
  alpha: '<text x="12" y="18.5" text-anchor="middle" font-family="Georgia, serif" font-size="21" font-weight="700">α</text>',
  github: '<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-1.97c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/>',
  in: '<rect x="2" y="2" width="20" height="20" rx="4"/><path d="M7 10v7M7 7v.01M11 17v-7M11 13c0-2 1.2-3 2.8-3S16.5 11 16.5 13v4" style="stroke:var(--bg)" stroke-width="2" fill="none"/>',
  x: '<path d="M4 4l16 16M20 4 4 20" stroke="currentColor" stroke-width="2.4"/>',
  doc: '<path d="M6 2h9l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 12h7M9 16h7" stroke="currentColor" stroke-width="2"/>',
};

/* ---------- 마크다운 파싱 ---------- */

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// 한 줄 안의 **굵게**, *기울임*, `코드`, [링크](url)
function inline(s) {
  return esc(s || "")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*(?=\S)(.+?)(?<=\S)\*(?!\w)/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`);
}

const BULLET = "\u0000";  // 본문 안의 "- 항목" 줄 표시

// 본문: 일반 문단은 <p>, 연속된 "- 항목" 줄은 <ul>
function renderBody(body) {
  let html = "", list = [];
  const flushList = () => { if (list.length) { html += `<ul>${list.map(x => `<li>${inline(x)}</li>`).join("")}</ul>`; list = []; } };
  for (const b of body) {
    if (b.startsWith(BULLET)) list.push(b.slice(1));
    else { flushList(); html += `<p>${inline(b)}</p>`; }
  }
  flushList();
  return html;
}

// "# 제목", "## 항목", "- key: value", "- 글머리표", 일반 문단, <!-- 주석 --> 을 읽는다.
function parse(md) {
  const doc = { title: "", fields: {}, body: [], entries: [] };
  let cur = doc, para = [], inComment = false;
  const flush = () => { if (para.length) { cur.body.push(para.join(" ")); para = []; } };
  for (const raw of md.replace(/\r/g, "").split("\n")) {
    let line = raw.trim();
    if (inComment) { if (line.includes("-->")) inComment = false; continue; }
    if (line.startsWith("<!--")) { if (!line.includes("-->")) inComment = true; continue; }
    let m;
    if ((m = line.match(/^#\s+(.*)/)) && cur === doc && !doc.entries.length) { flush(); doc.title = m[1]; }
    else if ((m = line.match(/^##\s+(.*)/))) { flush(); cur = { title: m[1], fields: {}, body: [], order: doc.entries.length }; doc.entries.push(cur); }
    // key 는 한 단어(date, venue, abstract …). "Error analysis shows …: …" 같은 문장 글머리표는 본문으로 남는다
    else if ((m = line.match(/^[-*]\s+([A-Za-z]\w*)\s*:\s+(.*)$/))) { flush(); cur.fields[m[1].toLowerCase()] = m[2].trim(); }
    else if ((m = line.match(/^[-*]\s+(.*)/))) { flush(); cur.body.push(BULLET + m[1]); }
    else if (!line) flush();
    else para.push(line);
  }
  flush();
  return doc;
}

/* ---------- 날짜 ---------- */

// "2026-09", "2026.9", "2026/09/15", "2026" → 정렬용 "2026-09-15"
function dateKey(s) {
  const m = String(s || "").match(/(\d{4})(?:\D+(\d{1,2}))?(?:\D+(\d{1,2}))?/);
  if (!m) return "";
  return [m[1], (m[2] || "0").padStart(2, "0"), (m[3] || "0").padStart(2, "0")].join("-");
}
function dateLabel(s) {
  const k = dateKey(s);
  if (!k) return "";
  const [y, mo] = k.split("-");
  return mo === "00" ? y : `${y}.${mo}`;
}
// 최신순. 날짜가 없는 항목은 파일에 적은 순서대로 맨 뒤에.
const byDate = entries => [...entries].sort((a, b) => {
  const x = dateKey(a.fields.date), y = dateKey(b.fields.date);
  if (x && y && x !== y) return x < y ? 1 : -1;
  if (!x !== !y) return x ? -1 : 1;
  return a.order - b.order;
});
const when = e => e.fields.period ? inline(e.fields.period) : dateLabel(e.fields.date);
const desc = e => e.body.length ? `<div class="desc">${renderBody(e.body)}</div>` : "";

// 배지 색: 아는 단어는 정해진 색, 처음 보는 단어는 이름으로 색을 골라 항상 같은 색이 나온다.
const TAG_COLORS = [
  [/^if\s*[\d.]+$/, ["#e3eef6", "#2c5b75"]],          // 임팩트 팩터: IF1.2, IF 4.5 …
  [/^q[1-4]$/, ["#edf3e3", "#4f6b22"]],                // 저널 분위: Q1–Q4
  [/\b(sci|scie|ssci|scopus|kci)\b/, ["#f1ece4", "#7a5c33"]], // 색인 종류
  [/best|award|grant|prize|honou?r/, ["#fdf1dc", "#a8650a"]],
  [/journal/, ["#f1eafe", "#6d3fc4"]],
  [/conference/, ["#ffedd5", "#c2410c"]],
  [/oral/, ["#fde8e8", "#c0392b"]],
  [/spotlight|highlight/, ["#fff3d6", "#b7791f"]],
  [/poster/, ["#e0f4f1", "#137a6b"]],
  [/preprint|arxiv|under review|submitted/, ["#efeff1", "#6b6b74"]],
  [/position|join|intern/, ["#e2f5ec", "#1e7a55"]],
  [/talk|invited|keynote/, ["#f1eafe", "#6d3fc4"]],
  [/workshop/, ["#e8eafd", "#4049c4"]],
  [/paper|accept|publication/, ["#e8effd", "#2563eb"]],
];
const TAG_PALETTE = [["#fde7f1", "#b4235f"], ["#e0f2fe", "#0369a1"], ["#ecfccb", "#4d7c0f"], ["#fef3c7", "#a16207"],
  ["#ede9fe", "#6d28d9"], ["#ffedd5", "#c2410c"], ["#ccfbf1", "#0f766e"], ["#f3e8ff", "#9333ea"]];
function tagStyle(t) {
  const k = t.toLowerCase();
  let c = TAG_COLORS.find(([re]) => re.test(k))?.[1];
  if (!c) { let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; c = TAG_PALETTE[h % TAG_PALETTE.length]; }
  return `style="--b:${c[0]};--f:${c[1]}"`;
}
const badge = (t, cls = "bd") => t ? `<span class="${cls}" ${tagStyle(t)}>${esc(t)}</span>` : "";

/* ---------- 섹션 렌더러 ---------- */

function renderProfile(doc) {
  const f = doc.fields;
  const name = doc.title || "Your Name";
  const photo = f.photo
    ? `<img class="photo" src="${esc(f.photo)}" alt="${esc(name)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'photo',textContent:'PHOTO'}))">`
    : `<div class="photo">PHOTO</div>`;
  const links = PROFILE_LINKS.filter(([k]) => f[k]).map(([k, label, ic]) => {
    const href = k === "email" && !f[k].startsWith("mailto:") ? "mailto:" + f[k] : f[k];
    return `<a href="${esc(href)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[ic]}</svg>${label}</a>`;
  }).join("");
  return `<section id="about"><div class="hero">${photo}<div>
      <h1>${inline(name)}${f.native ? `<span class="nn" lang="ko">${esc(f.native)}</span>` : ""}</h1>
      ${f.keywords ? `<div class="kw">${inline(f.keywords)}</div>` : ""}
      <div class="sub">${[f.position, f.affiliation].filter(Boolean).map(inline).join(" · ")}</div>
      <div class="links">${links}</div></div></div>
    <div class="bio">${doc.body.map(p => `<p>${inline(p)}</p>`).join("")}</div>
    ${f.stats ? `<p class="stats">${inline(f.stats)}</p>` : ""}</section>`;
}

function renderNews(doc) {
  return `<table>${byDate(doc.entries).map(e =>
    `<tr><td>${when(e)}</td><td><div class="nw">${badge(e.fields.type)}<div>${newsTitle(e)}${desc(e)}</div></div></td></tr>`).join("")}</table>`;
}

// venue 를 적은 소식은 제목 안의 그 글자(**굵게** 포함)를 Publications 의 학회·저널명과 같은 색으로
function newsTitle(e) {
  const html = inline(e.title), v = e.fields.venue;
  if (!v) return html;
  const name = esc(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.replace(new RegExp(`(?:<strong>)?${name}(?:</strong>)?`), `<strong class="vn">${esc(v)}</strong>`);
}

// 저자 이름 바로 뒤의 *, †, ‡ (공동 1저자·교신저자 표시)는 위첨자로
const authors = s => inline(s || "").replace(/(<\/strong>|[^\s,*†‡])([*†‡]+)(?=,|$)/g, "$1<sup>$2</sup>");

const topicsOf = p => [...new Set((p.fields.topic || "").split(",").map(t => t.trim()).filter(Boolean))];

function renderPubs(doc) {
  const pubs = byDate(doc.entries);
  // 필터 버튼: 논문 수가 많은 주제부터, 같으면 알파벳순
  const count = new Map();
  for (const p of pubs) for (const t of topicsOf(p)) count.set(t, (count.get(t) || 0) + 1);
  const topics = [...count.keys()].sort((a, b) => count.get(b) - count.get(a) || a.localeCompare(b));
  const filters = topics.length
    ? `<div class="filters"><button class="on" data-f="">All</button>${topics.map(t => `<button data-f="${esc(t)}">${esc(t)}</button>`).join("")}</div>`
    : "";
  let html = filters, year = null;
  for (const p of pubs) {
    const f = p.fields, s = pubSlug(p);
    const y = dateKey(f.date).slice(0, 4) || "Other";
    if (y !== year) { year = y; html += `<div class="year" data-year="${y}">${y}</div>`; }
    // 썸네일과 제목을 누르면 논문 상세 화면(#pub-<slug>)으로
    const thumb = imgBox("a", "th", `href="#pub-${s}"`, pubImages(f, false), (f.short || "").trim());
    html += `<div class="pub" id="p-${s}" data-year="${y}" data-topic="${esc(topicsOf(p).join("|"))}">${thumb}<div>
      <h3><a href="#pub-${s}">${inline(p.title)}</a></h3>${pubMeta(p)}</div></div>`;
  }
  return html;
}

// 논문 상세 화면: 평소에는 숨겨 두고, 주소가 #pub-<slug> 일 때만 이것 하나만 보여 준다(main() 의 route)
function renderPubDetails(doc) {
  return byDate(doc.entries).map(p => {
    const f = p.fields, s = pubSlug(p);
    const fig = pubImages(f, true);
    return `<article class="pubd" id="pub-${s}" hidden>
      <a class="back" href="#p-${s}">← Publications</a>
      <h1>${inline(p.title)}</h1>${pubMeta(p)}
      ${fig.length ? imgBox("figure", "pfig", "", fig, "") : ""}
      ${f.abstract ? `<h2>Abstract</h2><p class="abs">${inline(f.abstract)}</p>` : ""}</article>`;
  }).join("");
}

const pubSlug = p => (p.fields.short || p.title).toLowerCase().replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");

// 그림 후보 경로. 썸네일: thumb → images/pubs/<short 그대로 또는 소문자-하이픈>.(png|jpg|jpeg|webp|pdf)
// 상세 화면(big): figure → thumb → 같은 이름의 PDF 먼저(크게 그려도 선명하니까), 그다음 이미지
function pubImages(f, big) {
  const own = big && f.figure || f.thumb;
  if (own) return BUILD.exists ? [own].filter(BUILD.exists) : [own];
  const slug = (f.short || "").trim();
  const names = [...new Set([slug, slug.toLowerCase().replace(/[^\w]+/g, "-").replace(/^-|-$/g, "")])].filter(Boolean);
  const exts = big ? ["pdf", ...THUMB_EXT.filter(x => x !== "pdf")] : THUMB_EXT;
  const cands = exts.flatMap(x => names.map(n => `images/pubs/${n}.${x}`));
  // 빌드 때는 실제 있는 파일만 남긴다
  return BUILD.exists ? cands.filter(BUILD.exists) : cands;
}

// 그림 칸. 빌드 때 찾은 첫 후보가 이미지면 <img> 를 바로 넣고,
// 아니면 브라우저가 data-src 후보를 차례로 시도한다(PDF는 첫 페이지를 그림). 다 실패하면 label 글자.
function imgBox(tag, cls, attrs, cands, label) {
  const open = `<${tag} class="${cls}"${attrs ? " " + attrs : ""}`;
  return BUILD.exists && cands[0] && !/\.pdf$/i.test(cands[0])
    ? `${open}><img src="${esc(encodeURI(cands[0]))}" alt="${esc(label)}"></${tag}>`
    : `${open}${cands.length ? ` data-src="${esc(cands.map(encodeURI).join("|"))}"` : ""}>${esc(label)}</${tag}>`;
}

// 저자 · 학회+태그 · 한 줄 요약 · 링크 버튼 · BibTeX. 목록과 상세 화면이 같이 쓴다.
function pubMeta(p) {
  const f = p.fields;
  // bibtex 가 .bib 파일이면 새 탭 대신 항목 아래에 펼쳐 보여주고 복사 버튼을 단다
  const bib = /\.bib$/i.test(f.bibtex || "") ? f.bibtex : "";
  // 링크 대신 soon 이라고 적은 것들은 누를 수 없는 "coming soon" 버튼 하나로 모아 표시
  const isSoon = k => /^(coming )?soon$/i.test(f[k].trim());
  const soon = PUB_LINKS.filter(k => f[k] && isSoon(k));
  const btns = PUB_LINKS.filter(k => f[k] && !isSoon(k)).map(k => k === "bibtex" && bib
    ? `<button type="button" data-bib="${esc(encodeURI(bib))}">bibtex</button>`
    : `<a href="${esc(f[k])}" target="_blank" rel="noopener">${k}</a>`).join("")
    + (soon.length ? `<span class="soon" title="${esc(soon.join(", "))}: coming soon">coming soon</span>` : "");
  const tags = (f.tag || "").split(",").map(t => t.trim()).filter(Boolean);
  return `<div class="au">${authors(f.authors)}${f.note ? `<span class="an">${inline(f.note)}</span>` : ""}</div>
      <div class="ven">${inline(f.venue || "")}${tags.map(t => badge(t, "hl")).join("")}</div>${desc(p)}
      ${btns ? `<div class="act">${btns}</div>` : ""}
      ${bib ? bibBox(bib) : ""}`;
}

// 빌드 때는 .bib 내용을 미리 넣어 둔다(크롤러도 읽을 수 있게). 브라우저에서는 처음 펼칠 때 불러온다.
function bibBox(path) {
  const text = BUILD.read ? BUILD.read(path) : null;
  return `<div class="bibbox" hidden${text != null ? ` data-loaded="1"` : ""}><pre>${text != null ? esc(text.trim()) : ""}</pre><button type="button" class="copy">Copy</button></div>`;
}

const MAX_RESEARCH_TAGS = 2;  // Research 카드에 보이는 태그 수

// YouTube 주소(watch?v=, youtu.be/, shorts/, embed/)에서 영상 ID
const youtubeId = u => (String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/) || [])[1];

// 과제당 그림 하나: image 만 있으면 그림, video 가 있으면 썸네일(image 또는 YouTube 썸네일) + 재생 버튼으로 영상 링크
function researchMedia(f, title) {
  const alt = esc(f.caption || title.replace(/[*`]/g, ""));
  const yt = f.video && youtubeId(f.video);
  const src = f.image ? encodeURI(f.image) : yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : "";
  if (!src) return "";
  const img = `<img src="${esc(src)}" alt="${alt}" loading="lazy">`;
  const media = f.video
    ? `<a class="rv" href="${esc(f.video)}" target="_blank" rel="noopener" aria-label="Watch video: ${alt}">${img}<span class="play"></span></a>`
    : img;
  return `<figure class="rf">${media}${f.caption ? `<figcaption>${inline(f.caption)}</figcaption>` : ""}</figure>`;
}

// 한 줄에 한 과제: 왼쪽 기간·기관 | 오른쪽 제목 · 태그 · 설명 · 성과
function renderResearch(doc) {
  return `<div class="rl">${byDate(doc.entries).map(e => {
    const f = e.fields;
    const tags = (f.tag || "").split(",").map(t => t.trim()).filter(Boolean).slice(0, MAX_RESEARCH_TAGS).map(t => `<span class="rt">${esc(t)}</span>`).join("");
    const side = [f.period && `<span class="rp">${inline(f.period)}</span>`, f.org && `<span class="ro">${inline(f.org)}</span>`].filter(Boolean).join("");
    return `<article class="rc">
      <div class="rs">${side}</div>
      <div class="rm"><h3>${inline(e.title)}</h3>${f.focus ? `<div class="rfc">${inline(f.focus)}</div>` : ""}${tags ? `<div class="rh">${tags}</div>` : ""}
      <div class="rb">${renderBody(e.body)}</div>
      ${researchMedia(f, e.title)}
      ${f.metric ? `<div class="met"><span>Output</span>${inline(f.metric)}</div>` : ""}</div></article>`;
  }).join("")}</div>`;
}

// 특허: 날짜 | 국가 배지 + 제목, 아래에 출원번호 · 상태
function renderPatents(doc) {
  return `<table>${byDate(doc.entries).map(e => {
    const f = e.fields;
    const sub = [f.number && `Application No. ${inline(f.number)}`, f.status && inline(f.status)].filter(Boolean).join(" · ");
    return `<tr><td>${when(e)}</td><td>${badge(f.office, "bd pt")}${inline(e.title)}${sub ? `<br><span class="mut">${sub}</span>` : ""}${desc(e)}</td></tr>`;
  }).join("")}</table>`;
}

// experience / education 공용: 기간 | 제목 + role/degree + 설명
function renderTimeline(doc) {
  return `<table>${byDate(doc.entries).map(e => {
    const sub = e.fields.role || e.fields.degree;
    return `<tr><td>${when(e)}</td><td><b>${inline(e.title)}</b>${sub ? `<br><span class="mut">${inline(sub)}</span>` : ""}${desc(e)}</td></tr>`;
  }).join("")}</table>`;
}

// 국내 논문: 연도 | 제목, 아래에 저자 · 학회명 (썸네일·버튼 없이 짧게)
function renderDomestic(doc) {
  return `<table>${byDate(doc.entries).map(e => {
    const f = e.fields;
    const sub = [f.authors && authors(f.authors), f.venue && `<em>${inline(f.venue)}</em>`].filter(Boolean).join(" · ");
    return `<tr><td>${when(e)}</td><td>${inline(e.title)}${sub ? `<br><span class="mut">${sub}</span>` : ""}${desc(e)}</td></tr>`;
  }).join("")}</table>`;
}

function renderAwards(doc) {
  return `<table>${byDate(doc.entries).map(e => `<tr><td>${when(e)}</td><td>${inline(e.title)}${desc(e)}</td></tr>`).join("")}</table>`;
}

/* ---------- PDF 썸네일 ---------- */

let pdfjs;
// PDF 첫 페이지를 썸네일 폭에 맞춰 그려서 이미지 URL로 돌려준다. 파일이 없으면 reject.
async function pdfThumb(src, width) {
  const res = await fetch(src);
  if (!res.ok) throw new Error(src);
  if (!pdfjs) {
    pdfjs = await import(PDFJS);
    pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  }
  const pdf = await pdfjs.getDocument({ data: await res.arrayBuffer() }).promise;
  const page = await pdf.getPage(1);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: Math.max(1, (width || 150) * 2 * devicePixelRatio / base.width) });
  const canvas = document.createElement("canvas");
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  return canvas.toDataURL("image/png");
}

/* ---------- 조립 ---------- */

// 빌드 스크립트(scripts/build.js)가 채우는 파일 접근 함수. 브라우저에서는 비어 있다.
const BUILD = { exists: null, read: null };

// profile + 섹션 문서들 → 페이지 HTML. 브라우저와 빌드가 같이 쓴다.
function renderPage(profile, docs) {
  const shown = SECTIONS.map((s, i) => ({ ...s, doc: docs[i] })).filter(s => s.doc && s.doc.entries.length);
  const content = (profile ? renderProfile(profile) : "") +
    shown.map(s => `<section id="${s.id}"><h2>${s.title}</h2>${s.render(s.doc)}</section>`).join("") +
    shown.map(s => s.detail ? s.detail(s.doc) : "").join("") +
    `<footer>© ${new Date().getFullYear()} ${inline(profile?.title || "")}</footer>`;
  const nav = [{ id: "about", title: "About" }, ...shown].map(s => `<a href="#${s.id}">${s.title}</a>`).join("");
  return { title: profile?.title || "Your Name", content, nav };
}

async function load(file) {
  const r = await fetch("content/" + file, { cache: "no-cache" });
  if (!r.ok) return null;
  return parse(await r.text());
}

async function main() {
  // 다크/라이트 전환. 초기값은 index.html <head> 에서 정한다
  document.getElementById("theme")?.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  });

  const root = document.getElementById("content");
  // 배포본은 빌드 때 내용이 이미 들어 있다. 로컬 미리보기는 여기서 md 를 읽어 그린다.
  if (!root.dataset.prerendered) {
    let profile, docs;
    try {
      [profile, ...docs] = await Promise.all([load("profile.md"), ...SECTIONS.map(s => load(s.file))]);
    } catch (e) {
      root.innerHTML = `<p class="error">content/*.md 파일을 불러오지 못했어요. 파일을 직접 열지 말고 웹 서버로 열어 주세요:<br><code>python3 -m http.server 8000</code></p>`;
      return;
    }
    const page = renderPage(profile, docs);
    document.title = page.title;
    root.innerHTML = page.content;
    document.getElementById("toc").innerHTML = page.nav;
    document.getElementById("mnav").innerHTML = page.nav;
  }

  // 그림 칸: 후보 경로를 차례로 시도해서 처음 열리는 이미지(또는 PDF 첫 페이지)로 교체.
  // 상세 화면 그림은 숨겨져 있어서, 열 때(route) 그 폭에 맞춰 불러온다. 다 실패하면 상세 그림 칸은 없앤다.
  const loadImg = el => {
    const list = el.dataset.src.split("|").filter(Boolean);
    el.removeAttribute("data-src");
    const show = src => { const img = new Image(); img.alt = el.textContent; img.src = src; el.replaceChildren(img); };
    const next = () => {
      const src = list.shift();
      if (!src) { if (el.classList.contains("pfig")) el.remove(); return; }
      if (/\.pdf$/i.test(src)) { pdfThumb(src, el.clientWidth).then(show, next); return; }
      const img = new Image();
      img.onload = () => show(src);
      img.onerror = next;
      img.src = src;
    };
    next();
  };
  root.querySelectorAll(".th[data-src]").forEach(loadImg);

  // 논문 필터: 해당 주제만 보이고, 비게 된 연도 제목은 숨김
  root.querySelectorAll(".filters button").forEach(b => b.onclick = () => {
    root.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b));
    const f = b.dataset.f;
    root.querySelectorAll(".pub").forEach(p => p.hidden = !!f && !p.dataset.topic.split("|").includes(f));
    root.querySelectorAll(".year").forEach(y => {
      y.hidden = ![...root.querySelectorAll(`.pub[data-year="${y.dataset.year}"]`)].some(p => !p.hidden);
    });
  });

  // BibTeX: 처음 누를 때 파일을 불러오고, 누를 때마다 펼침/접힘
  root.querySelectorAll("[data-bib]").forEach(b => b.onclick = async () => {
    const box = b.closest(".pub, .pubd").querySelector(".bibbox");
    const pre = box.querySelector("pre");
    if (!box.dataset.loaded) {
      const r = await fetch(b.dataset.bib).catch(() => null);
      pre.textContent = r?.ok ? (await r.text()).trim() : "BibTeX file not found.";
      box.dataset.loaded = "1";
    }
    box.hidden = !box.hidden;
    b.classList.toggle("on", !box.hidden);
  });
  root.querySelectorAll(".bibbox .copy").forEach(c => c.onclick = () => {
    const pre = c.previousElementSibling;
    navigator.clipboard.writeText(pre.textContent)
      .then(() => { c.textContent = "Copied"; setTimeout(() => c.textContent = "Copy", 1500); })
      .catch(() => getSelection().selectAllChildren(pre));
  });

  // 목차: 지금 보고 있는 섹션 표시
  const links = [...document.querySelectorAll("#toc a")];
  const spy = () => {
    if (root.querySelector(".pubd:not([hidden])")) {
      links.forEach(a => a.classList.toggle("on", a.hash === "#publications"));
      return;
    }
    let k = 0;
    links.forEach((a, i) => { const s = document.getElementById(a.hash.slice(1)); if (s && s.getBoundingClientRect().top < 120) k = i; });
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) k = links.length - 1;
    links.forEach((a, i) => a.classList.toggle("on", i === k));
  };
  addEventListener("scroll", spy, { passive: true });

  // 주소가 #pub-<slug> 이면 그 논문 상세 화면만, 아니면 본래 페이지를 보여 주고 해당 위치로 스크롤.
  // 뒤로 가기로 돌아오면 보던 위치를 되찾는다.
  const siteTitle = document.title;
  let listY = 0;
  const route = () => {
    const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const detail = target && target.classList.contains("pubd") ? target : null;
    const wasList = !root.querySelector(".pubd:not([hidden])");
    if (detail && wasList) listY = scrollY;
    for (const el of root.children) el.hidden = detail ? el !== detail && el.tagName !== "FOOTER" : el.classList.contains("pubd");
    if (detail) {
      detail.querySelectorAll(".pfig[data-src]").forEach(loadImg);
      document.title = `${detail.querySelector("h1").textContent} — ${siteTitle}`;
      scrollTo(0, 0);
    } else {
      document.title = siteTitle;
      if (target) target.scrollIntoView();
      else if (!wasList) scrollTo(0, listY);
    }
    spy();
  };
  addEventListener("hashchange", route);
  route();
}

if (typeof module !== "undefined") module.exports = { SECTIONS, BUILD, parse, renderPage };
else main();
