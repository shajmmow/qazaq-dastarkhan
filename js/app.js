// Видео-рецепты: вставьте сюда ID ролика YouTube (часть после v=) или путь к mp4-файлу в папке video/
const VIDEOS = {
  // beshbarmak: "XXXXXXXXXXX",
  // baursaki: "video/baursaki.mp4",
};

const TRADITIONS = [
  { t: "Табақ тарту: мясо для почётных гостей", b: "Бешбармак подают на большом блюде. Лучшие части раздают по старшинству: голову — самому уважаемому гостю, который затем делит её между присутствующими, жамбас (бедренную кость) — почётным гостям, рёбра — молодым. Это знак уважения к каждому за дастарханом." },
  { t: "Секреты идеального теста для жаймы", b: "Тесто для жаймы замешивают круто: на 500 г муки около 200 мл воды и яйцо. После замеса его накрывают и оставляют отдыхать 30 минут, затем раскатывают тонко и режут ромбами. Варят в бульоне, чтобы кусочки впитали аромат мяса." },
  { t: "История празднования Наурыза", b: "Наурыз отмечают 22 марта, в день весеннего равноденствия. Это праздник обновления природы и начала нового года. Главное угощение — наурыз-коже из семи компонентов; в юртах накрывают столы и приглашают всех соседей." }
];

// Реальные фото: положите файл images/dishes/<id>.jpg и добавьте <id> блюда в этот список.
// Для блюд из списка сайт возьмёт JPG вместо рисунка.
const PHOTO_DISHES = [
  "beshbarmak",
  "kuyrdak",
  "kazy",
  "baursaki",
  "shelpek",
  "kattama",
  "zhent",
  "talkan",
  "nauryz",
  "sorpa",
  "shai",
];
// Фото шагов: добавьте id блюда, когда загрузите images/steps/<id>-1.jpg, -2.jpg и т.д.
const PHOTO_STEPS = [];
const dishImg = (r) => (PHOTO_DISHES.includes(r.id) ? `images/dishes/${r.id}.jpg` : r.img);
const stepImg = (r, s, k) => (PHOTO_STEPS.includes(r.id) ? `images/steps/${r.id}-${k + 1}.jpg` : s.img);

const $ = (s) => document.querySelector(s);
let cat = "all", query = "";
let favs = [];
try { favs = JSON.parse(localStorage.getItem("favs") || "[]"); } catch (e) {}
const saveFavs = () => { try { localStorage.setItem("favs", JSON.stringify(favs)); } catch (e) {} };

const norm = (s) => s.toLowerCase().replace(/ё/g, "е");
function matches(r) {
  if (cat !== "all" && r.cat !== cat) return false;
  if (!query) return true;
  const q = norm(query);
  return norm(r.ru + " " + r.kk).includes(q) || r.ing.some((i) => norm(i.n).includes(q));
}

function card(r) {
  const on = favs.includes(r.id);
  return `<article class="card"><img src="${dishImg(r)}" alt="${r.ru}" loading="lazy">
  <div class="card-b">
  <h3>${r.ru}</h3><p class="kk">${r.kk}</p>
  <div class="meta"><span>⏱ ${r.time}</span><span>📊 ${r.diff}</span><span>🔥 ${r.kcal} ккал/100 г</span></div>
  <div class="card-a"><button class="btn" data-open="${r.id}">Открыть рецепт</button>
  <button class="heart ${on ? "on" : ""}" data-fav="${r.id}" aria-pressed="${on}">${on ? "♥" : "♡"} В избранное</button></div></div></article>`;
}

function render() {
  const list = RECIPES.filter(matches);
  $("#grid").innerHTML = list.map(card).join("");
  $("#empty").hidden = list.length > 0;
  const fl = RECIPES.filter((r) => favs.includes(r.id));
  $("#favGrid").innerHTML = fl.map(card).join("");
  $("#favEmpty").hidden = fl.length > 0;
  $("#favCount").textContent = favs.length;
  const cats = { all: "Все блюда", ...CATEGORIES };
  $("#filters").innerHTML = Object.entries(cats).map(([k, v]) => `<button class="chip ${cat === k ? "on" : ""}" data-cat="${k}">${v}</button>`).join("");
}

// ---------- Калькулятор ----------
function fmt(q, u) {
  if (u === "г" && q >= 1000) return `${+(q / 1000).toFixed(2)} кг`;
  if (u === "мл" && q >= 1000) return `${+(q / 1000).toFixed(2)} л`;
  const n = u === "шт" ? +q.toFixed(1) : +q.toFixed(2);
  return `${n} ${u}`;
}
let cur = null, servings = BASE_SERVINGS;
function updateCalc() {
  $("#srv").textContent = `${servings} ${servings % 10 === 1 && servings !== 11 ? "порция" : (servings % 10 >= 2 && servings % 10 <= 4 && (servings < 12 || servings > 14)) ? "порции" : "порций"}`;
  cur.ing.forEach((i, k) => { $("#q" + k).textContent = fmt((i.q * servings) / BASE_SERVINGS, i.u); });
}
function videoBlock(r) {
  const v = VIDEOS[r.id];
  if (v && /\.mp4$/i.test(v)) return `<video controls preload="none" src="${v}"></video>`;
  if (v) return `<iframe src="https://www.youtube.com/embed/${v}" allowfullscreen loading="lazy" title="Видео-рецепт"></iframe>`;
  const q = encodeURIComponent("рецепт " + r.ru);
  return `<div class="ph">Видео-рецепт: <a href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">смотреть на YouTube</a></div>`;
}
function openRecipe(id) {
  cur = RECIPES.find((r) => r.id === id); servings = BASE_SERVINGS;
  $("#modalBody").innerHTML = `<h2 id="mTitle">${cur.ru} <small class="kk">· ${cur.kk}</small></h2>
  <div class="meta"><span>⏱ ${cur.time}</span><span>📊 ${cur.diff}</span><span>🔥 ${cur.kcal} ккал/100 г</span></div>
  <img class="m-img" src="${dishImg(cur)}" alt="${cur.ru}">
  <h3>История блюда</h3><p class="hist">${cur.hist}</p>
  <h3>Ингредиенты</h3>
  <div class="calc"><button id="minus" aria-label="Меньше порций">−</button><output id="srv"></output><button id="plus" aria-label="Больше порций">+</button></div>
  <ul class="ings">${cur.ing.map((i, k) => `<li><input type="checkbox" id="c${k}"><label for="c${k}"><span>${i.n}</span></label><b class="q" id="q${k}"></b></li>`).join("")}</ul>
  <h3>Пошаговая инструкция</h3>
  ${cur.steps.map((s, k) => `<div class="step"><img src="${stepImg(cur, s, k)}" alt="Шаг ${k + 1}" loading="lazy"><div><h4>${k + 1}. ${s.t}</h4><p>${s.d}</p></div></div>`).join("")}
  <h3>Видео-рецепт</h3><div class="video">${videoBlock(cur)}</div>
  <p><button class="heart ${favs.includes(id) ? "on" : ""}" data-fav="${id}">${favs.includes(id) ? "♥" : "♡"} В избранное</button></p>`;
  updateCalc();
  $("#modal").hidden = false; document.body.style.overflow = "hidden";
  $("#modal").scrollTop = 0;
}
function closeModal() { $("#modal").hidden = true; document.body.style.overflow = ""; }

function toggleFav(id) {
  favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
  saveFavs(); render();
  document.querySelectorAll(`#modalBody [data-fav="${id}"]`).forEach((b) => {
    const on = favs.includes(id); b.classList.toggle("on", on); b.textContent = (on ? "♥" : "♡") + " В избранное";
  });
}

// ---------- События ----------
document.addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.open) openRecipe(t.dataset.open);
  else if (t.dataset.fav) toggleFav(t.dataset.fav);
  else if (t.dataset.cat) { cat = t.dataset.cat; render(); }
  else if (t.id === "close" || t.id === "modal") closeModal();
  else if (t.id === "minus") { if (servings > 1) { servings--; updateCalc(); } }
  else if (t.id === "plus") { if (servings < 50) { servings++; updateCalc(); } }
  else if (t.dataset.tab) showTab(+t.dataset.tab);
  else if (t.id === "favBtn") { location.hash = "#favorites"; }
  else if (t.closest("#nav")) {
    $("#nav").classList.remove("open");
  }
});
document.addEventListener("change", (e) => {
  if (e.target.matches(".ings input")) e.target.closest("li").classList.toggle("done", e.target.checked);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
$("#burger").onclick = () => $("#nav").classList.toggle("open");
$("#search").addEventListener("input", (e) => {
  query = e.target.value.trim(); render();
  if (query) $("#catalog").scrollIntoView();
});

function showTab(i) {
  $("#tabs").innerHTML = TRADITIONS.map((x, k) => `<button class="chip ${k === i ? "on" : ""}" data-tab="${k}">${x.t}</button>`).join("");
  $("#tabBody").innerHTML = `<h3>${TRADITIONS[i].t}</h3><p>${TRADITIONS[i].b}</p>`;
}
showTab(0); render();
