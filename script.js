// ===== 방명록 (브라우저 localStorage에 저장) =====
// 기존 글이 그대로 보이도록 저장 키와 글 형태 {id, name, msg, ts}는 바꾸지 않습니다.
const KEY = "my-arcade-guestbook";
const COLORS = ["#ff4da6", "#22f0ff", "#3dffb5", "#b366ff", "#ffe94d", "#ff6b4a"];
const SVG_NS = "http://www.w3.org/2000/svg";

const form = document.getElementById("gbForm");
const nameEl = document.getElementById("gbName");
const msgEl = document.getElementById("gbMsg");
const listEl = document.getElementById("gbList");
const nameLenEl = document.getElementById("gbNameLen");
const lenEl = document.getElementById("gbLen");
const countEl = document.getElementById("gbCount");

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function save(entries) {
  try { localStorage.setItem(KEY, JSON.stringify(entries)); }
  catch { alert("저장 공간을 사용할 수 없어 글을 저장하지 못했어요."); }
}
function colorFor(name) {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}
function fmt(ts) {
  const d = new Date(ts);
  if (isNaN(d)) return "";
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// 고정된 아이콘 모양만 만드는 도우미 (사용자 글은 절대 여기로 들어가지 않음)
function icon(paths) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  for (const d of paths) {
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  }
  return svg;
}
const TRASH = ["M4 7h16", "M9 7V4h6v3", "M6 7l1 13h10l1-13", "M10 11v6M14 11v6"];
const CHAT = ["M4 5h16v11H9l-5 4Z", "M8 9h8M8 12h5"];

function render() {
  const entries = load();
  countEl.textContent = `${entries.length}개의 글`;
  listEl.replaceChildren();

  if (entries.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    const ico = document.createElement("span");
    ico.className = "empty-ico";
    ico.appendChild(icon(CHAT));
    const title = document.createElement("strong");
    title.textContent = "아직 남겨진 방명록이 없어요";
    const sub = document.createElement("p");
    sub.textContent = "첫 번째 방문 소감을 남겨 주세요! 🙌";
    li.append(ico, title, sub);
    listEl.appendChild(li);
    return;
  }

  for (const e of entries) {
    const name = String(e.name ?? "");
    const li = document.createElement("li");
    li.className = "gb-item";

    const dot = document.createElement("span");
    dot.className = "gb-dot";
    dot.setAttribute("aria-hidden", "true");
    dot.style.color = colorFor(name);
    dot.textContent = [...name][0] || "?";

    const content = document.createElement("div");
    content.className = "gb-content";

    const meta = document.createElement("div");
    meta.className = "gb-meta";

    const nm = document.createElement("span");
    nm.className = "gb-name";
    nm.textContent = name;

    const dt = document.createElement("time");
    dt.className = "gb-date";
    dt.textContent = fmt(e.ts);
    if (!isNaN(new Date(e.ts))) dt.dateTime = new Date(e.ts).toISOString();

    meta.append(nm, dt);

    const msg = document.createElement("p");
    msg.className = "gb-msg";
    msg.textContent = String(e.msg ?? "");

    content.append(meta, msg);

    const del = document.createElement("button");
    del.className = "gb-del";
    del.type = "button";
    del.title = "이 글 삭제";
    del.setAttribute("aria-label", `${name}님의 글 삭제`);
    del.appendChild(icon(TRASH));
    del.addEventListener("click", () => {
      if (!confirm(`'${name}'님의 글을 삭제할까요?`)) return;
      save(load().filter(x => x.id !== e.id));
      render();
    });

    li.append(dot, content, del);
    listEl.appendChild(li);
  }
}

// 글자 수 카운터
function updateCounter(input, out) {
  const n = input.value.length;
  out.textContent = n;
  out.parentElement.classList.toggle("full", n >= input.maxLength);
}
nameEl.addEventListener("input", () => updateCounter(nameEl, nameLenEl));
msgEl.addEventListener("input", () => updateCounter(msgEl, lenEl));

form.addEventListener("submit", ev => {
  ev.preventDefault();
  const name = nameEl.value.trim();
  const msg = msgEl.value.trim();
  if (!name || !msg) return;
  const entries = load();
  entries.unshift({ id: Date.now() + Math.random(), name, msg, ts: Date.now() });
  save(entries);
  msgEl.value = "";
  updateCounter(msgEl, lenEl);
  render();
});

render();

// ===== 메뉴: 현재 보고 있는 작품 카드 / 방명록 강조 =====
const navLinks = document.querySelectorAll("nav a[data-section]");
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(items => {
    for (const it of items) {
      if (it.isIntersecting) {
        navLinks.forEach(a => a.classList.toggle("active", a.dataset.section === it.target.id));
      }
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section, .card[id]").forEach(el => navObserver.observe(el));
}

// ===== 작품 카드: 화면에 들어오면 하나씩 차례로 나타나기 =====
const cardGrid = document.querySelector(".cards");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (cardGrid && "IntersectionObserver" in window && !reduceMotion) {
  cardGrid.classList.add("reveal");
  const cardObserver = new IntersectionObserver(items => {
    if (!items.some(it => it.isIntersecting)) return;
    cardGrid.querySelectorAll(".card").forEach((card, i) => {
      card.style.setProperty("--delay", `${i * 60}ms`);
      card.classList.add("shown");
    });
    cardObserver.disconnect();
  }, { threshold: 0.15 });
  cardObserver.observe(cardGrid);
}
