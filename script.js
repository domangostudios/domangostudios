/* ============================================================
   Do Mango Studios — tiny bit of JavaScript, no libraries.
   ============================================================ */

// Current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile navigation menu
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// ---------- Countdown to December 18, 2026 at 6:00 PM EST ----------
// EST = UTC-5, so this is 23:00 UTC on December 18.
const launchDate = new Date("2026-12-18T18:00:00-05:00").getTime();
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMins = document.getElementById("cd-mins");
const cdSecs = document.getElementById("cd-secs");
const cdNote = document.getElementById("countdownNote");

function updateCountdown() {
  const timeLeft = launchDate - Date.now();

  if (timeLeft <= 0) {
    cdDays.textContent = cdHours.textContent = cdMins.textContent = cdSecs.textContent = "00";
    cdNote.textContent = "The wait is over — the new game is here!";
    return false; // stops the timer
  }

  const seconds = Math.floor(timeLeft / 1000) % 60;
  const minutes = Math.floor(timeLeft / 1000 / 60) % 60;
  const hours = Math.floor(timeLeft / 1000 / 60 / 60) % 24;
  const days = Math.floor(timeLeft / 1000 / 60 / 60 / 24);

  cdDays.textContent = String(days).padStart(2, "0");
  cdHours.textContent = String(hours).padStart(2, "0");
  cdMins.textContent = String(minutes).padStart(2, "0");
  cdSecs.textContent = String(seconds).padStart(2, "0");
  return true;
}

if (updateCountdown()) {
  const countdownTimer = setInterval(() => {
    if (!updateCountdown()) clearInterval(countdownTimer);
  }, 1000);
}

// Scroll-reveal animation for major blocks
const revealTargets = document.querySelectorAll(
  ".section-head, .coming-soon, .about-grid > *, .team-card, .contact-inner"
);

if ("IntersectionObserver" in window) {
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = `${(index % 4) * 80}ms`;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach((el) => observer.observe(el));
}

// Highlight the active nav link as you scroll
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".main-nav a[href^='#']");

const highlightNav = () => {
  let current = "";
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 120) current = section.id;
  });
  navLinks.forEach((link) => {
    link.style.color = link.getAttribute("href") === `#${current}`
      ? "var(--mango)"
      : "";
  });
};

window.addEventListener("scroll", highlightNav, { passive: true });
highlightNav();

/* ============================================================
   Accounts, news & Mango Assistant
   ------------------------------------------------------------
   This is a browser-only demo: accounts, news and chat are saved
   in localStorage, so they live in this one browser only and the
   passwords are hashed with a simple (NOT cryptographic) hash.
   To make this a real public site, move the data + login checks
   to a server/database and send the password over HTTPS.
   ============================================================ */

const KEY = {
  accounts: "dmAccounts",
  session: "dmSession",
  news: "dmNews",
  chat: "dmChat",
  dm: "dmMemberMessages"
};
const ADMIN_NAME = "Mango";
const DEMO_ADMIN_PASSWORD = "OH6767MANGOAPPLEMANGO"; // demo only — change this on a real backend
const DEMO_ADMIN_PIN = "164030"; // secret PIN for the admin account

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    toast("This browser blocked saving data.");
  }
}
function hash(pw) {
  let h = 2166136261;
  for (let i = 0; i < pw.length; i++) {
    h ^= pw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}
function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}
function formatStamp(ts) {
  const d = new Date(ts);
  const day = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(d);
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(d);
  return `${day} · ${time}`;
}

let toastTimer;
function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}

// ---------- Seed data (only on first visit) ----------
if (!load(KEY.accounts, null)) {
  store(KEY.accounts, [{
    username: ADMIN_NAME,
    email: "hello@domangostudios.com",
    pass: hash(DEMO_ADMIN_PASSWORD),
    pin: hash(DEMO_ADMIN_PIN),
    role: "admin",
    joinedAt: Date.now()
  }]);
}
// One-time migration for browsers that already had the older admin account.
if (!localStorage.getItem("dmAdminPinMigrated")) {
  const accounts = load(KEY.accounts, []);
  const admin = accounts.find((a) => a.username.toLowerCase() === ADMIN_NAME.toLowerCase());
  if (admin) {
    admin.pass = hash(DEMO_ADMIN_PASSWORD);
    admin.pin = hash(DEMO_ADMIN_PIN);
    store(KEY.accounts, accounts);
  }
  localStorage.setItem("dmAdminPinMigrated", "1");
}
if (!load(KEY.news, null)) {
  store(KEY.news, [
    {
      id: "seed-1",
      title: "Welcome to the news page!",
      body: "This is where Do Mango Studios posts updates, sneak peeks and release news. Every announcement shows who wrote it and the exact day and time it went up.",
      author: ADMIN_NAME, role: "admin", pinned: true,
      postedAt: Date.now() - 1000 * 60 * 60 * 72
    },
    {
      id: "seed-2",
      title: "New game drops December 18",
      body: "Our brand-new Roblox experience launches December 18 at 6:00 PM EST. Get your friends together — more details are coming soon! 🥭",
      author: ADMIN_NAME, role: "admin", pinned: false,
      postedAt: Date.now() - 1000 * 60 * 60 * 24
    }
  ]);
}
if (!load(KEY.chat, null)) store(KEY.chat, []);

let session = load(KEY.session, null);
if (session) {
  const account = load(KEY.accounts, []).find(
    (a) => a.username.toLowerCase() === session.username.toLowerCase()
  );
  if (!account) {
    session = null;
    localStorage.removeItem(KEY.session);
  } else {
    session.role = account.role;
  }
}

// ---------- Element references ----------
const signInBtn = document.getElementById("signInBtn");
const signUpBtn = document.getElementById("signUpBtn");
const userChip = document.getElementById("userChip");
const userName = document.getElementById("userName");
const userAvatar = document.getElementById("userAvatar");
const userMenu = document.getElementById("userMenu");
const userMenuBtn = document.getElementById("userMenuBtn");
const authModal = document.getElementById("authModal");
const authError = document.getElementById("authError");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginPin = document.getElementById("loginPin");
const registerPin = document.getElementById("registerPin");
const registerPinConfirm = document.getElementById("registerPinConfirm");
const newsGrid = document.getElementById("newsGrid");
const adminBar = document.getElementById("adminBar");
const chatFab = document.getElementById("chatFab");
const chatPanel = document.getElementById("chatPanel");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatIdentity = document.getElementById("chatIdentity");
const adminReplyRow = document.getElementById("adminReplyRow");
const adminReplyToggle = document.getElementById("adminReplyToggle");
const settingsModal = document.getElementById("settingsModal");
const settingsClose = document.getElementById("settingsClose");
const settingsUser = document.getElementById("settingsUser");
const settingsError = document.getElementById("settingsError");
const passwordForm = document.getElementById("passwordForm");
const pinForm = document.getElementById("pinForm");
const currentPin = document.getElementById("currentPin");
const newPin = document.getElementById("newPin");
const confirmPin = document.getElementById("confirmPin");
const assistantView = document.getElementById("assistantView");
const memberView = document.getElementById("memberView");
const memberSearch = document.getElementById("memberSearch");
const memberResults = document.getElementById("memberResults");
const dmHeading = document.getElementById("dmHeading");
const dmMessages = document.getElementById("dmMessages");
const dmForm = document.getElementById("dmForm");
const dmInput = document.getElementById("dmInput");
let selectedMember = null;

// ---------- Account modal ----------
function setAuthTab(tab) {
  document.querySelectorAll(".auth-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  loginForm.classList.toggle("hidden", tab !== "login");
  registerForm.classList.toggle("hidden", tab !== "register");
  authError.classList.add("hidden");
}
function showAuth(tab) {
  authModal.classList.remove("hidden");
  setAuthTab(tab);
}
function closeAuth() {
  authModal.classList.add("hidden");
}
function authFail(message) {
  authError.textContent = message;
  authError.classList.remove("hidden");
}

signInBtn.addEventListener("click", () => showAuth("login"));
signUpBtn.addEventListener("click", () => showAuth("register"));
document.getElementById("authClose").addEventListener("click", closeAuth);
authModal.addEventListener("click", (e) => {
  if (e.target === authModal) closeAuth();
});
document.querySelectorAll(".auth-tab").forEach((btn) => {
  btn.addEventListener("click", () => setAuthTab(btn.dataset.tab));
});

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("loginUser").value.trim();
  const pass = document.getElementById("loginPass").value;
  const pin = loginPin.value.trim();
  const account = load(KEY.accounts, []).find(
    (a) => a.username.toLowerCase() === name.toLowerCase()
  );
  if (!account || account.pass !== hash(pass)) {
    authFail("That username or password doesn't match. Try again.");
    return;
  }
  if (account.pin && hash(pin) !== account.pin) {
    authFail("That secret PIN is incorrect. Try again.");
    return;
  }
  session = { username: account.username, role: account.role };
  store(KEY.session, session);
  loginForm.reset();
  closeAuth();
  refreshUI();
  toast(`Welcome back, ${account.username}!`);
});

registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("registerUser").value.trim();
  const email = document.getElementById("registerEmail").value.trim();
  const pass = document.getElementById("registerPass").value;
  const confirm = document.getElementById("registerConfirm").value;
  const pin = registerPin.value.trim();
  const pinConfirm = registerPinConfirm.value.trim();
  const accounts = load(KEY.accounts, []);
  if (pass !== confirm) {
    authFail("Those passwords don't match.");
    return;
  }
  if (pin || pinConfirm) {
    if (!/^\d{6}$/.test(pin) || pin !== pinConfirm) {
      authFail("Your secret PIN must be 6 digits and both entries must match.");
      return;
    }
  }
  if (accounts.some((a) => a.username.toLowerCase() === name.toLowerCase())) {
    authFail("That username is already taken. Pick another.");
    return;
  }
  accounts.push({
    username: name,
    email,
    pass: hash(pass),
    pin: pin ? hash(pin) : null,
    role: "user",
    joinedAt: Date.now()
  });
  store(KEY.accounts, accounts);
  session = { username: name, role: "user" };
  store(KEY.session, session);
  registerForm.reset();
  closeAuth();
  refreshUI();
  toast(`Account created — welcome, ${name}!`);
});

// ---------- Account menu ----------
function setUserMenu(open) {
  userMenu.classList.toggle("hidden", !open);
  userMenuBtn.setAttribute("aria-expanded", String(open));
}
userMenuBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  setUserMenu(userMenu.classList.contains("hidden"));
});
document.addEventListener("click", (e) => {
  if (!userChip.contains(e.target)) setUserMenu(false);
});
document.getElementById("signOutBtn").addEventListener("click", () => {
  session = null;
  localStorage.removeItem(KEY.session);
  setUserMenu(false);
  refreshUI();
  toast("Signed out.");
});
document.getElementById("adminPanelBtn").addEventListener("click", () => {
  setUserMenu(false);
  document.getElementById("news").scrollIntoView({ behavior: "smooth" });
  document.getElementById("newsTitle").focus();
  toast("Admin mode: write your announcement below.");
});

// ---------- Settings: change password ----------
function openSettings() {
  setUserMenu(false);
  if (!session) {
    showAuth("login");
    return;
  }
  settingsUser.textContent = session.username;
  settingsError.classList.add("hidden");
  passwordForm.reset();
  pinForm.reset();
  settingsModal.classList.remove("hidden");
  document.getElementById("currentPass").focus();
}
function closeSettings() {
  settingsModal.classList.add("hidden");
}
document.getElementById("settingsBtn").addEventListener("click", openSettings);
settingsClose.addEventListener("click", closeSettings);
settingsModal.addEventListener("click", (e) => {
  if (e.target === settingsModal) closeSettings();
});
passwordForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!session) return;
  const current = document.getElementById("currentPass").value;
  const next = document.getElementById("newPass").value;
  const confirm = document.getElementById("confirmPass").value;
  const accounts = load(KEY.accounts, []);
  const account = accounts.find(
    (a) => a.username.toLowerCase() === session.username.toLowerCase()
  );
  if (!account || account.pass !== hash(current)) {
    settingsError.textContent = "Your current password is incorrect.";
    settingsError.classList.remove("hidden");
    return;
  }
  if (next !== confirm) {
    settingsError.textContent = "The new passwords don't match. Try again.";
    settingsError.classList.remove("hidden");
    return;
  }
  if (next === current) {
    settingsError.textContent = "Pick a password that's different from your current one.";
    settingsError.classList.remove("hidden");
    return;
  }
  account.pass = hash(next);
  store(KEY.accounts, accounts);
  passwordForm.reset();
  settingsError.classList.add("hidden");
  closeSettings();
  toast("Password updated!");
});

pinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!session) return;
  const current = currentPin.value.trim();
  const next = newPin.value.trim();
  const confirm = confirmPin.value.trim();
  const accounts = load(KEY.accounts, []);
  const account = accounts.find(
    (a) => a.username.toLowerCase() === session.username.toLowerCase()
  );
  if (!account) return;
  if (account.pin && hash(current) !== account.pin) {
    settingsError.textContent = "Your current PIN is incorrect.";
    settingsError.classList.remove("hidden");
    return;
  }
  if (!account.pin && current) {
    settingsError.textContent = "You don't have a PIN yet — leave the current PIN blank.";
    settingsError.classList.remove("hidden");
    return;
  }
  if (!/^\d{6}$/.test(next) || next !== confirm) {
    settingsError.textContent = "Your new PIN must be 6 digits and both entries must match.";
    settingsError.classList.remove("hidden");
    return;
  }
  if (account.pin && hash(next) === account.pin) {
    settingsError.textContent = "Pick a PIN that's different from your current one.";
    settingsError.classList.remove("hidden");
    return;
  }
  account.pin = hash(next);
  store(KEY.accounts, accounts);
  pinForm.reset();
  settingsError.classList.add("hidden");
  closeSettings();
  toast("Secret PIN saved!");
});

// ---------- News ----------
function renderNews() {
  const items = load(KEY.news, []).slice().sort((a, b) => {
    return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.postedAt - a.postedAt;
  });
  if (!items.length) {
    newsGrid.innerHTML = '<p class="news-empty">No announcements yet. Check back soon!</p>';
    return;
  }
  newsGrid.innerHTML = items.map((n) => {
    const stamp = formatStamp(n.postedAt);
    const canDelete = session && session.role === "admin";
    return `
      <article class="news-card ${n.pinned ? "pinned" : ""}">
        <div class="news-meta">
          <span class="news-author">
            <span class="author-dot">🥭</span>
            ${esc(n.author || ADMIN_NAME)}${n.role === "admin" ? " · Admin" : ""}
          </span>
          <time class="news-time" datetime="${new Date(n.postedAt).toISOString()}" title="${esc(stamp)}">${esc(stamp)}</time>
        </div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.body)}</p>
        ${canDelete ? `<button type="button" class="news-delete" data-id="${esc(n.id)}">Delete post</button>` : ""}
      </article>`;
  }).join("");
}

document.getElementById("newsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!session || session.role !== "admin") return;
  const title = document.getElementById("newsTitle").value.trim();
  const body = document.getElementById("newsBody").value.trim();
  if (!title || !body) return;
  const items = load(KEY.news, []);
  items.unshift({
    id: "news-" + Date.now(),
    title, body,
    author: session.username,
    role: "admin",
    pinned: false,
    postedAt: Date.now()
  });
  store(KEY.news, items);
  document.getElementById("newsForm").reset();
  renderNews();
  toast("Announcement published!");
});
newsGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".news-delete");
  if (!btn || !session || session.role !== "admin") return;
  store(KEY.news, load(KEY.news, []).filter((n) => n.id !== btn.dataset.id));
  renderNews();
  toast("Post removed.");
});

// ---------- Mango Assistant ----------
function openChat() {
  chatPanel.classList.remove("hidden");
  chatFab.classList.add("hidden");
  renderChat();
  chatInput.focus();
}
function closeChat() {
  chatPanel.classList.add("hidden");
  chatFab.classList.remove("hidden");
}
chatFab.addEventListener("click", openChat);
document.getElementById("chatClose").addEventListener("click", closeChat);
document.getElementById("assistantCta").addEventListener("click", openChat);

function renderChat() {
  const messages = load(KEY.chat, []);
  if (!messages.length) {
    chatMessages.innerHTML = '<div class="typing">Say hi to Mango Assistant 👋</div>';
    return;
  }
  chatMessages.innerHTML = messages.map((m) => {
    const classes = ["msg"];
    if (m.own) classes.push("own");
    if (m.role === "admin" || m.from === "admin") classes.push("admin");
    return `
      <div class="${classes.join(" ")}">
        <span class="msg-sender">${esc(m.sender)}</span>
        <span class="msg-bubble">${esc(m.text)}</span>
        <span class="msg-time">${esc(formatStamp(m.at))}</span>
      </div>`;
  }).join("");
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function showTyping() {
  if (document.getElementById("typingIndicator")) return;
  const el = document.createElement("div");
  el.className = "typing";
  el.id = "typingIndicator";
  el.textContent = "Mango Assistant is typing…";
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}
function hideTyping() {
  const el = document.getElementById("typingIndicator");
  if (el) el.remove();
}
function autoReply(text) {
  const t = text.toLowerCase();
  if (/^(hi|hello|hey|yo)\b/.test(t)) return "Hey! 👋 Great to hear from you. What do you want to know about Do Mango Studios?";
  if (t.includes("game") || t.includes("release") || t.includes("launch") || t.includes("come out")) return "Our new Roblox game drops December 18 at 6:00 PM EST. Check the News section for the latest updates! 🥭";
  if (t.includes("discord") || t.includes("community")) return "Come hang out with us on Discord — there's a link in the top bar and in the Contact section. See you there!";
  if (t.includes("who") || t.includes("team") || t.includes("mango")) return "Do Mango Studios is a one-person studio — Mango does the scripting, building, animating and everything else. Big ideas, tiny team!";
  if (t.includes("news") || t.includes("update")) return "New announcements appear in the News section with the author and the exact date and time they were posted. Refresh any time for the latest.";
  if (t.includes("account") || t.includes("login") || t.includes("sign up")) return "You can create an account or sign in from the top bar. Accounts let you chat as yourself, and admins can publish news.";
  if (t.includes("thank")) return "Anytime! 🍊 If you've got more questions, just ask.";
  if (t.includes("?")) return "Good question! I'm a demo assistant, so I know the basics — the new game, the December 18 release, the team, Discord and accounts. Try asking about those.";
  return "I'm Mango Assistant 🥭 — ask me about the new game, the December 18 release, the team, Discord, or how accounts work.";
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  const asAdmin = !!(session && session.role === "admin" && adminReplyToggle.checked);
  const messages = load(KEY.chat, []);
  messages.push({
    id: "msg-" + Date.now() + Math.random().toString(16).slice(2, 6),
    from: asAdmin ? "admin" : "user",
    own: true,
    sender: asAdmin ? "Mango (Admin)" : (session ? session.username : "Guest"),
    role: asAdmin ? "admin" : "user",
    text,
    at: Date.now()
  });
  store(KEY.chat, messages);
  chatInput.value = "";
  renderChat();
  if (!asAdmin) {
    showTyping();
    setTimeout(() => {
      const all = load(KEY.chat, []);
      all.push({
        id: "msg-" + Date.now(),
        from: "assistant",
        own: false,
        sender: "Mango Assistant",
        role: "assistant",
        text: autoReply(text),
        at: Date.now()
      });
      store(KEY.chat, all);
      hideTyping();
      renderChat();
    }, 650 + Math.random() * 500);
  }
});

// ---------- Member messaging (username-only, no private info) ----------
function dmKey(a, b) {
  return [a, b]
    .map((n) => n.toLowerCase())
    .sort()
    .join("::");
}
function renderMemberSearch() {
  if (!session) {
    memberResults.innerHTML = '<p class="dm-hint">Sign in to search and message members.</p>';
    return;
  }
  const query = memberSearch.value.trim().toLowerCase();
  const matches = load(KEY.accounts, [])
    .filter((a) => a.username.toLowerCase() !== session.username.toLowerCase())
    .filter((a) => a.username.toLowerCase().includes(query))
    .slice(0, 20);
  if (!matches.length) {
    memberResults.innerHTML = '<p class="dm-hint">No members found.</p>';
    return;
  }
  // Only the username and admin tag are ever displayed — never email or password.
  memberResults.innerHTML = matches.map((a) => {
    return `
      <button type="button" class="member-result" data-username="${esc(a.username)}">
        🥭 ${esc(a.username)}${a.role === "admin" ? ' <span class="mini-badge">Admin</span>' : ""}
      </button>`;
  }).join("");
}
function renderDM() {
  if (!session) {
    dmHeading.textContent = "Sign in required";
    dmMessages.innerHTML = '<p class="dm-hint">Sign in to message members.</p>';
    return;
  }
  if (!selectedMember) {
    dmHeading.textContent = "No conversation selected";
    dmMessages.innerHTML = '<p class="dm-hint">Search above, pick a member, then say hi 👋</p>';
    return;
  }
  dmHeading.textContent = `Conversation with ${selectedMember}`;
  const list = (load(KEY.dm, {})[dmKey(session.username, selectedMember)]) || [];
  if (!list.length) {
    dmMessages.innerHTML = '<p class="dm-hint">No messages yet. Start the conversation!</p>';
    return;
  }
  dmMessages.innerHTML = list.map((m) => {
    const own = m.from.toLowerCase() === session.username.toLowerCase();
    return `
      <div class="msg ${own ? "own" : ""}">
        <span class="msg-sender">${esc(m.from)}</span>
        <span class="msg-bubble">${esc(m.text)}</span>
        <span class="msg-time">${esc(formatStamp(m.at))}</span>
      </div>`;
  }).join("");
  dmMessages.scrollTop = dmMessages.scrollHeight;
}
document.querySelectorAll(".chat-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.chatTab;
    document.querySelectorAll(".chat-tab").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });
    assistantView.classList.toggle("hidden", tab !== "assistant");
    memberView.classList.toggle("hidden", tab !== "members");
    if (tab === "members") {
      renderMemberSearch();
      renderDM();
      memberSearch.focus();
    }
  });
});
memberSearch.addEventListener("input", renderMemberSearch);
memberResults.addEventListener("click", (e) => {
  const btn = e.target.closest(".member-result");
  if (!btn) return;
  selectedMember = btn.dataset.username;
  renderDM();
  dmInput.focus();
});
dmForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!session || !selectedMember) return;
  const text = dmInput.value.trim();
  if (!text) return;
  const all = load(KEY.dm, {});
  const key = dmKey(session.username, selectedMember);
  if (!all[key]) all[key] = [];
  all[key].push({ from: session.username, to: selectedMember, text, at: Date.now() });
  store(KEY.dm, all);
  dmInput.value = "";
  renderDM();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeAuth();
    closeSettings();
    closeChat();
    setUserMenu(false);
  }
});

function refreshUI() {
  const loggedIn = !!session;
  signInBtn.classList.toggle("hidden", loggedIn);
  signUpBtn.classList.toggle("hidden", loggedIn);
  userChip.classList.toggle("hidden", !loggedIn);
  adminBar.classList.toggle("hidden", !loggedIn || session.role !== "admin");
  adminReplyRow.classList.toggle("hidden", !loggedIn || session.role !== "admin");
  document.getElementById("adminPanelBtn").classList.toggle("hidden", !loggedIn || session.role !== "admin");
  if (loggedIn) {
    userName.textContent = session.username;
    userAvatar.textContent = session.role === "admin" ? "👑" : "🥭";
    chatIdentity.textContent = session.username;
  } else {
    chatIdentity.textContent = "Guest";
    selectedMember = null;
  }
  renderNews();
  renderMemberSearch();
  renderDM();
}

refreshUI();
renderChat();
