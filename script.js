console.log("getting point");


const screens = document.querySelectorAll(".screen");
// console.log(screens);
let activeScreenId = null;

function showScreen(id) {
  if (id === activeScreenId) return;

  screens.forEach((s) => {
    const isTarget = s.id === id;

    s.classList.toggle("active", isTarget);
    s.setAttribute("aria-hidden", String(!isTarget));
  });

  activeScreenId = id;
}

document.querySelectorAll(".plate").forEach((plate) => {
  plate.addEventListener("click", () => showScreen(plate.dataset.target));
  // console.log(plate.dataset.target);
});

document.querySelectorAll("[data-back]").forEach((btn) => {
  btn.addEventListener("click", () => showScreen("dashboard"));
});

showScreen("dashboard");

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

const greetingEl = document.getElementById("greeting");
const subgreetingEl = document.getElementById("subgreeting");

function updateClock() {
  const now = new Date();
  const hour = now.getHours();

  const greeting =
    hour < 5
      ? "Still up"
      : hour < 12
        ? "Good morning"
        : hour < 17
          ? "Good afternoon"
          : hour < 21
            ? "Good evening"
            : "Good night";
  greetingEl.textContent = greeting;

  const dateStr = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
  subgreetingEl.textContent = `${dateStr} · ${timeStr}`;

  updateDial(now);
}

 const dialTime = document.getElementById("dialTime");
const dialLabel = document.getElementById("dialLabel");
const dialProgress = document.getElementById("dialProgress");
const DIAL_CIRCUMFERENCE = 2 * Math.PI * 82;

function updateDial(now) {
  const hour = now.getHours();
  dialTime.textContent = now
    .toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\s?[AP]M/i, "");

  const label =
    hour < 5
      ? "quiet hours"
      : hour < 12
        ? "morning start"
        : hour < 17
          ? "afternoon push"
          : hour < 21
            ? "evening focus block"
            : "winding down";
  dialLabel.textContent = label;

  const secondsToday = hour * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const fraction = secondsToday / 86400;
  dialProgress.style.strokeDashoffset = String(
    DIAL_CIRCUMFERENCE * (1 - fraction),
  );
}

// now that both the clock and dial elements exist, start the clock for real
updateClock();
setInterval(updateClock, 1000 * 30); // every 30s is plenty for a clock that shows minutes

/* =======================================================   5. DYNAMIC BACKGROUND — stars at night, sun + cloud by day ======================================================= */
/* =======================================================   5. DYNAMIC BACKGROUND — stars at night, sun + cloud by day ======================================================= */

const canvas = document.getElementById("backdrop");
const ctx = canvas.getContext("2d");
let stars = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour >= 19;
  if (isNight) {
    stars = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.6,
      r: Math.random() * 1.4 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
    }));
  }
}

function drawBackdrop() {
  const hour = new Date().getHours();
  const isNight = hour < 6 || hour >= 19;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (isNight) {
    stars.forEach((s) => {
      s.twinkle += 0.02;
      const alpha = 0.4 + Math.sin(s.twinkle) * 0.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(237, 230, 214, ${alpha})`;
      ctx.fill();
    });
  } else {
    // sun
    const sunX = canvas.width - 70,
      sunY = 70;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(217, 165, 74, 0.18)";
    ctx.fill();

    
    const drift = (Date.now() / 40000) % canvas.width;
    const cloudX = 60 + drift * 0.3;
    const cloudY = 90;
    ctx.fillStyle = "rgba(140, 160, 175, 0.14)";
    [
      [0, 0, 20],
      [18, -8, 15],
      [34, 2, 16],
    ].forEach(([dx, dy, r]) => {
      ctx.beginPath();
      ctx.arc(cloudX + dx, cloudY + dy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  requestAnimationFrame(drawBackdrop);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(drawBackdrop);
setInterval(resizeCanvas, 1000 * 60 * 30);

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const SUN_PATH =
  "M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 7a5 5 0 100 10 5 5 0 000-10z";
const MOON_PATH = "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z";

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIcon.innerHTML = `<path d="${theme === "light" ? SUN_PATH : MOON_PATH}"/>`;
  saveData("theme", theme);
}
// apply saved theme immediately (already happens before first paint via the inline check in index.html-less setup)
applyTheme(loadData("theme", "dark"));

themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "light" ? "dark" : "light");
});

/* ======================================================= 7. TODO LIST ======================================================= */
/* ======================================================= 7. TODO LIST ======================================================= */
let todos = loadData("todos", []);

const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const todoEmpty = document.getElementById("todoEmpty");
const todoStatus = document.getElementById("todoStatus");

function renderTodos() {
  todoList.innerHTML = "";
  todoEmpty.style.display = todos.length ? "none" : "block";

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = todo.done ? "done" : "";
    li.innerHTML = `
      <button class="check-btn ${todo.done ? "check-active" : ""}" aria-label="Mark complete">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          ${todo.done ? '<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>' : '<circle cx="12" cy="12" r="9"/>'}
        </svg>
      </button>
      <span class="item-text">${escapeHtml(todo.text)}</span>
      <button class="important-btn ${todo.important ? "important-active" : ""}" aria-label="Mark important">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="${todo.important ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>
      </button>
      <button class="delete-btn" aria-label="Delete task">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6"/></svg>
      </button>
    `;
    li.dataset.id = todo.id;
    todoList.appendChild(li);
  });

  todoStatus.textContent = `${todos.filter((t) => !t.done).length} open tasks`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  todos.push({ id: crypto.randomUUID(), text, done: false, important: false });
  saveData("todos", todos);
  todoInput.value = "";
  renderTodos();
});

// event delegation: one listener handles every task's buttons, current and future
todoList.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const todo = todos.find((t) => t.id === li.dataset.id);
  if (!todo) return;

  if (e.target.closest(".check-btn")) todo.done = !todo.done;
  else if (e.target.closest(".important-btn")) todo.important = !todo.important;
  else if (e.target.closest(".delete-btn"))
    todos = todos.filter((t) => t.id !== todo.id);

  saveData("todos", todos);
  renderTodos();
});

renderTodos();

/* ======================================================= 8. DAILY PLANNER ======================================================= */
/* ======================================================= 8. DAILY PLANNER ======================================================= */
let plannerData = loadData("planner", {}); // { "6": "text", "7": "text", ... }
const plannerList = document.getElementById("plannerList");
const plannerStatus = document.getElementById("plannerStatus");

function renderPlanner() {
  plannerList.innerHTML = "";
  const currentHour = new Date().getHours();
  let filled = 0;

  for (let h = 6; h <= 22; h++) {
    if (plannerData[h]) filled++;
    const row = document.createElement("div");
    row.className = "slot-row" + (h === currentHour ? " current-hour" : "");
    const label =
      h === 0
        ? "12 am"
        : h < 12
          ? `${h} am`
          : h === 12
            ? "12 pm"
            : `${h - 12} pm`;
    row.innerHTML = `
      <span class="slot-time">${label}</span>
      <input class="slot-input" type="text" placeholder="Nothing planned" value="${escapeHtml(plannerData[h] || "")}" data-hour="${h}">
    `;
    plannerList.appendChild(row);
  }
  plannerStatus.textContent = `${filled} slots filled`;
}

let plannerSaveTimeout;
plannerList.addEventListener("input", (e) => {
  const input = e.target.closest(".slot-input");
  if (!input) return;
  // debounce so we save once the user pauses typing, not on every keystroke
  clearTimeout(plannerSaveTimeout);
  plannerSaveTimeout = setTimeout(() => {
    const hour = input.dataset.hour;
    const value = input.value.trim();
    if (value) plannerData[hour] = value;
    else delete plannerData[hour];
    saveData("planner", plannerData);
    plannerStatus.textContent = `${Object.keys(plannerData).length} slots filled`;
  }, 400);
});

renderPlanner();

/* ======================================================= 9. POMODORO TIMER ======================================================= */
/* ======================================================= 9. POMODORO TIMER ======================================================= */
const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;
const SESSIONS_BEFORE_LONG_BREAK = 4;

let timerSeconds = WORK_SECONDS;
let timerTotal = WORK_SECONDS;
let timerInterval = null;
let isBreak = false;
let sessionsCompleted = loadData("pomodoroSessions", 0);

const timerText = document.getElementById("timerText");
const timerRing = document.getElementById("timerRing");
const timerStartPause = document.getElementById("timerStartPause");
const timerReset = document.getElementById("timerReset");
const sessionBadge = document.getElementById("sessionBadge");
const sessionDots = document.getElementById("sessionDots");
const pomodoroStatus = document.getElementById("pomodoroStatus");
const TIMER_CIRCUMFERENCE = 2 * Math.PI * 90;

function renderSessionDots() {
  sessionDots.innerHTML = "";
  for (let i = 0; i < SESSIONS_BEFORE_LONG_BREAK; i++) {
    const dot = document.createElement("span");
    if (i < sessionsCompleted % SESSIONS_BEFORE_LONG_BREAK)
      dot.classList.add("filled");
    sessionDots.appendChild(dot);
  }
}

function renderTimer() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const secs = String(timerSeconds % 60).padStart(2, "0");
  timerText.textContent = `${mins}:${secs}`;
  timerRing.style.strokeDashoffset = String(
    TIMER_CIRCUMFERENCE * (1 - timerSeconds / timerTotal),
  );
  pomodoroStatus.textContent = timerInterval
    ? `${mins}:${secs} left`
    : "Ready to start";
}

function tick() {
  timerSeconds--;
  if (timerSeconds < 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    if (!isBreak) {
      sessionsCompleted++;
      saveData("pomodoroSessions", sessionsCompleted);
    }
    isBreak = !isBreak;
    timerTotal = isBreak ? BREAK_SECONDS : WORK_SECONDS;
    timerSeconds = timerTotal;
    sessionBadge.textContent = isBreak ? "break" : "work session";
    timerStartPause.textContent = "Start";
    renderSessionDots();
  }
  renderTimer();
}

timerStartPause.addEventListener("click", () => {
  if (timerInterval) {
    clearInterval(timerInterval); // pause: stop the interval, keep the time
    timerInterval = null;
    timerStartPause.textContent = "Start";
  } else {
    clearInterval(timerInterval); // guard: never let two intervals run at once
    timerInterval = setInterval(tick, 1000);
    timerStartPause.textContent = "Pause";
  }
  renderTimer();
});

timerReset.addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  isBreak = false;
  timerTotal = WORK_SECONDS;
  timerSeconds = WORK_SECONDS;
  sessionBadge.textContent = "work session";
  timerStartPause.textContent = "Start";
  renderTimer();
});

renderSessionDots();
renderTimer();

/* ======================================================== 10. DAILY GOALS ======================================================= */
/* ======================================================== 10. DAILY GOALS ======================================================= */
let goals = loadData("goals", []);

const goalForm = document.getElementById("goalForm");
const goalInput = document.getElementById("goalInput");
const goalList = document.getElementById("goalList");
const goalEmpty = document.getElementById("goalEmpty");
const goalProgress = document.getElementById("goalProgress");
const goalProgressFill = document.getElementById("goalProgressFill");
const goalsStatus = document.getElementById("goalsStatus");
const goalsGlanceText = document.getElementById("goalsGlanceText");

function renderGoals() {
  goalList.innerHTML = "";
  goalEmpty.style.display = goals.length ? "none" : "block";

  goals.forEach((goal) => {
    const li = document.createElement("li");
    li.className = goal.done ? "done" : "";
    li.innerHTML = `
      <button class="check-btn ${goal.done ? "check-active" : ""}" aria-label="Mark complete">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          ${goal.done ? '<path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/>' : '<circle cx="12" cy="12" r="9"/>'}
        </svg>
      </button>
      <span class="item-text">${escapeHtml(goal.text)}</span>
      <button class="delete-btn" aria-label="Delete goal">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6"/></svg>
      </button>
    `;
    li.dataset.id = goal.id;
    goalList.appendChild(li);
  });

  const doneCount = goals.filter((g) => g.done).length;
  const total = goals.length;
  goalProgress.textContent = `${doneCount} of ${total} completed`;
  goalProgressFill.style.width = total ? `${(doneCount / total) * 100}%` : "0%";
  goalsStatus.textContent = `${doneCount} of ${total} done`;
  goalsGlanceText.textContent = `${doneCount} of ${total} goals`;
}

goalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = goalInput.value.trim();
  if (!text) return;
  goals.push({ id: crypto.randomUUID(), text, done: false });
  saveData("goals", goals);
  goalInput.value = "";
  renderGoals();
});

goalList.addEventListener("click", (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const goal = goals.find((g) => g.id === li.dataset.id);
  if (!goal) return;

  if (e.target.closest(".check-btn")) goal.done = !goal.done;
  else if (e.target.closest(".delete-btn"))
    goals = goals.filter((g) => g.id !== goal.id);

  saveData("goals", goals);
  renderGoals();
});

renderGoals();

/* ======================================================= 11. WEATHER — Open-Meteo, no API key needed ======================================================= */
/* ======================================================= 11. WEATHER — Open-Meteo, no API key needed ======================================================= */
const weatherBody = document.getElementById("weatherBody");
const weatherRetry = document.getElementById("weatherRetry");
const weatherStatus = document.getElementById("weatherStatus");
const weatherGlanceText = document.getElementById("weatherGlanceText");

const WEATHER_CODES = {
  0: "clear sky",
  1: "mostly clear",
  2: "partly cloudy",
  3: "overcast",
  45: "fog",
  48: "icy fog",
  51: "light drizzle",
  61: "light rain",
  63: "rain",
  65: "heavy rain",
  71: "light snow",
  73: "snow",
  75: "heavy snow",
  80: "rain showers",
  95: "thunderstorm",
};

function fetchWeather(lat, lon) {
  weatherBody.innerHTML =
    '<p class="empty-note">Fetching current conditions…</p>';
  weatherRetry.style.display = "none";

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&temperature_unit=celsius`;

  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error("bad response");
      return res.json();
    })
    .then((data) => {
      const c = data.current;
      const condition = WEATHER_CODES[c.weather_code] || "unsettled";
      weatherBody.innerHTML = `
        <p class="weather-temp">${Math.round(c.temperature_2m)}°C</p>
        <p class="weather-condition">${condition}</p>
        <div class="weather-grid">
          <div class="weather-stat"><span class="label">humidity</span><span class="value">${c.relative_humidity_2m}%</span></div>
          <div class="weather-stat"><span class="label">wind</span><span class="value">${Math.round(c.wind_speed_10m)} km/h</span></div>
          <div class="weather-stat"><span class="label">updated</span><span class="value">${new Date(c.time).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span></div>
        </div>
      `;
      weatherStatus.textContent = `${Math.round(c.temperature_2m)}°C · ${condition}`;
      weatherGlanceText.textContent = `${Math.round(c.temperature_2m)}°C now`;
    })
    .catch(() => {
      weatherBody.innerHTML =
        '<p class="empty-note">Couldn\'t load the weather right now.</p>';
      weatherRetry.style.display = "block";
      weatherStatus.textContent = "Unavailable";
    });
}

function locateAndFetch() {
  if (!navigator.geolocation) {
    fetchWeather(51.5074, -0.1278); // fallback: London
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
    () => {
      weatherBody.innerHTML =
        '<p class="empty-note">Location access was denied. Showing London instead.</p>';
      fetchWeather(51.5074, -0.1278);
    },
    { timeout: 8000 },
  );
}

weatherRetry.addEventListener("click", locateAndFetch);
locateAndFetch();

/* =======================================================   12. MOTIVATION QUOTE — quotable.io, with an offline fallback ======================================================= */
/* =======================================================   12. MOTIVATION QUOTE — quotable.io, with an offline fallback ======================================================= */
const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");
const newQuoteBtn = document.getElementById("newQuoteBtn");

const FALLBACK_QUOTES = [
  {
    text: "The secret of getting ahead is getting started.",
    author: "Mark Twain",
  },
  {
    text: "Small daily improvements are the key to staggering long-term results.",
    author: "Anonymous",
  },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
];

// quotable.io's certificate is currently broken on their end, so we pull from
// a static, well-maintained quote list instead. Fetched once and cached in
// memory — after the first load, "new quote" just picks a random entry
// locally, so it's instant and never flaky.
let quotesCache = null;

function loadQuotes() {
  if (quotesCache) return Promise.resolve(quotesCache);
  return fetch(
    "https://cdn.jsdelivr.net/gh/JamesFT/Database-Quotes-JSON@master/quotes.json",
  )
    .then((res) => {
      if (!res.ok) throw new Error("bad response");
      return res.json();
    })
    .then((data) => {
      quotesCache = data.map((q) => ({
        text: q.quoteText.trim(),
        author: (q.quoteAuthor || "Unknown").trim(),
      }));
      return quotesCache;
    });
}

function showQuote(q) {
  quoteText.textContent = `"${q.text}"`;
  quoteAuthor.textContent = q.author;
}

function fetchQuote() {
  quoteText.textContent = "Loading a quote…";
  quoteAuthor.textContent = "";

  loadQuotes()
    .then((list) => showQuote(list[Math.floor(Math.random() * list.length)]))
    .catch(() =>
      showQuote(
        FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)],
      ),
    );
}

newQuoteBtn.addEventListener("click", fetchQuote);
fetchQuote();
