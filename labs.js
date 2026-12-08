/* ==========================================================================
   B.Sc. Microbiology (Sem 1 - Sem 3) Lab Arsenal & Interactive Simulators
   ========================================================================== */

(function (global) {
  "use strict";

  const LAB_DATA = [
    {
      id: "microscopy",
      sem: "sem1",
      semLabel: "Semester 1",
      icon: "🔬",
      title: "General Microbiology & Microscopy Lab",
      summary: "Bright-field & oil immersion microscopy (100x), Gram & Acid-Fast staining, autoclave sterilization, and pure culture isolation.",
      tags: ["Gram Staining", "Ziehl-Neelsen", "Streak Plate", "Laminar Air Flow"],
      protocols: [
        "Preparation of bacterial smears, heat fixation, and differential Gram staining (Crystal Violet → Gram's Iodine → 95% Ethanol → Safranin).",
        "Aseptic media sterilization via Autoclave (121°C, 15 psi, 15–20 min) and inoculation inside Laminar Air Flow hood.",
        "Quadrant streak plate, spread plate, and pour plate isolation for obtaining single isolated colonies.",
        "Hanging drop wet-mount preparation to distinguish true bacterial motility from Brownian motion."
      ],
      simType: "gram"
    },
    {
      id: "instrumentation",
      sem: "sem1",
      semLabel: "Semester 1",
      icon: "🧪",
      title: "Cell Biology & Bio-Instrumentation Lab",
      summary: "Neubauer hemocytometer cell counting, Beer-Lambert colorimetry, digital pH-metry, and differential centrifugation.",
      tags: ["Hemocytometer", "Spectrophotometry", "pH Calibration", "Centrifugation"],
      protocols: [
        "Total viable and direct microscopic cell counts using a Neubauer counting chamber under 40x objective.",
        "Buffer preparation and two-point calibration of digital pH meters (pH 4.0 and pH 7.0 standards).",
        "Spectrophotometric absorbance measurement (OD600) and Beer-Lambert standard curve plotting.",
        "Onion root-tip squash preparation to observe mitotic stages (Prophase, Metaphase, Anaphase, Telophase)."
      ],
      simType: "hemo"
    },
    {
      id: "biochem",
      sem: "sem2",
      semLabel: "Semester 2",
      icon: "🧫",
      title: "Microbial Physiology & Biochemistry Lab",
      summary: "IMViC biochemical series, catalase & oxidase tests, carbohydrate fermentation, and bacterial growth curve kinetics.",
      tags: ["IMViC Series", "Catalase/Oxidase", "Growth Curve", "TSI Slants"],
      protocols: [
        "IMViC differentiation: Indole (Kovac's reagent), Methyl Red, Voges-Proskauer (Barritt's A & B), and Simmons Citrate utilization.",
        "Enzyme screening: 3% H2O2 Catalase bubble assay and Kovac's Oxidase strip reaction.",
        "Triple Sugar Iron (TSI) agar slant inoculation to evaluate glucose/lactose/sucrose fermentation and H2S production.",
        "Plotting lag, exponential (log), stationary, and death phases via hourly OD600 readings."
      ],
      simType: "imvic"
    },
    {
      id: "applied",
      sem: "sem2",
      semLabel: "Semester 2",
      icon: "💧",
      title: "Applied, Food & Environmental Microbiology Lab",
      summary: "MPN water potability testing, MBRT milk quality evaluation, soil serial dilution, and extracellular enzyme screening.",
      tags: ["MPN Coliform", "MBRT Milk Test", "Soil Dilution", "Amylase Assay"],
      protocols: [
        "Most Probable Number (MPN) presumptive, confirmed, and completed tests for coliforms in water samples.",
        "Methylene Blue Reduction Test (MBRT) to grade raw and pasteurized milk microbial load.",
        "Serial dilution (10^-1 to 10^-6) of Solan rhizosphere soil to enumerate bacteria, actinomycetes, and fungi.",
        "Starch agar & casein agar plate assays to detect amylase and protease producing isolates."
      ],
      simType: "mbrt"
    },
    {
      id: "bacteriology",
      sem: "sem3",
      semLabel: "Semester 3",
      icon: "💊",
      title: "Bacteriology, Mycology & Virology Lab",
      summary: "Selective media (MacConkey, EMB, Blood Agar), Kirby-Bauer antibiotic disc diffusion, and LPCB fungal slide culture.",
      tags: ["Kirby-Bauer", "MacConkey & EMB", "LPCB Fungal Mount", "MIC Testing"],
      protocols: [
        "Kirby-Bauer disc diffusion on Mueller-Hinton agar; measuring zones of inhibition against CLSI breakpoints.",
        "Differentiating lactose fermenters on MacConkey agar and green metallic sheen of E. coli on EMB agar.",
        "Lactophenol Cotton Blue (LPCB) teasing mount for Aspergillus, Penicillium, and Rhizopus morphology.",
        "Hemolysis profiling (alpha, beta, gamma) on 5% Sheep Blood Agar."
      ],
      simType: "kirby"
    },
    {
      id: "molecular",
      sem: "sem3",
      semLabel: "Semester 3",
      icon: "🧬",
      title: "Molecular Biology & Microbial Genetics Lab",
      summary: "Genomic & plasmid DNA extraction, agarose gel electrophoresis, PCR workflow, and UV mutagenesis / replica plating.",
      tags: ["DNA Isolation", "Agarose Gel", "PCR Setup", "UV Mutagenesis"],
      protocols: [
        "CTAB / Alkaline lysis plasmid & bacterial genomic DNA extraction and A260/A280 purity quantification.",
        "Casting 0.8%–1.2% agarose gels in TAE buffer, loading DNA ladder + samples, and UV transilluminator band sizing.",
        "PCR master-mix setup (template, primers, dNTPs, Taq polymerase) and thermal cycler programming.",
        "UV irradiation survival curve and replica plating to screen auxotrophic mutants."
      ],
      simType: "gel"
    }
  ];

  function renderLabsGrid(container, filter = "all", onOpen) {
    container.innerHTML = "";
    const filtered = filter === "all" ? LAB_DATA : LAB_DATA.filter((l) => l.sem === filter);
    for (const lab of filtered) {
      const card = document.createElement("article");
      card.className = "glass-panel lab-card";
      card.innerHTML = `
        <div>
          <div class="lab-top">
            <span class="lab-icon">${lab.icon}</span>
            <span class="lab-sem-tag">${lab.semLabel}</span>
          </div>
          <h3>${lab.title}</h3>
          <p>${lab.summary}</p>
        </div>
        <div>
          <div class="lab-tags">
            ${lab.tags.map((t) => `<span class="lab-tag">${t}</span>`).join("")}
          </div>
          <button class="lab-launch" type="button">⚡ Launch Interactive Bench</button>
        </div>
      `;
      card.addEventListener("click", () => onOpen(lab));
      container.appendChild(card);
    }
  }

  function buildSimulatorHTML(lab) {
    const protocolHtml = `
      <h4 style="margin-bottom:6px;">Key Lab Protocols Practiced</h4>
      <ul class="protocol-list">
        ${lab.protocols.map((p) => `<li>${p}</li>`).join("")}
      </ul>
    `;

    if (lab.simType === "gram") {
      return `
        <div class="sim-box">
          <div class="sim-controls">
            <button class="sim-btn active" data-gram="pos">Gram + (S. aureus)</button>
            <button class="sim-btn" data-gram="neg">Gram − (E. coli)</button>
            <button class="sim-btn active" data-mag="100">100x Oil Immersion</button>
            <button class="sim-btn" data-mag="40">40x High Dry</button>
          </div>
          <div class="sim-viewport" id="sim-gram-view"></div>
        </div>
        ${protocolHtml}
      `;
    }

    if (lab.simType === "imvic") {
      return `
        <div class="sim-box">
          <div class="sim-controls">
            <button class="sim-btn active" data-org="ecoli">Escherichia coli (+ + − −)</button>
            <button class="sim-btn" data-org="kleb">Klebsiella aerogenes (− − + +)</button>
          </div>
          <div class="sim-viewport" id="sim-imvic-view"></div>
        </div>
        ${protocolHtml}
      `;
    }

    if (lab.simType === "kirby") {
      return `
        <div class="sim-box">
          <div class="sim-controls">
            <button class="sim-btn active" data-abx="cip">Ciprofloxacin (5 µg)</button>
            <button class="sim-btn" data-abx="tet">Tetracycline (30 µg)</button>
            <button class="sim-btn" data-abx="amp">Ampicillin (10 µg)</button>
          </div>
          <div class="sim-viewport" id="sim-kirby-view"></div>
        </div>
        ${protocolHtml}
      `;
    }

    if (lab.simType === "gel") {
      return `
        <div class="sim-box">
          <div class="sim-controls">
            <button class="sim-btn active" id="btn-run-gel">⚡ Run Electrophoresis (100V)</button>
            <button class="sim-btn" id="btn-uv-gel">🔆 Toggle UV Transilluminator</button>
          </div>
          <div class="sim-viewport" id="sim-gel-view"></div>
        </div>
        ${protocolHtml}
      `;
    }

    if (lab.simType === "hemo") {
      return `
        <div class="sim-box">
          <div class="sim-controls">
            <button class="sim-btn active" id="btn-count-cells">🔄 Count New Yeast Sample</button>
          </div>
          <div class="sim-viewport" id="sim-hemo-view"></div>
        </div>
        ${protocolHtml}
      `;
    }

    // mbrt
    return `
      <div class="sim-box">
        <div class="sim-controls">
          <button class="sim-btn active" data-milk="good">Pasteurized Grade A (>5 hrs)</button>
          <button class="sim-btn" data-milk="fair">Fair Raw Milk (2–4 hrs)</button>
          <button class="sim-btn" data-milk="poor">High Load (<1 hr)</button>
        </div>
        <div class="sim-viewport" id="sim-mbrt-view"></div>
      </div>
      ${protocolHtml}
    `;
  }

  function initSimulatorLogic(lab) {
    if (lab.simType === "gram") {
      let gram = "pos", mag = "100";
      const render = () => {
        const view = document.getElementById("sim-gram-view");
        if (!view) return;
        const isPos = gram === "pos";
        const col = isPos ? "#7c3aed" : "#ec4899";
        const r = mag === "100" ? 11 : 6;
        const shapes = isPos
          ? `<circle cx="90" cy="48" r="${r}" fill="${col}"/><circle cx="106" cy="56" r="${r}" fill="${col}"/><circle cx="94" cy="68" r="${r}" fill="${col}"/><circle cx="170" cy="44" r="${r}" fill="${col}"/><circle cx="184" cy="54" r="${r}" fill="${col}"/>`
          : `<rect x="65" y="42" width="${r * 2.4}" height="${r}" rx="5" fill="${col}" transform="rotate(-14 75 46)"/><rect x="135" y="64" width="${r * 2.4}" height="${r}" rx="5" fill="${col}" transform="rotate(20 145 68)"/><rect x="190" y="38" width="${r * 2.4}" height="${r}" rx="5" fill="${col}"/>`;
        view.innerHTML = `
          <svg width="260" height="105" viewBox="0 0 260 105" style="border-radius:999px;background:rgba(255,255,255,0.85);border:3px solid var(--accent-1);">
            ${shapes}
          </svg>
          <div><strong>${isPos ? "Gram-Positive Cocci (Purple)" : "Gram-Negative Bacilli (Pink)"}</strong> • ${mag}x Objective — ${isPos ? "Thick peptidoglycan retains Crystal Violet-Iodine complex" : "Alcohol decolorizes outer lipid membrane; counterstained with Safranin"}</div>
        `;
      };
      document.querySelectorAll("[data-gram]").forEach((b) => b.addEventListener("click", () => {
        document.querySelectorAll("[data-gram]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        gram = b.dataset.gram;
        render();
      }));
      document.querySelectorAll("[data-mag]").forEach((b) => b.addEventListener("click", () => {
        document.querySelectorAll("[data-mag]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        mag = b.dataset.mag;
        render();
      }));
      render();
    } else if (lab.simType === "imvic") {
      const render = (org) => {
        const view = document.getElementById("sim-imvic-view");
        if (!view) return;
        const rows = org === "ecoli"
          ? [
              { name: "Indole", res: "+ Red Ring", col: "#ef4444" },
              { name: "Methyl Red", res: "+ Bright Red", col: "#dc2626" },
              { name: "Voges-Proskauer", res: "− Yellow/Amber", col: "#eab308" },
              { name: "Citrate", res: "− Green", col: "#22c55e" }
            ]
          : [
              { name: "Indole", res: "− Yellow Layer", col: "#eab308" },
              { name: "Methyl Red", res: "− Yellow", col: "#facc15" },
              { name: "Voges-Proskauer", res: "+ Crimson", col: "#e11d48" },
              { name: "Citrate", res: "+ Prussian Blue", col: "#2563eb" }
            ];
        view.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:100%;">
            ${rows.map((r) => `
              <div style="padding:10px;border-radius:10px;background:var(--glass-bg);border:1px solid var(--glass-border);">
                <div style="width:22px;height:46px;margin:0 auto 6px;border-radius:0 0 11px 11px;background:${r.col};border:2px solid rgba(255,255,255,0.5);"></div>
                <strong style="font-size:0.8rem;">${r.name}</strong>
                <div style="font-size:0.74rem;color:var(--text-muted);">${r.res}</div>
              </div>
            `).join("")}
          </div>
        `;
      };
      document.querySelectorAll("[data-org]").forEach((b) => b.addEventListener("click", () => {
        document.querySelectorAll("[data-org]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        render(b.dataset.org);
      }));
      render("ecoli");
    } else if (lab.simType === "kirby") {
      const specs = {
        cip: { label: "Ciprofloxacin (5 µg)", zone: 28, status: "Susceptible (S)", col: "#22c55e" },
        tet: { label: "Tetracycline (30 µg)", zone: 17, status: "Intermediate (I)", col: "#f59e0b" },
        amp: { label: "Ampicillin (10 µg)", zone: 9, status: "Resistant (R)", col: "#ef4444" }
      };
      const render = (k) => {
        const s = specs[k];
        const view = document.getElementById("sim-kirby-view");
        if (!view) return;
        view.innerHTML = `
          <div style="width:120px;height:120px;border-radius:50%;background:radial-gradient(circle, #ffffff 0 10px, rgba(255,255,255,0.12) 11px ${s.zone * 1.9}px, rgba(245,158,11,0.38) ${s.zone * 1.9 + 1}px);border:3px solid ${s.col};display:grid;place-items:center;">
            <span style="font-size:0.68rem;font-weight:900;color:#111;">${k.toUpperCase()}</span>
          </div>
          <div><strong>${s.label}</strong> • Zone Diameter: <strong>${s.zone} mm</strong> → <span style="color:${s.col};font-weight:800;">${s.status}</span></div>
        `;
      };
      document.querySelectorAll("[data-abx]").forEach((b) => b.addEventListener("click", () => {
        document.querySelectorAll("[data-abx]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        render(b.dataset.abx);
      }));
      render("cip");
    } else if (lab.simType === "gel") {
      let uv = true, run = true;
      const render = () => {
        const view = document.getElementById("sim-gel-view");
        if (!view) return;
        const bg = uv ? "#09061a" : "#e2e8f0";
        const band = uv ? "#38bdf8" : "#475569";
        const pos = run ? [26, 48, 72, 95] : [14, 14, 14, 14];
        view.innerHTML = `
          <div style="width:280px;height:115px;border-radius:10px;background:${bg};padding:10px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;border:2px solid var(--accent-1);">
            ${[0, 1, 2, 3].map((lane, i) => `
              <div style="position:relative;border-left:1px dashed rgba(255,255,255,0.12);border-right:1px dashed rgba(255,255,255,0.12);">
                <div style="height:6px;background:rgba(255,255,255,0.35);margin-bottom:4px;"></div>
                ${i === 0 ? pos.map((p) => `<div style="position:absolute;top:${p}px;left:4px;right:4px;height:4px;background:${band};box-shadow:0 0 8px ${band};"></div>`).join("") :
                  `<div style="position:absolute;top:${pos[i]}px;left:4px;right:4px;height:5px;background:${band};box-shadow:0 0 10px ${band};"></div>`}
              </div>
            `).join("")}
          </div>
          <div style="font-size:0.82rem;">Lane 1: 1 kb DNA Ladder • Lane 2: Genomic DNA • Lane 3: Plasmid (~4.8 kb) • Lane 4: PCR Amplicon (~850 bp)</div>
        `;
      };
      document.getElementById("btn-run-gel")?.addEventListener("click", () => { run = !run; render(); });
      document.getElementById("btn-uv-gel")?.addEventListener("click", () => { uv = !uv; render(); });
      render();
    } else if (lab.simType === "hemo") {
      const render = () => {
        const view = document.getElementById("sim-hemo-view");
        if (!view) return;
        const q = [38, 42, 36, 44].map((n) => n + Math.floor(Math.random() * 9 - 4));
        const avg = (q[0] + q[1] + q[2] + q[3]) / 4;
        const conc = (avg * 10000).toExponential(2);
        view.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:180px;">
            ${q.map((c, idx) => `<div style="padding:10px;border:1px solid var(--accent-1);border-radius:8px;font-weight:800;">Q${idx + 1}: ${c}</div>`).join("")}
          </div>
          <div>Mean/Square: <strong>${avg.toFixed(1)}</strong> → Viable Density: <strong>${conc} cells/mL</strong></div>
        `;
      };
      document.getElementById("btn-count-cells")?.addEventListener("click", render);
      render();
    } else {
      const grades = {
        good: { col: "#2563eb", label: "Blue Retained (>5 hrs)", res: "Excellent Quality — Low bacterial dehydrogenase activity" },
        fair: { col: "#60a5fa", label: "Partial Decolorization (2–4 hrs)", res: "Fair Quality — Moderate mesophilic count" },
        poor: { col: "#f8fafc", label: "Colorless (<1 hr)", res: "Poor Quality — Rapid oxygen depletion by heavy flora" }
      };
      const render = (k) => {
        const g = grades[k];
        const view = document.getElementById("sim-mbrt-view");
        if (!view) return;
        view.innerHTML = `
          <div style="width:36px;height:86px;border-radius:0 0 18px 18px;background:${g.col};border:2px solid var(--accent-1);"></div>
          <div><strong>${g.label}</strong><br/><span style="font-size:0.84rem;color:var(--text-muted);">${g.res}</span></div>
        `;
      };
      document.querySelectorAll("[data-milk]").forEach((b) => b.addEventListener("click", () => {
        document.querySelectorAll("[data-milk]").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        render(b.dataset.milk);
      }));
      render("good");
    }
  }

  global.MicroLabs = { LAB_DATA, renderLabsGrid, buildSimulatorHTML, initSimulatorLogic };
})(window);
