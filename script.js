// ===== 방명록 (브라우저 localStorage에 저장) =====
// 저장 키와 글 모양 {id, name, msg, ts}는 예전 버전과 같아서 기존 글이 그대로 보여요.
const KEY = "my-arcade-guestbook";
// 프로필 동그라미 색 (진한 브라운 글자와 대비 4.5:1 이상인 밝은 따뜻한 색)
const COLORS = ["#ffd36e", "#ffc4a3", "#a6c3a0", "#f4a259", "#f7b7a3", "#e9d8a6"];
const form = document.getElementById("gbForm");
const nameEl = document.getElementById("gbName");
const msgEl = document.getElementById("gbMsg");
const listEl = document.getElementById("gbList");
const lenEl = document.getElementById("gbLen");
const nameLenEl = document.getElementById("gbNameLen");
const countEl = document.getElementById("gbCount");

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function save(entries) {
  localStorage.setItem(KEY, JSON.stringify(entries));
}
function colorFor(name) {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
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
  listEl.replaceChildren();
  if (entries.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "아직 글이 없어요. 첫 번째 방문 소감을 남겨 주세요! 🙌";
    listEl.appendChild(li);
    return;
  }
  for (const e of entries) {
    const name = String(e.name ?? "");
    const li = document.createElement("li");
    li.className = "gb-item";

    const head = document.createElement("div");
    head.className = "gb-head";

    const dot = document.createElement("span");
    dot.className = "gb-dot";
    dot.setAttribute("aria-hidden", "true");
    dot.style.background = colorFor(name);
    dot.textContent = [...name][0] || "?";

    const nm = document.createElement("span");
    nm.className = "gb-name";
    nm.textContent = name;

    const dt = document.createElement("time");
    dt.className = "gb-date";
    if (!Number.isNaN(new Date(e.ts).getTime())) dt.dateTime = new Date(e.ts).toISOString();
    dt.textContent = fmt(e.ts);

    const del = document.createElement("button");
    del.className = "gb-del";
    del.type = "button";
    del.textContent = "삭제";
    del.title = "이 글 삭제";
    del.setAttribute("aria-label", `${name}님의 글 삭제`);
    del.addEventListener("click", () => {
      if (!confirm(`'${name}'님의 글을 삭제할까요?`)) return;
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

// 글자 수 표시 (한도의 90% 넘으면 강조)
function bindCounter(input, out, max) {
  const update = () => {
    const n = input.value.length;
    out.textContent = n;
    out.parentElement.classList.toggle("near", n >= max * 0.9);
  };
  input.addEventListener("input", update);
  update();
  return update;
}
const updateMsgCount = bindCounter(msgEl, lenEl, 200);
const updateNameCount = bindCounter(nameEl, nameLenEl, 20);

form.addEventListener("submit", ev => {
  ev.preventDefault();
  const name = nameEl.value.trim();
  const msg = msgEl.value.trim();
  if (!name || !msg) return;
  const entries = load();
  entries.unshift({ id: Date.now() + Math.random(), name, msg, ts: Date.now() });
  save(entries);
  msgEl.value = "";
  updateMsgCount();
  updateNameCount();
  render();
});

// ===== 메뉴: 현재 보고 있는 섹션 강조 =====
const links = document.querySelectorAll('nav a[href^="#"]');
const observer = new IntersectionObserver(items => {
  for (const it of items) {
    if (it.isIntersecting) {
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + it.target.id;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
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
