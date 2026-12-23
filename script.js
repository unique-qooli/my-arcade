// ===== 방명록 (브라우저 localStorage에 저장) =====
const KEY = "my-arcade-guestbook";
const COLORS = ["#ffcc4d", "#6ee7ff", "#ff6ea8", "#9dffb0", "#c6a8ff", "#ffa66e"];
const form = document.getElementById("gbForm");
const nameEl = document.getElementById("gbName");
const msgEl = document.getElementById("gbMsg");
const listEl = document.getElementById("gbList");
const lenEl = document.getElementById("gbLen");
const countEl = document.getElementById("gbCount");

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function save(entries) {
  localStorage.setItem(KEY, JSON.stringify(entries));
}
function colorFor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}
function fmt(ts) {
  const d = new Date(ts);
  const p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function render() {
  const entries = load();
  countEl.textContent = `${entries.length}개의 글`;
  listEl.innerHTML = "";
  if (entries.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "아직 글이 없어요. 첫 번째 방문 소감을 남겨 주세요! 🙌";
    listEl.appendChild(li);
    return;
  }
  for (const e of entries) {
    const li = document.createElement("li");
    li.className = "gb-item";

    const head = document.createElement("div");
    head.className = "gb-head";

    const dot = document.createElement("span");
    dot.className = "gb-dot";
    dot.style.background = colorFor(e.name);
    dot.textContent = [...e.name][0] || "?";

    const nm = document.createElement("span");
    nm.className = "gb-name";
    nm.textContent = e.name;

    const dt = document.createElement("span");
    dt.className = "gb-date";
    dt.textContent = fmt(e.ts);

    const del = document.createElement("button");
    del.className = "gb-del";
    del.type = "button";
    del.textContent = "삭제";
    del.title = "이 글 삭제";
    del.addEventListener("click", () => {
      if (!confirm(`'${e.name}'님의 글을 삭제할까요?`)) return;
      save(load().filter(x => x.id !== e.id));
      render();
    });

    head.append(dot, nm, dt, del);

    const msg = document.createElement("p");
    msg.className = "gb-msg";
    msg.textContent = e.msg;

    li.append(head, msg);
    listEl.appendChild(li);
  }
}

msgEl.addEventListener("input", () => { lenEl.textContent = msgEl.value.length; });

form.addEventListener("submit", ev => {
  ev.preventDefault();
  const name = nameEl.value.trim();
  const msg = msgEl.value.trim();
  if (!name || !msg) return;
  const entries = load();
  entries.unshift({ id: Date.now() + Math.random(), name, msg, ts: Date.now() });
  save(entries);
  msgEl.value = "";
  lenEl.textContent = "0";
  render();
});

// ===== 메뉴: 현재 보고 있는 섹션 강조 =====
const links = document.querySelectorAll('nav a[href^="#"]');
const observer = new IntersectionObserver(items => {
  for (const it of items) {
    if (it.isIntersecting) {
      links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + it.target.id));
    }
  }
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section").forEach(s => observer.observe(s));

render();

// ===== 작품 카드: 화면에 들어오면 하나씩 차례로 나타나기 =====
const cardGrid = document.querySelector(".cards");
if ("IntersectionObserver" in window) {
  cardGrid.classList.add("reveal");
  const cardObserver = new IntersectionObserver(items => {
    if (!items.some(it => it.isIntersecting)) return;
    cardGrid.querySelectorAll(".card").forEach((card, i) => {
      card.style.setProperty("--delay", `${i * 150}ms`);
      card.classList.add("shown");
    });
    cardObserver.disconnect();
  }, { threshold: 0.15 });
  cardObserver.observe(cardGrid);
}
