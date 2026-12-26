document.addEventListener("DOMContentLoaded", () => {
  const SUPABASE_URL = "https://iuezvuzvnhscxkqdrccp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_o8O08I4ZFykn4f7It54BmA_tr_8lhDq";
  const TET_DATE = new Date("2027-02-06T00:00:00+07:00").getTime();
  const SVG_NS = "http://www.w3.org/2000/svg";
  const COOLDOWN_MS = 30000;
  const FRESH_WINDOW_MS = 24 * 60 * 60 * 1000;
  const COOLDOWN_STORAGE_KEY = "tet2027_last_wish_at";
  const FORTUNE_STORAGE_KEY = "tet2027_daily_fortune_v1";

  const HEXAGRAM_POOL = [
    {
      code: "111111",
      name: "Quẻ 01 • Càn Vi Thiên",
      rank: "Đại cát",
      text: "Năng lượng khởi đầu mạnh mẽ, hợp đặt mục tiêu rõ ràng và giữ nhịp kỷ luật. Tránh nóng vội ở khâu chốt hạ."
    },
    {
      code: "000000",
      name: "Quẻ 02 • Khôn Vi Địa",
      rank: "Cát lợi",
      text: "Hợp tích lũy nền tảng, lắng nghe và phối hợp nhịp nhàng. Lợi về bền bỉ hơn là đánh nhanh."
    },
    {
      code: "101010",
      name: "Quẻ 63 • Ký Tế",
      rank: "Thượng cát",
      text: "Việc đang đi vào guồng, có cơ hội hoàn thành đúng hạn. Càng gần đích càng cần rà soát kỹ chi tiết nhỏ."
    },
    {
      code: "010101",
      name: "Quẻ 64 • Vị Tế",
      rank: "Bình hòa",
      text: "Cục diện còn dang dở để mở ra chu kỳ mới. Chuẩn bị sẵn phương án dự phòng trước khi tăng tốc."
    },
    {
      code: "011110",
      name: "Quẻ 28 • Đại Quá",
      rank: "Cảnh tỉnh",
      text: "Gánh nặng dồn vào một điểm dễ gây quá tải. Chia nhỏ đầu việc và nghỉ đúng lúc để giữ độ sắc bén."
    },
    {
      code: "100110",
      name: "Quẻ 17 • Tùy",
      rank: "Cát",
      text: "Thuận theo thời thế và chọn đúng người đồng hành sẽ bớt hao sức. Giữ nguyên tắc cốt lõi, linh hoạt cách làm."
    },
    {
      code: "110010",
      name: "Quẻ 25 • Vô Vọng",
      rank: "Chính đạo",
      text: "Làm đúng phần việc của mình, không đi đường tắt. Tin vui đến từ sự ổn định chứ không từ may rủi."
    },
    {
      code: "010011",
      name: "Quẻ 48 • Tỉnh",
      rank: "Khai minh",
      text: "Nguồn lực đã có sẵn, quan trọng là biết khơi thông đúng chỗ. Hợp học sâu, sửa gốc và chia sẻ lại."
    }
  ];

  let previewUnlocked = false;
  let allWishes = [];
  let activeWish = null;
  let filterQuery = "";
  let isSubmitting = false;
  let isDrawingFortune = false;

  const CANOPY_CLUSTERS = [
    [526, 54], [492, 92], [386, 92], [616, 104], [198, 134], [824, 114],
    [232, 204], [778, 178], [242, 308], [760, 296], [214, 428], [796, 420],
    [206, 456], [808, 452], [304, 196], [718, 158], [368, 278], [638, 286],
    [445, 198], [552, 194], [326, 382], [690, 378], [472, 295], [538, 305]
  ];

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

  function drawPeachFlower(parent, cx, cy, scale = 1, variant = 0) {
    const palettes = [
      { outer: "#ff758f", inner: "#ffe5ec", edge: "#b5284c", stamen: "#ffd166" },
      { outer: "#ff8fa3", inner: "#fff0f3", edge: "#c93b5b", stamen: "#ffbe0b" },
      { outer: "#ffb3c6", inner: "#ffffff", edge: "#d64568", stamen: "#ffd166" }
    ];
    const pal = palettes[variant % palettes.length];
    const g = createSvgEl("g", { transform: `translate(${cx},${cy}) scale(${scale})` });

    g.appendChild(createSvgEl("circle", { cx: 0, cy: 2, r: 6.5, fill: "#386641", opacity: "0.75" }));

    for (let i = 0; i < 5; i++) {
      const petal = createSvgEl("g", { transform: `rotate(${i * 72})` });
      petal.appendChild(createSvgEl("path", {
        d: "M 0 0 C -9 -6, -10 -18, 0 -22 C 10 -18, 9 -6, 0 0 Z",
        fill: pal.outer, stroke: pal.edge, "stroke-width": "0.9"
      }));
      petal.appendChild(createSvgEl("path", {
        d: "M 0 -2 C -4 -7, -4 -14, 0 -17 C 4 -14, 4 -7, 0 -2 Z",
        fill: pal.inner, opacity: "0.65"
      }));
      g.appendChild(petal);
    }

    for (let j = 0; j < 8; j++) {
      const ang = (j * Math.PI * 2) / 8;
      g.appendChild(createSvgEl("line", {
        x1: 0, y1: 0, x2: Math.cos(ang) * 6.5, y2: Math.sin(ang) * 6.5,
        stroke: pal.stamen, "stroke-width": "1.1", "stroke-linecap": "round"
      }));
      g.appendChild(createSvgEl("circle", {
        cx: Math.cos(ang) * 6.8, cy: Math.sin(ang) * 6.8,
        r: 1.2, fill: "#fff3b0"
      }));
    }
    g.appendChild(createSvgEl("circle", { cx: 0, cy: 0, r: 2.6, fill: "#e09f3e" }));
    parent.appendChild(g);
  }

  function drawBud(parent, cx, cy, angle = 0, scale = 1) {
    const g = createSvgEl("g", { transform: `translate(${cx},${cy}) rotate(${angle}) scale(${scale})` });
    g.appendChild(createSvgEl("path", {
      d: "M 0 6 C -4 2, -4 -4, 0 -9 C 4 -4, 4 2, 0 6 Z",
      fill: "#ff758f", stroke: "#a4133c", "stroke-width": "0.8"
    }));
    g.appendChild(createSvgEl("path", {
      d: "M -3.5 5 Q 0 1 3.5 5 L 2.5 8 L -2.5 8 Z",
      fill: "#52b788"
    }));
    parent.appendChild(g);
  }

  function renderTreeDetails() {
    const foliage = document.getElementById("foliageLayer");
    const ambient = document.getElementById("ambientBlossoms");
    if (!foliage || !ambient) return;
    foliage.innerHTML = "";
    ambient.innerHTML = "";

    CANOPY_CLUSTERS.forEach(([x, y], idx) => {
      for (let k = -1; k <= 1; k++) {
        const lx = x + k * 16;
        const ly = y + (idx % 2 === 0 ? -12 : 11);
        foliage.appendChild(createSvgEl("path", {
          d: `M ${lx - 9} ${ly} Q ${lx} ${ly - 5} ${lx + 9} ${ly} Q ${lx} ${ly + 5} ${lx - 9} ${ly} Z`,
          fill: "#40916c", opacity: "0.82",
          transform: `rotate(${k * 24} ${lx} ${ly})`
        }));
      }

      drawPeachFlower(ambient, x, y, 0.86, idx);
      drawPeachFlower(ambient, x - 20, y + 7, 0.62, idx + 1);
      drawPeachFlower(ambient, x + 21, y - 5, 0.58, idx + 2);
      drawBud(ambient, x + 10, y - 18, 22 + (idx % 3) * 15, 0.9);
      if (idx % 2 === 0) drawBud(ambient, x - 26, y - 10, -35, 0.82);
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

  // ================= HOA LỜI CHÚC & LỌC =================
  const wishLayer = document.getElementById("wishBlossoms");
  const wishCountEl = document.getElementById("wishCount");
  const filteredCountEl = document.getElementById("filteredCount");
  const tipEl = document.getElementById("treeHoverTip");
  const filterInput = document.getElementById("recipientFilterInput");
  const clearFilterBtn = document.getElementById("clearFilterBtn");

  function isFreshWish(wish) {
    if (!wish?.created_at) return false;
    const ts = new Date(wish.created_at).getTime();
    return Number.isFinite(ts) && (Date.now() - ts) <= FRESH_WINDOW_MS;
  }

  function renderWishBlossoms() {
    if (!wishLayer) return;
    wishLayer.innerHTML = "";
    wishCountEl.textContent = allWishes.length;
    const unlocked = isTetUnlocked();
    const q = filterQuery.trim().toLowerCase();

    const matches = allWishes
      .map((wish, idx) => ({ wish, idx }))
      .filter(({ wish }) => !q || String(wish.recipient || "Mọi người").toLowerCase().includes(q));

    if (filteredCountEl) filteredCountEl.textContent = matches.length;

    matches.forEach(({ wish, idx }) => {
      const spot = WISH_SPOTS[idx % WISH_SPOTS.length];
      const ring = Math.floor(idx / WISH_SPOTS.length);
      const cx = spot[0] + ((ring * 23) % 33) - 16;
      const cy = spot[1] + ((ring * 19) % 27) - 13;
      const fresh = isFreshWish(wish);

      const node = createSvgEl("g", {
        class: fresh ? "wish-flower-node wish-flower-node--fresh" : "wish-flower-node"
      });
      drawPeachFlower(node, cx, cy, fresh ? 1.42 : 1.32, idx);

      node.appendChild(createSvgEl("line", {
        x1: cx, y1: cy + 8, x2: cx, y2: cy + 23,
        stroke: "#ffd166", "stroke-width": "1.6"
      }));
      node.appendChild(createSvgEl("rect", {
        x: cx - 16, y: cy + 21, width: 32, height: 17, rx: 5,
        fill: unlocked ? "#2b9348" : "#8b1419",
        stroke: fresh ? "#fff3b0" : "#ffd166", "stroke-width": fresh ? "1.8" : "1.3"
      }));
      const txt = createSvgEl("text", {
        x: cx, y: cy + 33, "text-anchor": "middle",
        fill: "#fff8eb", "font-size": "9.5", "font-weight": "700"
      });
      txt.textContent = unlocked ? "MỞ" : (fresh ? "MỚI" : "🔒");
      node.appendChild(txt);

      node.addEventListener("mouseenter", () => {
        const tag = fresh ? " • 24h" : "";
        tipEl.textContent = `${wish.author} → ${wish.recipient || "Mọi người"}${tag}`;
        tipEl.classList.remove("hidden");
      });
      node.addEventListener("mouseleave", () => tipEl.classList.add("hidden"));
      node.addEventListener("click", () => openReadModal(wish));
      wishLayer.appendChild(node);
    });
  }

  filterInput?.addEventListener("input", (e) => {
    filterQuery = e.target.value;
    clearFilterBtn?.classList.toggle("hidden", !filterQuery.trim());
    renderWishBlossoms();
  });

  clearFilterBtn?.addEventListener("click", () => {
    filterInput.value = "";
    filterQuery = "";
    clearFilterBtn.classList.add("hidden");
    renderWishBlossoms();
  });

  async function loadWishes() {
    try {
      allWishes = await fetchWishesApi();
      if (tipEl) tipEl.classList.add("hidden");
      renderWishBlossoms();
    } catch (err) {
      console.error("Supabase wishes error:", err);
      if (tipEl) {
        tipEl.textContent = `Lỗi tải (${err?.message || "RLS/key"})`;
        tipEl.classList.remove("hidden");
      }
    }
  }
  loadWishes();
  setInterval(loadWishes, 12000);

  function subscribeRealtimeWishes() {
    const wsUrl = `${SUPABASE_URL.replace(/^https/, "wss")}/realtime/v1/websocket?apikey=${encodeURIComponent(SUPABASE_KEY)}&vsn=1.0.0`;
    let socket;
    let heartbeat;
    let reconnectTimer;

    const connect = () => {
      try {
        socket = new WebSocket(wsUrl);
      } catch {
        return;
      }

      socket.onopen = () => {
        socket.send(JSON.stringify({
          topic: "realtime:public:wishes",
          event: "phx_join",
          payload: { config: { broadcast: { self: false }, postgres_changes: [{ event: "*", schema: "public", table: "wishes" }] } },
          ref: "1"
        }));
        heartbeat = setInterval(() => {
          if (socket.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" }));
          }
        }, 25000);
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.event === "postgres_changes") loadWishes();
        } catch {
          // Bỏ qua frame không phải JSON
        }
      };

      socket.onclose = () => {
        clearInterval(heartbeat);
        reconnectTimer = setTimeout(connect, 5000);
      };
    };

    connect();
    window.addEventListener("beforeunload", () => {
      clearInterval(heartbeat);
      clearTimeout(reconnectTimer);
      socket?.close();
    });
  }
  subscribeRealtimeWishes();

  // ================= MODAL ĐỌC, CHIA SẺ THẺ & GỬI =================
  const readModal = document.getElementById("readModal");
  const readActions = document.getElementById("readActions");

  function openReadModal(wish) {
    activeWish = wish;
    const unlocked = isTetUnlocked();
    document.getElementById("readTitle").textContent = `${wish.author} → ${wish.recipient || "Mọi người"}`;
    if (unlocked) {
      document.getElementById("readBadge").textContent = isFreshWish(wish) ? "✨ MỚI 24H" : "🌸 2027";
      document.getElementById("readBody").textContent = wish.message;
      const dt = wish.created_at ? new Date(wish.created_at).toLocaleString("vi-VN") : "";
      document.getElementById("readMeta").textContent = dt;
      readActions?.classList.remove("hidden");
    } else {
      document.getElementById("readBadge").textContent = "🔒 GIAO THỪA";
      document.getElementById("readBody").textContent = "00:00 06/02/2027";
      document.getElementById("readMeta").textContent = "";
      readActions?.classList.add("hidden");
    }
    readModal.classList.remove("hidden");
  }
  document.getElementById("closeReadModal")?.addEventListener("click", () => readModal.classList.add("hidden"));
  readModal?.addEventListener("click", (e) => { if (e.target === readModal) readModal.classList.add("hidden"); });

  document.getElementById("copyWishBtn")?.addEventListener("click", async () => {
    if (!activeWish || !isTetUnlocked()) return;
    const text = `Tết Đinh Mùi 2027 • ${activeWish.author} → ${activeWish.recipient || "Mọi người"}: ${activeWish.message}`;
    try {
      await navigator.clipboard.writeText(text);
      document.getElementById("copyWishBtn").textContent = "✓ Đã chép";
      setTimeout(() => { document.getElementById("copyWishBtn").textContent = "📋 Sao chép"; }, 1600);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  });

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text).split(/\s+/);
    const lines = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  document.getElementById("shareCardBtn")?.addEventListener("click", () => {
    if (!activeWish || !isTetUnlocked()) return;
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 900, 520);
    grad.addColorStop(0, "#5c0c16");
    grad.addColorStop(1, "#180307");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 520);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, 848, 468);

    ctx.fillStyle = "#ffd166";
    ctx.font = "700 24px 'Be Vietnam Pro', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🌸 TẾT ĐINH MÙI 2027 • CÂY HOA ĐÀO LỜI CHÚC", 450, 92);

    ctx.fillStyle = "#ffe8a3";
    ctx.font = "700 32px 'Be Vietnam Pro', sans-serif";
    ctx.fillText(`${activeWish.author}  →  ${activeWish.recipient || "Mọi người"}`, 450, 165);

    ctx.fillStyle = "#fff8eb";
    ctx.font = "600 30px 'Be Vietnam Pro', sans-serif";
    const lines = wrapCanvasText(ctx, `“${activeWish.message}”`, 740).slice(0, 5);
    lines.forEach((line, i) => ctx.fillText(line, 450, 245 + i * 44));

    ctx.fillStyle = "#e6ccb2";
    ctx.font = "400 18px 'Be Vietnam Pro', sans-serif";
    ctx.fillText("Mở khóa Giao thừa 06/02/2027", 450, 462);

    const link = document.createElement("a");
    link.download = "loi-chuc-tet-2027.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  // ================= GIEO QUẺ (6 HÀO • 1 QUẺ/NGÀY) =================
  const fortuneModal = document.getElementById("fortuneModal");
  const fortuneRankEl = document.getElementById("fortuneRank");
  const fortuneMeaningEl = document.getElementById("fortuneMeaning");
  const fortuneDayNoteEl = document.getElementById("fortuneDayNote");
  const hexagramBoxEl = document.getElementById("hexagramLines");
  const drawFortuneBtn = document.getElementById("drawFortuneBtn");

  function getLocalDateKey() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function renderHexagram(code) {
    if (!hexagramBoxEl) return;
    hexagramBoxEl.innerHTML = "";
    const bits = String(code || "101010").padEnd(6, "1").slice(0, 6).split("");
    bits.forEach((bit) => {
      const row = document.createElement("div");
      if (bit === "1") {
        row.className = "yao-row yao-row--yang";
        const bar = document.createElement("span");
        bar.className = "yao-bar";
        row.appendChild(bar);
      } else {
        row.className = "yao-row yao-row--yin";
        const left = document.createElement("span");
        const gap = document.createElement("span");
        const right = document.createElement("span");
        left.className = "yao-bar";
        gap.className = "yao-bar yao-bar--gap";
        right.className = "yao-bar";
        row.append(left, gap, right);
      }
      hexagramBoxEl.appendChild(row);
    });
  }

  function readSavedFortune() {
    try {
      const raw = localStorage.getItem(FORTUNE_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.dateKey === getLocalDateKey() && parsed?.fortune) return parsed.fortune;
      return null;
    } catch {
      return null;
    }
  }

  function syncFortuneUi() {
    const todayKey = getLocalDateKey();
    const saved = readSavedFortune();
    if (saved) {
      renderHexagram(saved.code);
      fortuneRankEl.textContent = `${saved.name} • ${saved.rank}`;
      fortuneMeaningEl.textContent = saved.text;
      fortuneDayNoteEl.textContent = `Quẻ của ngày ${todayKey} — sang ngày mai mới gieo lại.`;
      if (drawFortuneBtn) {
        drawFortuneBtn.disabled = true;
        drawFortuneBtn.textContent = "Đã gieo quẻ hôm nay";
      }
    } else {
      renderHexagram("101010");
      fortuneRankEl.textContent = "Sẵn sàng gieo quẻ";
      fortuneMeaningEl.textContent = "Hệ thống sẽ tung 6 hào mô phỏng và lưu cố định cho hôm nay.";
      fortuneDayNoteEl.textContent = `Ngày ${todayKey} • Còn 1 lượt`;
      if (drawFortuneBtn) {
        drawFortuneBtn.disabled = false;
        drawFortuneBtn.textContent = "🎋 Gieo quẻ hôm nay";
      }
    }
  }

  function drawDailyFortune() {
    if (isDrawingFortune || readSavedFortune()) return;
    isDrawingFortune = true;
    if (drawFortuneBtn) drawFortuneBtn.disabled = true;

    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      const tempCode = Array.from({ length: 6 }, () => (Math.random() > 0.5 ? "1" : "0")).join("");
      renderHexagram(tempCode);
      fortuneRankEl.textContent = `Đang lập hào ${Math.min(ticks, 6)}/6...`;

      if (ticks >= 8) {
        clearInterval(timer);
        const picked = HEXAGRAM_POOL[Math.floor(Math.random() * HEXAGRAM_POOL.length)];
        try {
          localStorage.setItem(FORTUNE_STORAGE_KEY, JSON.stringify({ dateKey: getLocalDateKey(), fortune: picked }));
        } catch {
          // Bỏ qua nếu chặn localStorage
        }
        isDrawingFortune = false;
        syncFortuneUi();
      }
    }, 110);
  }

  document.getElementById("openFortuneBtn")?.addEventListener("click", () => {
    syncFortuneUi();
    fortuneModal.classList.remove("hidden");
  });
  drawFortuneBtn?.addEventListener("click", drawDailyFortune);
  document.getElementById("closeFortuneModal")?.addEventListener("click", () => fortuneModal.classList.add("hidden"));
  fortuneModal?.addEventListener("click", (e) => { if (e.target === fortuneModal) fortuneModal.classList.add("hidden"); });

  // ================= GỬI LỜI CHÚC + CHỐNG SPAM =================
  const writeModal = document.getElementById("writeModal");
  const feedbackEl = document.getElementById("formFeedback");

  function showFeedback(msg) {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.remove("hidden");
  }

  document.getElementById("openWriteBtn")?.addEventListener("click", () => {
    feedbackEl?.classList.add("hidden");
    writeModal.classList.remove("hidden");
  });
  document.getElementById("closeWriteModal")?.addEventListener("click", () => writeModal.classList.add("hidden"));
  writeModal?.addEventListener("click", (e) => { if (e.target === writeModal) writeModal.classList.add("hidden"); });

  document.getElementById("wishForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const lastSent = Number(localStorage.getItem(COOLDOWN_STORAGE_KEY) || 0);
    const remainSec = Math.ceil((COOLDOWN_MS - (Date.now() - lastSent)) / 1000);
    if (remainSec > 0) {
      showFeedback(`Vui lòng đợi ${remainSec}s trước khi treo lời chúc tiếp theo.`);
      return;
    }

    const author = document.getElementById("authorInput").value.trim().slice(0, 30);
    const recipient = (document.getElementById("recipientInput").value.trim() || "Mọi người").slice(0, 30);
    const message = document.getElementById("messageInput").value.trim().slice(0, 260);
    if (author.length < 2 || message.length < 3) {
      showFeedback("Nhập ít nhất 2 ký tự người gửi và 3 ký tự lời chúc.");
      return;
    }

    const spot = WISH_SPOTS[allWishes.length % WISH_SPOTS.length];
    const btn = document.getElementById("submitWishBtn");
    isSubmitting = true;
    btn.disabled = true;
    btn.textContent = "...";
    feedbackEl?.classList.add("hidden");

    try {
      await insertWishApi({
        author, recipient, message,
        flower_x: Math.round((spot[0] / 1000) * 100),
        flower_y: Math.round((spot[1] / 600) * 100),
        petal_color: "#ff8fa3"
      });
      localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
      document.getElementById("wishForm").reset();
      writeModal.classList.add("hidden");
      await loadWishes();
      launchBurst(window.innerWidth / 2, window.innerHeight / 3);
    } catch (err) {
      console.error(err);
      showFeedback("Không gửi được lúc này, thử lại sau.");
    } finally {
      isSubmitting = false;
      btn.disabled = false;
      btn.textContent = "Treo lên cây";
    }
  });

  document.getElementById("togglePreviewUnlock")?.addEventListener("click", (e) => {
    previewUnlocked = !previewUnlocked;
    e.currentTarget.textContent = previewUnlocked ? "🔒 Khóa lại chờ Giao thừa" : "🔓 Xem thử mở khóa";
    renderWishBlossoms();
  });

  // ================= PHÁO HOA & CÁNH ĐÀO =================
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
