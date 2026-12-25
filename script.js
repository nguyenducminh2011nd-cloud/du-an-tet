document.addEventListener("DOMContentLoaded", () => {
  const SUPABASE_URL = "https://ifqphesyjrdbdvalfhbp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_PgDKhsv-uB2LXe9nEodAVA_pnvcSh5A";

  const TET_DATE = new Date("2027-02-06T00:00:00+07:00").getTime();
  const SVG_NS = "http://www.w3.org/2000/svg";

  let previewUnlocked = false;
  let allWishes = [];
  let isSubmitting = false;

  const isLegacyJwt = SUPABASE_KEY.startsWith("eyJ");
  const supabaseClient = isLegacyJwt && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

  // Tọa độ các cụm hoa trang trí nền dọc tán cây (viewBox 1000x580)
  const AMBIENT_FLOWERS = [
    [255, 182], [212, 118], [285, 296], [232, 392], [224, 426],
    [355, 218], [402, 96], [520, 62], [655, 190], [765, 156],
    [804, 94], [735, 278], [784, 388], [792, 424], [460, 215],
    [555, 210], [335, 360], [684, 358], [495, 162], [440, 325]
  ];

  // Tọa độ các bông hoa lời chúc (tương tác được)
  const WISH_SPOTS = [
    [520, 70], [408, 102], [222, 126], [268, 186], [362, 214],
    [658, 186], [766, 156], [802, 102], [295, 292], [728, 276],
    [242, 388], [776, 386], [442, 250], [568, 242], [334, 358],
    [682, 356], [228, 426], [790, 422], [494, 156], [612, 134]
  ];

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function drawBlossom(parent, cx, cy, scale = 1, fill = "#ff8fa3", stroke = "#d64568") {
    const g = createSvgEl("g", { transform: `translate(${cx},${cy}) scale(${scale})` });
    for (let i = 0; i < 5; i++) {
      const angle = i * 72;
      g.appendChild(createSvgEl("ellipse", {
        cx: 0, cy: -9, rx: 6.2, ry: 9.5,
        fill, stroke, "stroke-width": "1",
        transform: `rotate(${angle})`
      }));
    }
    g.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 3.4, fill: "#ffd166" }));
    parent.appendChild(g);
  }

  function renderAmbientTree() {
    const layer = document.getElementById("ambientBlossoms");
    if (!layer) return;
    layer.innerHTML = "";
    AMBIENT_FLOWERS.forEach(([x, y], i) => {
      drawBlossom(layer, x, y, 0.72 + (i % 3) * 0.14, i % 4 === 0 ? "#ffb3c6" : "#ff758f", "#c93b5b");
      if (i % 2 === 0) {
        layer.appendChild(createSvgEl("circle", {
          cx: x + 16, cy: y - 9, r: 4.5,
          fill: "#95d5b2", stroke: "#40916c", "stroke-width": "1"
        }));
      }
    });
  }
  renderAmbientTree();

  // ================= 1. ĐẾM NGƯỢC =================
  function isTetUnlocked() {
    return previewUnlocked || Date.now() >= TET_DATE;
  }

  function updateCountdown() {
    const diff = TET_DATE - Date.now();
    if (diff <= 0) {
      document.getElementById("tetStatus").textContent = "🎆 ĐÃ ĐẾN GIAO THỪA 2027! Bấm vào từng bông hoa đào để đọc lời chúc! 🎆";
      ["days", "hours", "minutes", "seconds"].forEach(id => {
        document.getElementById(id).textContent = "00";
      });
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / 1000 / 60) % 60);
    const s = Math.floor((diff / 1000) % 60);

    document.getElementById("days").textContent = String(d).padStart(2, "0");
    document.getElementById("hours").textContent = String(h).padStart(2, "0");
    document.getElementById("minutes").textContent = String(m).padStart(2, "0");
    document.getElementById("seconds").textContent = String(s).padStart(2, "0");
  }
  setInterval(updateCountdown, 1000);
  updateCountdown();

  // ================= 2. KẾT NỐI SUPABASE (GIỮ NGUYÊN) =================
  async function fetchWishesApi() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from("wishes")
        .select("*")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    }

    const res = await fetch(`${SUPABASE_URL}/rest/v1/wishes?select=*&order=created_at.asc`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      }
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  }

  async function insertWishApi(payload) {
    if (supabaseClient) {
      const { error } = await supabaseClient.from("wishes").insert([payload]);
      if (error) throw error;
      return;
    }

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

  // ================= 3. VẼ HOA LỜI CHÚC TRÊN CÂY =================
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
      const extraRing = Math.floor(idx / WISH_SPOTS.length);
      const cx = spot[0] + ((extraRing * 23) % 37) - 18;
      const cy = spot[1] + ((extraRing * 17) % 29) - 14;

      const node = createSvgEl("g", { class: "wish-flower-node" });
      drawBlossom(node, cx, cy, 1.32, "#ffd6e0", "#ffd166");

      // Dây treo & thẻ nhỏ biểu thị trạng thái khóa/mở
      node.appendChild(createSvgEl("line", {
        x1: cx, y1: cy + 8, x2: cx, y2: cy + 20,
        stroke: "#ffd166", "stroke-width": "1.6"
      }));
      node.appendChild(createSvgEl("rect", {
        x: cx - 12, y: cy + 18, width: 24, height: 15, rx: 4,
        fill: unlocked ? "#2b9348" : "#8b1419",
        stroke: "#ffd166", "stroke-width": "1.2"
      }));
      const label = createSvgEl("text", {
        x: cx, y: cy + 29, "text-anchor": "middle",
        fill: "#fff8eb", "font-size": "9", "font-weight": "700"
      });
      label.textContent = unlocked ? "MỞ" : "🔒";
      node.appendChild(label);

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
    } catch (error) {
      console.error("Lỗi tải lời chúc:", error);
      tipEl.textContent = "Chưa tải được lời chúc từ Supabase — kiểm tra lại RLS bảng wishes.";
      tipEl.classList.remove("hidden");
    }
  }
  setInterval(loadWishes, 12000);

  // Modal đọc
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
      document.getElementById("readBody").textContent = "Lời chúc đang giữ kín trên cây đào. Đúng 00:00 ngày 06/02/2027 sẽ tự động mở khóa!";
      document.getElementById("readMeta").textContent = "";
    }
    readModal.classList.remove("hidden");
  }
  document.getElementById("closeReadModal")?.addEventListener("click", () => readModal.classList.add("hidden"));

  // Modal gửi
  const writeModal = document.getElementById("writeModal");
  document.getElementById("openWriteBtn")?.addEventListener("click", () => writeModal.classList.remove("hidden"));
  document.getElementById("closeWriteModal")?.addEventListener("click", () => writeModal.classList.add("hidden"));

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
        author,
        recipient,
        message,
        flower_x: Math.round((spot[0] / 1000) * 100),
        flower_y: Math.round((spot[1] / 580) * 100),
        petal_color: "#ff8fa3"
      });
      document.getElementById("wishForm").reset();
      writeModal.classList.add("hidden");
      await loadWishes();
      launchBurst(window.innerWidth / 2, window.innerHeight / 3);
    } catch (error) {
      alert("Gửi chưa thành công, thử lại nhé!");
      console.error(error);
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

  loadWishes();

  // ================= 4. NHẠC & PHÁO HOA =================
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
    petals = [];
    const count = Math.min(30, Math.floor(window.innerWidth / 40));
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * fwCanvas.width,
        y: Math.random() * fwCanvas.height,
        r: Math.random() * 4 + 3,
        speedY: Math.random() * 1.1 + 0.5,
        speedX: Math.random() * 0.8 - 0.4,
        swing: Math.random() * Math.PI * 2,
        color: Math.random() > 0.4 ? "#ff8fa3" : "#ffd166"
      });
    }
  }
  initPetals();

  document.getElementById("toggleFireworks")?.addEventListener("click", (e) => {
    effectsEnabled = !effectsEnabled;
    e.currentTarget.textContent = effectsEnabled ? "🎆 Hiệu ứng: BẬT" : "🎆 Hiệu ứng: TẮT";
    if (!effectsEnabled) {
      particles = [];
      fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    }
  });

  function launchBurst(x, y) {
    if (!effectsEnabled) return;
    const colors = ["#ffd166", "#ff4d6d", "#ff9f1c", "#4dffb8", "#ffffff"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 56; i++) {
      const angle = (Math.PI * 2 * i) / 56;
      const speed = Math.random() * 4.4 + 1.6;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        radius: Math.random() * 2 + 2.2,
        color
      });
    }
  }

  setInterval(() => {
    if (effectsEnabled && Math.random() < 0.7) {
      launchBurst(
        Math.random() * fwCanvas.width * 0.8 + fwCanvas.width * 0.1,
        Math.random() * fwCanvas.height * 0.45 + 50
      );
    }
  }, 1300);

  function animateEffects() {
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    if (effectsEnabled) {
      for (const pt of petals) {
        pt.swing += 0.03;
        pt.y += pt.speedY;
        pt.x += pt.speedX + Math.sin(pt.swing) * 0.4;
        if (pt.y > fwCanvas.height + 10) {
          pt.y = -10;
          pt.x = Math.random() * fwCanvas.width;
        }
        fwCtx.save();
        fwCtx.globalAlpha = 0.75;
        fwCtx.fillStyle = pt.color;
        fwCtx.beginPath();
        fwCtx.ellipse(pt.x, pt.y, pt.r * 1.2, pt.r * 0.7, pt.swing, 0, Math.PI * 2);
        fwCtx.fill();
        fwCtx.restore();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.016;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        fwCtx.globalAlpha = Math.max(0, p.alpha);
        fwCtx.fillStyle = p.color;
        fwCtx.beginPath();
        fwCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        fwCtx.fill();
      }
      fwCtx.globalAlpha = 1;
    }
    requestAnimationFrame(animateEffects);
  }
  animateEffects();
});
