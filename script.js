document.addEventListener("DOMContentLoaded", () => {
  const SUPABASE_URL = "https://ifqphesyjrdbdvalfhbp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_PgDKhsv-uB2LXe9nEodAVA_pnvcSh5A";
  const TET_DATE = new Date("2027-02-06T00:00:00+07:00").getTime();
  const SVG_NS = "http://www.w3.org/2000/svg";

  let previewUnlocked = false;
  let allWishes = [];
  let isSubmitting = false;

  // Các cụm hoa trang trí dày hơn dọc theo tán đào
  const CANOPY_CLUSTERS = [
    [526, 54], [492, 92], [386, 92], [616, 104], [198, 134], [824, 114],
    [232, 204], [778, 178], [242, 308], [760, 296], [214, 428], [796, 420],
    [206, 456], [808, 452], [304, 196], [718, 158], [368, 278], [638, 286],
    [445, 198], [552, 194], [326, 382], [690, 378], [472, 295], [538, 305]
  ];

  // Vị trí treo thẻ lời chúc (cân đối 2 bên tán cây)
  const WISH_SPOTS = [
    [526, 68], [392, 104], [610, 116], [214, 148], [808, 130],
    [264, 212], [750, 192], [282, 312], [728, 302], [238, 422],
    [776, 414], [442, 212], [568, 206], [344, 376], [674, 372],
    [488, 154], [652, 154], [324, 254], [702, 246], [504, 344]
  ];

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function drawPeachFlower(parent, cx, cy, scale = 1, fill = "#ff8fa3", stroke = "#c93b5b") {
    const g = createSvgEl("g", { transform: `translate(${cx},${cy}) scale(${scale})` });
    for (let i = 0; i < 5; i++) {
      g.appendChild(createSvgEl("ellipse", {
        cx: 0, cy: -8.5, rx: 5.8, ry: 9.2,
        fill, stroke, "stroke-width": "0.9",
        transform: `rotate(${i * 72})`
      }));
    }
    g.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 3.1, fill: "#ffd166" }));
    parent.appendChild(g);
  }

  function renderTreeDetails() {
    const foliage = document.getElementById("foliageLayer");
    const ambient = document.getElementById("ambientBlossoms");
    if (!foliage || !ambient) return;
    foliage.innerHTML = "";
    ambient.innerHTML = "";

    CANOPY_CLUSTERS.forEach(([x, y], idx) => {
      // Lá non + nụ đào quanh cụm
      for (let k = -1; k <= 1; k++) {
        foliage.appendChild(createSvgEl("ellipse", {
          cx: x + k * 14, cy: y + (idx % 2 === 0 ? -10 : 10),
          rx: 7, ry: 3.4,
          transform: `rotate(${k * 28} ${x + k * 14} ${y + (idx % 2 === 0 ? -10 : 10)})`,
          fill: "#52b788", opacity: "0.85"
        }));
      }
      // Cụm hoa đào 3 bông mỗi nhánh
      drawPeachFlower(ambient, x, y, 0.92, idx % 3 === 0 ? "#ffb3c6" : "#ff758f", "#c93b5b");
      drawPeachFlower(ambient, x - 18, y + 6, 0.68, "#ffc2d1", "#d64568");
      drawPeachFlower(ambient, x + 19, y - 5, 0.65, "#ff8fa3", "#b83252");
    });
  }
  renderTreeDetails();

  // ================= ĐẾM NGƯỢC =================
  function isTetUnlocked() {
    return previewUnlocked || Date.now() >= TET_DATE;
  }

  function updateCountdown() {
    const diff = TET_DATE - Date.now();
    const statusEl = document.getElementById("tetStatus");
    if (diff <= 0) {
      if (statusEl) statusEl.textContent = "🎆 ĐÃ ĐẾN GIAO THỪA 2027! Bấm vào hoa đào để đọc lời chúc! 🎆";
      ["days", "hours", "minutes", "seconds"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = "00";
      });
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff / 3600000) % 24);
    const m = Math.floor((diff / 60000) % 60);
    const s = Math.floor((diff / 1000) % 60);
    document.getElementById("days").textContent = String(d).padStart(2, "0");
    document.getElementById("hours").textContent = String(h).padStart(2, "0");
    document.getElementById("minutes").textContent = String(m).padStart(2, "0");
    document.getElementById("seconds").textContent = String(s).padStart(2, "0");
  }
  setInterval(updateCountdown, 1000);
  updateCountdown();

  // ================= SUPABASE REST =================
  async function fetchWishesApi() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wishes?select=*&order=created_at.asc`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }

  async function insertWishApi(payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wishes`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(await res.text());
  }

  // ================= HOA LỜI CHÚC =================
  const wishLayer = document.getElementById("wishBlossoms");
  const wishCountEl = document.getElementById("wishCount");
  const tipEl = document.getElementById("treeHoverTip");

  function renderWishBlossoms() {
    if (!wishLayer) return;
    wishLayer.innerHTML = "";
    wishCountEl.textContent = allWishes.length;
    const unlocked = isTetUnlocked();

    allWishes.forEach((wish, idx) => {
      const spot = WISH_SPOTS[idx % WISH_SPOTS.length];
      const ring = Math.floor(idx / WISH_SPOTS.length);
      const cx = spot[0] + ((ring * 23) % 33) - 16;
      const cy = spot[1] + ((ring * 19) % 27) - 13;

      const node = createSvgEl("g", { class: "wish-flower-node" });
      drawPeachFlower(node, cx, cy, 1.38, "#ffe5ec", "#ffd166");

      node.appendChild(createSvgEl("line", {
        x1: cx, y1: cy + 8, x2: cx, y2: cy + 23,
        stroke: "#ffd166", "stroke-width": "1.6"
      }));
      node.appendChild(createSvgEl("rect", {
        x: cx - 16, y: cy + 21, width: 32, height: 17, rx: 5,
        fill: unlocked ? "#2b9348" : "#8b1419",
        stroke: "#ffd166", "stroke-width": "1.3"
      }));
      const txt = createSvgEl("text", {
        x: cx, y: cy + 33, "text-anchor": "middle",
        fill: "#fff8eb", "font-size": "9.5", "font-weight": "700"
      });
      txt.textContent = unlocked ? "MỞ" : "🔒";
      node.appendChild(txt);

      node.addEventListener("mouseenter", () => {
        tipEl.textContent = `Từ ${wish.author} → ${wish.recipient || "Mọi người"} (${unlocked ? "Bấm để đọc" : "Khóa tới Giao thừa"})`;
        tipEl.classList.remove("hidden");
      });
      node.addEventListener("mouseleave", () => tipEl.classList.add("hidden"));
      node.addEventListener("click", () => openReadModal(wish));
      wishLayer.appendChild(node);
    });
  }

  async function loadWishes() {
    try {
      allWishes = await fetchWishesApi();
      renderWishBlossoms();
    } catch (err) {
      console.error(err);
    }
  }
  loadWishes();
  setInterval(loadWishes, 12000);

  // ================= MODAL ĐỌC & GỬI =================
  const readModal = document.getElementById("readModal");
  function openReadModal(wish) {
    const unlocked = isTetUnlocked();
    document.getElementById("readTitle").textContent = `Từ ${wish.author} gửi ${wish.recipient || "Mọi người"}`;
    if (unlocked) {
      document.getElementById("readBadge").textContent = "🌸 LỜI CHÚC ĐẦU NĂM 2027";
      document.getElementById("readBody").textContent = wish.message;
      const dt = wish.created_at ? new Date(wish.created_at).toLocaleString("vi-VN") : "";
      document.getElementById("readMeta").textContent = dt ? `Đã treo lúc: ${dt}` : "";
    } else {
      document.getElementById("readBadge").textContent = "🔒 ĐANG NIÊM PHONG CHỜ GIAO THỪA";
      document.getElementById("readBody").textContent = "Lời chúc đang giữ kín trên cây đào. Đúng 00:00 ngày 06/02/2027 sẽ tự mở khóa!";
      document.getElementById("readMeta").textContent = "";
    }
    readModal.classList.remove("hidden");
  }
  document.getElementById("closeReadModal")?.addEventListener("click", () => readModal.classList.add("hidden"));
  readModal?.addEventListener("click", (e) => { if (e.target === readModal) readModal.classList.add("hidden"); });

  const writeModal = document.getElementById("writeModal");
  document.getElementById("openWriteBtn")?.addEventListener("click", () => writeModal.classList.remove("hidden"));
  document.getElementById("closeWriteModal")?.addEventListener("click", () => writeModal.classList.add("hidden"));
  writeModal?.addEventListener("click", (e) => { if (e.target === writeModal) writeModal.classList.add("hidden"); });

  document.getElementById("wishForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const author = document.getElementById("authorInput").value.trim();
    const recipient = document.getElementById("recipientInput").value.trim() || "Mọi người";
    const message = document.getElementById("messageInput").value.trim();
    if (!author || !message) return;

    const spot = WISH_SPOTS[allWishes.length % WISH_SPOTS.length];
    const btn = document.getElementById("submitWishBtn");
    isSubmitting = true;
    btn.disabled = true;
    btn.textContent = "Đang treo lên cây...";

    try {
      await insertWishApi({
        author, recipient, message,
        flower_x: Math.round((spot[0] / 1000) * 100),
        flower_y: Math.round((spot[1] / 600) * 100),
        petal_color: "#ff8fa3"
      });
      document.getElementById("wishForm").reset();
      writeModal.classList.add("hidden");
      await loadWishes();
      launchBurst(window.innerWidth / 2, window.innerHeight / 3);
    } catch (err) {
      alert("Gửi chưa thành công, thử lại nhé!");
      console.error(err);
    } finally {
      isSubmitting = false;
      btn.disabled = false;
      btn.textContent = "🌸 Nở hoa & treo lời chúc";
    }
  });

  document.getElementById("togglePreviewUnlock")?.addEventListener("click", (e) => {
    previewUnlocked = !previewUnlocked;
    e.currentTarget.textContent = previewUnlocked ? "🔒 Khóa lại chờ Giao thừa" : "🔓 Xem thử mở khóa";
    renderWishBlossoms();
  });

  // ================= NHẠC & PHÁO HOA =================
  const bgMusic = document.getElementById("bgMusic");
  const toggleMusicBtn = document.getElementById("toggleMusic");
  let isPlaying = false;
  toggleMusicBtn?.addEventListener("click", async () => {
    if (!bgMusic) return;
    if (!isPlaying) {
      try {
        await bgMusic.play();
        isPlaying = true;
        toggleMusicBtn.textContent = "🎵 Nhạc Tết: BẬT";
      } catch {
        toggleMusicBtn.textContent = "🎵 Lỗi nguồn nhạc";
      }
    } else {
      bgMusic.pause();
      isPlaying = false;
      toggleMusicBtn.textContent = "🎵 Nhạc Tết: TẮT";
    }
  });

  const fwCanvas = document.getElementById("fireworksCanvas");
  const fwCtx = fwCanvas ? fwCanvas.getContext("2d") : null;
  let effectsEnabled = true;
  let particles = [];
  let petals = [];

  function resizeCanvas() {
    if (!fwCanvas) return;
    fwCanvas.width = window.innerWidth;
    fwCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function initPetals() {
    if (!fwCanvas) return;
    petals = [];
    const count = Math.min(28, Math.floor(window.innerWidth / 45));
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * fwCanvas.width, y: Math.random() * fwCanvas.height,
        r: Math.random() * 3.8 + 2.8, speedY: Math.random() * 1 + 0.45,
        speedX: Math.random() * 0.7 - 0.35, swing: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? "#ff8fa3" : "#ffd166"
      });
    }
  }
  initPetals();

  document.getElementById("toggleFireworks")?.addEventListener("click", (e) => {
    effectsEnabled = !effectsEnabled;
    e.currentTarget.textContent = effectsEnabled ? "🎆 Hiệu ứng: BẬT" : "🎆 Hiệu ứng: TẮT";
    if (!effectsEnabled && fwCtx) {
      particles = [];
      fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    }
  });

  function launchBurst(x, y) {
    if (!effectsEnabled) return;
    const colors = ["#ffd166", "#ff4d6d", "#ff9f1c", "#4dffb8", "#ffffff"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 52; i++) {
      const a = (Math.PI * 2 * i) / 52;
      const sp = Math.random() * 4.2 + 1.5;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, alpha: 1, radius: Math.random() * 2 + 2, color });
    }
  }

  setInterval(() => {
    if (effectsEnabled && fwCanvas && Math.random() < 0.65) {
      launchBurst(Math.random() * fwCanvas.width * 0.8 + fwCanvas.width * 0.1, Math.random() * fwCanvas.height * 0.4 + 45);
    }
  }, 1400);

  function animateEffects() {
    if (fwCtx && fwCanvas) {
      fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
      if (effectsEnabled) {
        for (const pt of petals) {
          pt.swing += 0.03;
          pt.y += pt.speedY;
          pt.x += pt.speedX + Math.sin(pt.swing) * 0.35;
          if (pt.y > fwCanvas.height + 10) { pt.y = -10; pt.x = Math.random() * fwCanvas.width; }
          fwCtx.save();
          fwCtx.globalAlpha = 0.72;
          fwCtx.fillStyle = pt.color;
          fwCtx.beginPath();
          fwCtx.ellipse(pt.x, pt.y, pt.r * 1.2, pt.r * 0.7, pt.swing, 0, Math.PI * 2);
          fwCtx.fill();
          fwCtx.restore();
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.alpha -= 0.016;
          if (p.alpha <= 0) { particles.splice(i, 1); continue; }
          fwCtx.globalAlpha = Math.max(0, p.alpha);
          fwCtx.fillStyle = p.color;
          fwCtx.beginPath();
          fwCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          fwCtx.fill();
        }
        fwCtx.globalAlpha = 1;
      }
    }
    requestAnimationFrame(animateEffects);
  }
  animateEffects();
});
