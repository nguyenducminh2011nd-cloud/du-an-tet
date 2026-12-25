(() => {
  "use strict";

  // Mốc Giao thừa Mùng 1 Tết Đinh Mùi 2027 (GMT+7)
  const TET_TARGET = new Date("2027-02-06T00:00:00+07:00").getTime();
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const WISHES = [
    {
      tag: "ĐÊM GIAO THỪA",
      title: "Pháo Hoa Rực Rỡ Chào 2027",
      text: "Chúc năm mới nhiều cú bứt phá ngoạn mục, mọi khó khăn hóa nhẹ tênh, bước sang trang mới thật nhiều năng lượng tích cực."
    },
    {
      tag: "HỌC TẬP & THI CỬ",
      title: "Bút Sắc Tâm An",
      text: "Đề trúng tủ, làm bài mượt tay, giữ vững phong độ qua mọi kỳ kiểm tra và chạm đúng mục tiêu đã đặt ra."
    },
    {
      tag: "ĐỒNG ĐỘI & BẠN BÈ",
      title: "Keo Nào Cũng Thắng",
      text: "Chúc hội anh em năm Đinh Mùi gắn kết, ping xanh rì, ý tưởng nào cũng chốt kịp deadline."
    },
    {
      tag: "SỨC KHỎE & BÌNH AN",
      title: "Đủ Giấc Ngủ • Vững Tinh Thần",
      text: "Gia đình luôn khỏe mạnh, nhà cửa ấm êm, mỗi ngày đều có lý do để mỉm cười."
    }
  ];

  const FORTUNES = [
    { level: "THƯỢNG CÁT", heading: "Kim Mã Khai Xuân", desc: "Tư duy sáng, dễ gặp người hỗ trợ đúng lúc; hợp bắt đầu một dự án nhỏ.", quest: "Thử thách: Gửi 1 lời chúc cho người bạn lâu chưa nhắn." },
    { level: "ĐẠI CÁT", heading: "Đào Nở Đúng Độ", desc: "Vận học tập và thi cử lên rõ rệt nếu giữ nhịp đều mỗi ngày.", quest: "Thử thách: Chụp 1 ảnh bầu trời sáng Mùng 1 để lưu kỷ niệm." },
    { level: "CÁT LỢI", heading: "Gió Thuận Đầu Năm", desc: "Các mối quan hệ hài hòa, dễ chốt kèo chung với bạn bè.", quest: "Thử thách: Viết 1 mục tiêu duy nhất cho quý I/2027." },
    { level: "BÌNH AN", heading: "Tĩnh Tại Tích Lũy", desc: "Năm nay hợp dọn gọn nền tảng, bớt ôm đồm và ưu tiên giấc ngủ.", quest: "Thử thách: Dành 15 phút dọn sạch màn hình/bàn học trước Tết." }
  ];

  const DEFAULT_WALL = [
    { author: "Minh", tag: "Học tập & Code", text: "Năm 2027 deploy mượt, không bug lúc nửa đêm!" },
    { author: "Gia đình", tag: "Gia đình", text: "Cả nhà mạnh khỏe, sum vầy đủ đầy." },
    { author: "Hội 10A9", tag: "Bạn bè", text: "Hẹn nhau đủ mặt sau kỳ nghỉ Tết." }
  ];

  // ---------- DOM refs ----------
  const canvas = document.getElementById("fireworks-canvas");
  const ctx = canvas.getContext("2d");
  const comboPill = document.getElementById("combo-pill");

  const btnBurst = document.getElementById("btn-burst");
  const btnFx = document.getElementById("btn-fx");
  const btnSfx = document.getElementById("btn-sfx");
  const btnMusic = document.getElementById("btn-music");

  // ---------- State ----------
  let fxEnabled = !REDUCED_MOTION;
  let sfxEnabled = true;
  let musicPlaying = false;
  let tabHidden = false;
  let lastClickTime = 0;
  let comboCount = 0;
  let lastDrawnFortune = null;
  let wallFilter = "all";
  let previewUnlocked = false;

  // ---------- Web Audio nhẹ (không cần file mp3) ----------
  let audioCtx = null;
  let musicTimer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playFireworkSound(isCombo) {
    if (!sfxEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = isCombo ? "triangle" : "sine";
    osc.frequency.setValueAtTime(isCombo ? 520 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.24);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  const NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];
  let noteIdx = 0;

  function toggleMusic() {
    ensureAudio();
    musicPlaying = !musicPlaying;
    btnMusic.setAttribute("aria-pressed", String(musicPlaying));
    btnMusic.textContent = musicPlaying ? "♫ Nhạc Tết: BẬT" : "♫ Nhạc Tết: TẮT";

    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (musicPlaying && audioCtx) {
      musicTimer = setInterval(() => {
        if (tabHidden) return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(NOTES[noteIdx % NOTES.length], now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.03, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.48);
        noteIdx++;
      }, 520);
    }
  }

  // ---------- Pháo hoa 2 pha + trail + tự giảm tải ----------
  const rockets = [];
  const sparks = [];
  const MAX_SPARKS = 650;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pickPalette(goldenMode) {
    if (goldenMode) return ["#ffd166", "#ffb703", "#ff9ebb", "#fff3b0"];
    const sets = [
      ["#ff595e", "#ffca3a", "#fff1b6"],
      ["#ff9f1c", "#ffbf69", "#ff4d6d"],
      ["#ffd166", "#f77f00", "#fcbf49"]
    ];
    return sets[Math.floor(Math.random() * sets.length)];
  }

  function spawnBurst(targetX, targetY, goldenMode = false) {
    if (!fxEnabled) return;
    const startX = targetX + (Math.random() - 0.5) * 80;
    const startY = window.innerHeight + 10;
    rockets.push({
      x: startX,
      y: startY,
      tx: targetX,
      ty: targetY,
      vy: -11.5 - Math.random() * 3,
      golden: goldenMode
    });
  }

  function explode(x, y, goldenMode) {
    const isWillow = !goldenMode && Math.random() > 0.55;
    const count = isWillow ? 52 : 40;
    const palette = pickPalette(goldenMode);

    for (let i = 0; i < count; i++) {
      if (sparks.length >= MAX_SPARKS) sparks.shift();
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = isWillow ? 1.8 + Math.random() * 3.8 : 2.2 + Math.random() * 5.2;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isWillow ? 1.2 : 0),
        gravity: isWillow ? 0.11 : 0.065,
        drag: isWillow ? 0.965 : 0.955,
        alpha: 1,
        decay: 0.012 + Math.random() * 0.014,
        size: goldenMode ? 2.8 : 2.2,
        color: palette[i % palette.length]
      });
    }
    playFireworkSound(goldenMode);
  }

  function stepFireworks() {
    if (!tabHidden) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(25, 5, 5, 0.22)";
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

      if (fxEnabled) {
        ctx.globalCompositeOperation = "lighter";

        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.y += r.vy;
          r.x += (r.tx - r.x) * 0.07;
          r.vy *= 0.985;

          ctx.fillStyle = r.golden ? "#ffd166" : "#ff9f1c";
          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
          ctx.fill();

          if (r.y <= r.ty || r.vy >= -2) {
            explode(r.x, r.ty, r.golden);
            rockets.splice(i, 1);
          }
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const p = sparks[i];
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(p.alpha, 0);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
    requestAnimationFrame(stepFireworks);
  }

  function triggerComboBurst(x, y) {
    const now = Date.now();
    comboCount = now - lastClickTime < 1500 ? comboCount + 1 : 1;
    lastClickTime = now;
    const isCombo = comboCount >= 3;
    comboPill.hidden = !isCombo;
    if (isCombo) comboPill.textContent = `COMBO KIM HOA x${comboCount}`;
    spawnBurst(x, y, isCombo);
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("button, input, textarea, select, .card, .envelope-card, .wish-item")) return;
    triggerComboBurst(e.clientX, e.clientY);
  });

  btnBurst.addEventListener("click", () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnBurst(w * 0.25, h * 0.28, false);
    setTimeout(() => spawnBurst(w * 0.75, h * 0.24, true), 180);
    setTimeout(() => spawnBurst(w * 0.5, h * 0.2, true), 360);
  });

  btnFx.addEventListener("click", () => {
    fxEnabled = !fxEnabled;
    btnFx.setAttribute("aria-pressed", String(fxEnabled));
    btnFx.textContent = fxEnabled ? "✧ Hiệu ứng: BẬT" : "✧ Hiệu ứng: TẮT";
    if (!fxEnabled) {
      rockets.length = 0;
      sparks.length = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  });

  btnSfx.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    btnSfx.setAttribute("aria-pressed", String(sfxEnabled));
    btnSfx.textContent = sfxEnabled ? "♪ Tiếng pháo: BẬT" : "♪ Tiếng pháo: TẮT";
  });

  btnMusic.addEventListener("click", toggleMusic);

  document.addEventListener("visibilitychange", () => {
    tabHidden = document.hidden;
  });

  window.addEventListener("resize", resizeCanvas);

  // ---------- Đếm ngược ----------
  const elDays = document.getElementById("cd-days");
  const elHours = document.getElementById("cd-hours");
  const elMins = document.getElementById("cd-mins");
  const elSecs = document.getElementById("cd-secs");
  const elEyebrow = document.getElementById("cd-eyebrow");
  const elMsg = document.getElementById("cd-message");

  function updateCountdown() {
    const diff = TET_TARGET - Date.now();
    if (diff <= 0) {
      elDays.textContent = "00";
      elHours.textContent = "00";
      elMins.textContent = "00";
      elSecs.textContent = "00";
      elEyebrow.textContent = "KHOẢNH KHẮC XUÂN ĐINH MÙI 2027";
      elMsg.textContent = "Chúc Mừng Năm Mới 2027! Bấm Bắn pháo để mở màn năm rực rỡ.";
      return;
    }
    const sec = Math.floor(diff / 1000);
    const days = Math.floor(sec / 86400);
    const hours = Math.floor((sec % 86400) / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;

    elDays.textContent = String(days).padStart(2, "0");
    elHours.textContent = String(hours).padStart(2, "0");
    elMins.textContent = String(mins).padStart(2, "0");
    elSecs.textContent = String(secs).padStart(2, "0");

    if (sec <= 60 && sec % 5 === 0 && fxEnabled) {
      spawnBurst(window.innerWidth * (0.2 + Math.random() * 0.6), window.innerHeight * 0.25, true);
    }
  }

  // ---------- Góc Xuân carousel ----------
  let wishIndex = 0;
  const wishTag = document.getElementById("wish-tag");
  const wishTitle = document.getElementById("wish-title");
  const wishText = document.getElementById("wish-text");

  function renderWish() {
    const w = WISHES[wishIndex];
    wishTag.textContent = w.tag;
    wishTitle.textContent = w.title;
    wishText.textContent = w.text;
  }

  document.getElementById("wish-prev").addEventListener("click", () => {
    wishIndex = (wishIndex - 1 + WISHES.length) % WISHES.length;
    renderWish();
  });
  document.getElementById("wish-next").addEventListener("click", () => {
    wishIndex = (wishIndex + 1) % WISHES.length;
    renderWish();
  });

  // ---------- Thiệp lì xì qua link ----------
  const cardForm = document.getElementById("card-form");
  const cardTo = document.getElementById("card-to");
  const cardFrom = document.getElementById("card-from");
  const cardMsg = document.getElementById("card-msg");
  const cardStatus = document.getElementById("card-status");

  const modal = document.getElementById("envelope-modal");
  const envTo = document.getElementById("env-to");
  const envMsg = document.getElementById("env-msg");
  const envFrom = document.getElementById("env-from");

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("to", cardTo.value.trim() || "Bạn");
    url.searchParams.set("from", cardFrom.value.trim() || "Một người bạn");
    url.searchParams.set("msg", cardMsg.value.trim() || "Chúc năm Đinh Mùi 2027 rực rỡ, vạn sự như ý!");
    return url.toString();
  }

  function openEnvelope(to, from, msg) {
    envTo.textContent = `Gửi ${to}`;
    envMsg.textContent = msg;
    envFrom.textContent = `— Từ ${from}`;
    modal.hidden = false;
  }

  function closeEnvelope() {
    modal.hidden = true;
  }

  cardForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const link = buildShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      cardStatus.textContent = "Đã copy link thiệp! Gửi thẳng cho bạn bè là mở ra bao lì xì.";
    } catch {
      cardStatus.textContent = link;
    }
  });

  document.getElementById("card-preview-btn").addEventListener("click", () => {
    openEnvelope(
      cardTo.value.trim() || "Bạn",
      cardFrom.value.trim() || "Một người bạn",
      cardMsg.value.trim() || "Chúc năm Đinh Mùi 2027 rực rỡ, vạn sự như ý!"
    );
  });

  document.getElementById("env-close").addEventListener("click", closeEnvelope);
  document.getElementById("env-close-bg").addEventListener("click", closeEnvelope);
  document.getElementById("env-make-mine").addEventListener("click", () => {
    closeEnvelope();
    cardTo.focus();
  });
  document.getElementById("env-celebrate").addEventListener("click", () => {
    closeEnvelope();
    btnBurst.click();
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("to") || params.get("msg")) {
    openEnvelope(
      params.get("to") || "Bạn",
      params.get("from") || "Một người bạn",
      params.get("msg") || "Chúc năm mới 2027 bình an, phát đạt!"
    );
  }

  // ---------- Hái lộc 1 lần/ngày + xuất ảnh PNG ----------
  const FORTUNE_KEY = "tet2027_fortune_v1";
  const elFortuneDate = document.getElementById("fortune-date");
  const elFortuneLevel = document.getElementById("fortune-level");
  const elFortuneHeading = document.getElementById("fortune-heading");
  const elFortuneDesc = document.getElementById("fortune-desc");
  const elFortuneQuest = document.getElementById("fortune-quest");
  const btnDrawFortune = document.getElementById("btn-draw-fortune");
  const btnSaveFortune = document.getElementById("btn-save-fortune");

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function renderFortune(f) {
    lastDrawnFortune = f;
    elFortuneLevel.textContent = f.level;
    elFortuneHeading.textContent = f.heading;
    elFortuneDesc.textContent = f.desc;
    elFortuneQuest.textContent = f.quest;
    elFortuneQuest.hidden = false;
    btnSaveFortune.disabled = false;
  }

  const savedFortune = JSON.parse(localStorage.getItem(FORTUNE_KEY) || "null");
  if (savedFortune && savedFortune.day === todayKey()) {
    renderFortune(savedFortune.data);
    btnDrawFortune.disabled = true;
    elFortuneDate.textContent = "Đã hái hôm nay";
  }

  btnDrawFortune.addEventListener("click", () => {
    const picked = FORTUNES[Math.floor(Math.random() * FORTUNES.length)];
    renderFortune(picked);
    localStorage.setItem(FORTUNE_KEY, JSON.stringify({ day: todayKey(), data: picked }));
    btnDrawFortune.disabled = true;
    elFortuneDate.textContent = "Đã hái hôm nay";
    spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.3, true);
  });

  btnSaveFortune.addEventListener("click", () => {
    if (!lastDrawnFortune) return;
    const c = document.createElement("canvas");
    c.width = 720;
    c.height = 960;
    const g = c.getContext("2d");

    const grad = g.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, "#9f1919");
    grad.addColorStop(1, "#2a0707");
    g.fillStyle = grad;
    g.fillRect(0, 0, c.width, c.height);

    g.strokeStyle = "#f7d070";
    g.lineWidth = 6;
    g.strokeRect(28, 28, c.width - 56, c.height - 56);

    g.fillStyle = "#f7d070";
    g.textAlign = "center";
    g.font = "bold 28px system-ui, sans-serif";
    g.fillText("LỘC ĐẦU NĂM • ĐINH MÙI 2027", c.width / 2, 130);

    g.font = "bold 46px system-ui, sans-serif";
    g.fillText(lastDrawnFortune.level, c.width / 2, 240);

    g.fillStyle = "#fff5eb";
    g.font = "bold 54px system-ui, sans-serif";
    g.fillText(lastDrawnFortune.heading, c.width / 2, 360);

    g.font = "28px system-ui, sans-serif";
    g.fillText(lastDrawnFortune.desc.slice(0, 48), c.width / 2, 470);
    if (lastDrawnFortune.desc.length > 48) {
      g.fillText(lastDrawnFortune.desc.slice(48), c.width / 2, 512);
    }

    g.fillStyle = "#f7d070";
    g.font = "26px system-ui, sans-serif";
    g.fillText(lastDrawnFortune.quest, c.width / 2, 740);

    const a = document.createElement("a");
    a.download = "loc-tet-2027.png";
    a.href = c.toDataURL("image/png");
    a.click();
  });

  // ---------- Cành đào treo lời chúc (mở lúc Giao thừa) ----------
  const WALL_KEY = "tet2027_wall_v1";
  const wallList = document.getElementById("wall-list");
  const wallForm = document.getElementById("wall-form");
  const wallFilters = document.getElementById("wall-filters");
  const treeLockStatus = document.getElementById("tree-lock-status");
  const btnPreviewTet = document.getElementById("btn-preview-tet");

  function isTetUnlocked() {
    return previewUnlocked || Date.now() >= TET_TARGET;
  }

  function updateTreeLockLabel() {
    if (Date.now() >= TET_TARGET) {
      treeLockStatus.textContent = "Đã mở khóa Giao thừa • Bấm từng thẻ để đọc";
      btnPreviewTet.hidden = true;
    } else if (previewUnlocked) {
      treeLockStatus.textContent = "Đang xem thử chế độ Giao thừa • Bấm thẻ để mở";
    } else {
      const rem = Math.max(0, TET_TARGET - Date.now());
      const days = Math.floor(rem / 86400000);
      const hours = Math.floor((rem % 86400000) / 3600000);
      treeLockStatus.textContent = `Đang khóa • Còn ${days} ngày ${hours} giờ mới mở`;
    }
  }

  function getWallItems() {
    try {
      const parsed = JSON.parse(localStorage.getItem(WALL_KEY) || "null");
      return Array.isArray(parsed) && parsed.length ? parsed : DEFAULT_WALL;
    } catch {
      return DEFAULT_WALL;
    }
  }

  function renderWall() {
    const unlocked = isTetUnlocked();
    updateTreeLockLabel();

    const items = getWallItems().filter((item) => wallFilter === "all" || item.tag === wallFilter);
    wallList.innerHTML = "";

    items.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = `wish-item ornament ${unlocked ? "unlocked" : "locked"}`;
      li.style.transform = `rotate(${((idx % 3) - 1) * 1.2}deg)`;

      const meta = document.createElement("div");
      meta.className = "wish-meta";
      meta.textContent = `${item.author} • ${item.tag}`;

      const p = document.createElement("p");
      p.className = "wish-body-preview";
      p.textContent = item.text;

      const badge = document.createElement("span");
      badge.className = "wish-lock-badge";
      badge.textContent = unlocked ? "🧧 Chạm để mở thiệp" : "🔒 Chờ Giao thừa để mở";

      li.append(meta, p, badge);
      li.addEventListener("click", () => {
        if (!unlocked) {
          openEnvelope(
            "Chưa tới Giao thừa",
            "Cành đào Đinh Mùi 2027",
            `Lời chúc của ${item.author} đang được niêm phong. Đúng 00:00 Mùng 1 Tết (06/02/2027) sẽ mở — hoặc bấm "Xem thử Giao thừa" để test.`
          );
          return;
        }
        openEnvelope(item.tag, item.author, item.text);
        spawnBurst(window.innerWidth * 0.5, window.innerHeight * 0.28, true);
      });

      wallList.appendChild(li);
    });
  }

  btnPreviewTet.addEventListener("click", () => {
    previewUnlocked = !previewUnlocked;
    btnPreviewTet.setAttribute("aria-pressed", String(previewUnlocked));
    btnPreviewTet.textContent = previewUnlocked ? "🔓 Xem thử Giao thừa: BẬT" : "🔓 Xem thử Giao thừa: TẮT";
    renderWall();
  });

  wallForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const author = document.getElementById("wall-author").value.trim();
    const tag = document.getElementById("wall-tag").value;
    const text = document.getElementById("wall-text").value.trim();
    if (!author || !text) return;

    const current = getWallItems();
    current.unshift({ author, tag, text });
    localStorage.setItem(WALL_KEY, JSON.stringify(current.slice(0, 40)));
    wallForm.reset();
    renderWall();
  });

  wallFilters.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    wallFilter = btn.dataset.filter;
    wallFilters.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
    renderWall();
  });

  // ---------- Khởi động ----------
  resizeCanvas();
  renderWish();
  renderWall();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  requestAnimationFrame(stepFireworks);
})();
