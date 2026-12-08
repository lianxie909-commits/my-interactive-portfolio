/* ==========================================================================
   Aahan Thakur Portfolio — Main Interactive Controller
   ========================================================================== */

(function () {
  "use strict";

  const canvas = document.getElementById("stage-canvas");
  const audio = new window.AnimeAudio();
  const arena = new window.AnimeArena(canvas, audio);
  arena.start();

  const THEME_NAMES = {
    pastel: "Pastel Aura",
    dark: "Dark Eclipse",
    solar: "Solar Tournament"
  };
  const ARENA_NAMES = {
    stadium: "Stadium",
    jungle: "Mystic Jungle",
    shrine: "Astral Shrine"
  };

  let currentTheme = "pastel";
  let currentArena = "stadium";

  const statusEl = document.getElementById("arena-status");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2500);
  }

  function updateStatus() {
    if (statusEl) {
      statusEl.textContent = `${ARENA_NAMES[currentArena]} • ${THEME_NAMES[currentTheme]}`;
    }
  }

  // ---------- Theme Switcher ----------
  document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.themeBtn;
      currentTheme = theme;
      document.documentElement.setAttribute("data-theme", theme);
      document.querySelectorAll("[data-theme-btn]").forEach((b) => b.classList.toggle("active", b === btn));
      arena.setTheme(theme);
      audio.playClick();
      updateStatus();
      showToast(`Theme switched to ${THEME_NAMES[theme]}`);
    });
  });

  // ---------- Arena Switcher ----------
  document.querySelectorAll("[data-arena-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ar = btn.dataset.arenaBtn;
      currentArena = ar;
      document.querySelectorAll("[data-arena-btn]").forEach((b) => b.classList.toggle("active", b === btn));
      arena.setArena(ar);
      audio.playClick();
      updateStatus();
      showToast(`Arena shifted to ${ARENA_NAMES[ar]}`);
    });
  });

  // ---------- SFX & Cinema View ----------
  const sfxBtn = document.getElementById("btn-sfx");
  sfxBtn?.addEventListener("click", () => {
    const on = audio.toggle();
    sfxBtn.textContent = on ? "🔊" : "🔇";
    sfxBtn.setAttribute("aria-pressed", String(on));
    showToast(on ? "Anime SFX Enabled" : "Anime SFX Muted");
  });

  const topBar = document.getElementById("top-bar");
  const mainEl = document.getElementById("main-content");
  const footerEl = document.querySelector(".site-footer");
  const exitCinemaBtn = document.getElementById("btn-exit-cinema");

  function setCinema(on) {
    topBar?.classList.toggle("cinema-hidden", on);
    mainEl?.classList.toggle("cinema-hidden", on);
    footerEl?.classList.toggle("cinema-hidden", on);
    exitCinemaBtn?.classList.toggle("hidden", !on);
  }

  document.getElementById("btn-cinema")?.addEventListener("click", () => setCinema(true));
  exitCinemaBtn?.addEventListener("click", () => setCinema(false));

  // ---------- Anime Powers & Fighter Controls ----------
  function firePower(power) {
    arena.triggerPower(power, true);
  }

  document.querySelectorAll("[data-power]").forEach((btn) => {
    btn.addEventListener("click", () => firePower(btn.dataset.power));
  });

  document.getElementById("btn-hero-clash")?.addEventListener("click", () => firePower("clash"));

  document.querySelectorAll(".set-duelist").forEach((btn) => {
    btn.addEventListener("click", () => {
      arena.setDuelist(btn.dataset.char);
      audio.playClick();
      showToast(`${btn.dataset.char.toUpperCase()} entered the arena!`);
    });
  });

  document.getElementById("toggle-autobattle")?.addEventListener("change", (e) => {
    arena.autoBattle = e.target.checked;
    showToast(arena.autoBattle ? "Auto-Sparring Resumed" : "Manual Power Control");
  });

  // Keyboard shortcuts 1-5 & Escape
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "1") firePower("kamehameha");
    else if (e.key === "2") firePower("hollowPurple");
    else if (e.key === "3") firePower("rasenshuriken");
    else if (e.key === "4") firePower("dragonSlash");
    else if (e.key === "5") firePower("clash");
    else if (e.key === "Escape") {
      setCinema(false);
      closeModal();
    }
  });

  // ---------- GPA Chart Tooltips ----------
  const chartTip = document.getElementById("chart-tooltip");
  document.querySelectorAll(".chart-node").forEach((node) => {
    node.addEventListener("mouseenter", () => {
      if (chartTip) chartTip.textContent = node.dataset.tip || "";
    });
  });

  // ---------- Microbiology Labs & Simulator Modal ----------
  const labsGrid = document.getElementById("labs-grid");
  const modal = document.getElementById("lab-modal");
  const modalSem = document.getElementById("modal-sem");
  const modalTitle = document.getElementById("modal-title");
  const modalSub = document.getElementById("modal-subtitle");
  const modalBody = document.getElementById("modal-body");

  function openLabModal(lab) {
    if (!modal) return;
    modalSem.textContent = lab.semLabel.toUpperCase();
    modalTitle.textContent = `${lab.icon} ${lab.title}`;
    modalSub.textContent = lab.summary;
    modalBody.innerHTML = window.MicroLabs.buildSimulatorHTML(lab);
    modal.classList.remove("hidden");
    window.MicroLabs.initSimulatorLogic(lab);
    audio.playClick();
  }

  function closeModal() {
    modal?.classList.add("hidden");
  }

  document.getElementById("modal-close")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  window.MicroLabs.renderLabsGrid(labsGrid, "all", openLabModal);

  document.querySelectorAll("[data-lab-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll("[data-lab-filter]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      window.MicroLabs.renderLabsGrid(labsGrid, chip.dataset.labFilter, openLabModal);
      audio.playClick();
    });
  });

  // ---------- Copy Buttons & Contact Form ----------
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch {
        showToast(`Contact: ${val}`);
      }
      audio.playClick();
    });
  });

  document.getElementById("contact-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("msg-name").value.trim();
    const email = document.getElementById("msg-email").value.trim();
    const body = document.getElementById("msg-body").value.trim();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const mailBody = encodeURIComponent(`From: ${name} (${email})\n\n${body}`);
    window.location.href = `mailto:aahanthakur@shooliniuniversity.com?subject=${subject}&body=${mailBody}`;
    showToast("Opening mail client to contact Aahan Thakur...");
  });

  // ---------- Printable / Offline Academic Card Export ----------
  document.getElementById("btn-export-dossier")?.addEventListener("click", () => {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Aahan Thakur — Academic Profile</title>
<style>body{font-family:Segoe UI,sans-serif;max-width:760px;margin:40px auto;padding:24px;color:#1e1b2e;line-height:1.6}
h1{margin-bottom:4px;color:#b82d6f}.meta{color:#555;margin-bottom:20px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:18px 0}
.box{padding:14px;border:1px solid #e5b8d0;border-radius:10px;background:#fff7fb;text-align:center}strong{font-size:1.3rem;color:#b82d6f}</style></head>
<body><h1>Aahan Thakur</h1><div class="meta">B.Sc. Microbiology — Second Year (Semester 3) • Shoolini University, Solan<br>Phone: +91 8627857967 • Email: aahanthakur@shooliniuniversity.com</div>
<div class="grid"><div class="box"><div>Sem 1 SGPA</div><strong>9.25</strong></div><div class="box"><div>Sem 2 SGPA</div><strong>9.68</strong></div><div class="box"><div>Overall CGPA</div><strong>9.5</strong></div></div>
<h2>Microbiology Laboratory Competencies (Sem 1–3)</h2><ul>${window.MicroLabs.LAB_DATA.map((l) => `<li><b>${l.title} (${l.semLabel}):</b> ${l.summary}</li>`).join("")}</ul></body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Aahan_Thakur_Microbiology_Card.html";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded Aahan_Thakur_Microbiology_Card.html");
  });

  updateStatus();
})();
