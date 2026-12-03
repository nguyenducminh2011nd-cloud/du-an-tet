document.addEventListener("DOMContentLoaded", () => {
  const CONFIG = {
    tetDate: new Date("2027-02-06T00:00:00+07:00").getTime()
  };

  const STORAGE_QR_KEY = "tet2027_user_uploaded_qr";

  const TET_SLIDES = [
    {
      scene: "dao",
      tag: "SẮC XUÂN PHƯƠNG BẮC",
      title: "Cành Đào Nở Rộ Đón Năm Mới",
      wish: "Chúc năm Đinh Mùi 2027 tươi mới như cành đào đầu xuân, mọi dự định đều đơm hoa kết trái và ngập tràn niềm vui!"
    },
    {
      scene: "mai",
      tag: "VÀNG SON NHƯ Ý",
      title: "Hoa Mai Vàng & Đèn Lồng Đỏ",
      wish: "Chúc gia đạo bình an, công việc hanh thông, tài lộc gõ cửa từng ngày, cả năm rạng rỡ như ánh đèn lồng ngày Tết!"
    },
    {
      scene: "hoctap",
      tag: "BỨT PHÁ TRI THỨC",
      title: "Đầu Xuôi Đuôi Lọt - Vượt Mọi Đề Thi",
      wish: "Chúc học đâu hiểu sâu, làm bài tự tin, đọc đề là ra hướng giải, điểm số bứt phá và chạm mốc mục tiêu đề ra!"
    },
    {
      scene: "phaohoa",
      tag: "ĐÊM GIAO THỪA",
      title: "Pháo Hoa Rực Rỡ Chào 2027",
      wish: "Chúc năm mới nhiều cú bứt phá ngoạn mục, mọi khó khăn hóa nhẹ tênh, bước sang trang mới thật nhiều năng lượng tích cực!"
    }
  ];

  const FORTUNE_BANK = [
    {
      category: "HỌC TẬP & THI CỬ",
      text: "Năm 2027 học đâu trúng đó, công thức nhớ nằm lòng, kiểm tra làm bài mượt mà, điểm số cao vượt kỳ vọng!"
    },
    {
      category: "HỌC TẬP & THI CỬ",
      text: "Đầu năm khai bút hanh thông, bài khó gặp đúng dạng đã ôn, giữ vững phong độ từ đầu đến cuối chặng!"
    },
    {
      category: "CÔNG NGHỆ & SÁNG TẠO",
      text: "Code một phát ăn ngay, ít bug nhiều ý tưởng, máy chạy mát rượi, dự án nào làm ra cũng được đón nhận nhiệt tình!"
    },
    {
      category: "TÀI LỘC & CƠ HỘI",
      text: "Lộc xuân gõ cửa liên hồi, cơ hội tốt tìm tới đúng lúc, chi tiêu thoải mái mà ví vẫn dày dặn suốt cả năm!"
    },
    {
      category: "TÀI LỘC & CƠ HỘI",
      text: "Kinh doanh thuận buồm xuôi gió, khách hỏi nhiệt tình, chốt đơn nhẹ nhàng, làm đâu thắng đó!"
    },
    {
      category: "BẠN BÈ & KẾT NỐI",
      text: "Năm mới gặp nhiều đồng đội ăn ý, đi đâu cũng có người hỗ trợ, tình bạn bền chặt và nhiều kỷ niệm đáng nhớ!"
    },
    {
      category: "GIA ĐÌNH & BÌNH AN",
      text: "Chúc gia đình luôn đầm ấm, tiếng cười rộn ràng mâm cơm ngày Tết, mọi thành viên đều mạnh khỏe và bình an!"
    },
    {
      category: "SỨC KHỎE & THỂ LỰC",
      text: "Thể lực dẻo dai, tinh thần sảng khoái, ngủ đủ giấc, vận động sung sức để cân mọi lịch trình trong năm 2027!"
    },
    {
      category: "BỨT PHÁ BẢN THÂN",
      text: "Dám nghĩ dám làm, bớt trì hoãn, kỷ luật đúng lúc và nghỉ ngơi trọn vẹn — năm 2027 sẽ là phiên bản nâng cấp xịn nhất của bạn!"
    },
    {
      category: "VẬN MAY BẤT NGỜ",
      text: "Quẻ Đại Cát mở ra nhiều tin vui bất ngờ, đi đường thuận lợi, gặp chuyện khó đều có cách tháo gỡ êm đẹp!"
    }
  ];

  const LUCKY_AMOUNTS = [1000, 2000, 5000, 6868, 8888, 9999, 10000];

  // ================= 1. ĐẾM NGƯỢC TẾT 2027 =================
  function updateCountdown() {
    const now = Date.now();
    const diff = CONFIG.tetDate - now;

    if (diff <= 0) {
      document.getElementById("tetStatus").textContent = "🎆 CHÚC MỪNG NĂM MỚI ĐINH MÙI 2027! VẠN SỰ NHƯ Ý! 🎆";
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

  // ================= 2. HÌNH ẢNH TẾT & LỜI CHÚC MÀN HÌNH CHÍNH =================
  const sceneCanvas = document.getElementById("tetSceneCanvas");
  const sceneCtx = sceneCanvas ? sceneCanvas.getContext("2d") : null;
  const slideTagEl = document.getElementById("slideTag");
  const slideTitleEl = document.getElementById("slideTitle");
  const slideWishEl = document.getElementById("slideWish");
  const slideDotsEl = document.getElementById("slideDots");

  let currentSlide = 0;

  function drawFlowerBlossom(ctx, x, y, petalColor, centerColor, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.fillStyle = petalColor;
      ctx.beginPath();
      ctx.ellipse(0, -11, 7, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawLantern(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -45);
    ctx.lineTo(0, -24);
    ctx.stroke();

    ctx.fillStyle = "#d91e2a";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 26, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-10, 25, 20, 5);
    ctx.fillRect(-2, 30, 4, 16);
    ctx.restore();
  }

  function renderTetScene(type) {
    if (!sceneCtx || !sceneCanvas) return;
    const w = sceneCanvas.width;
    const h = sceneCanvas.height;
    sceneCtx.clearRect(0, 0, w, h);

    const bg = sceneCtx.createLinearGradient(0, 0, w, h);
    if (type === "dao") {
      bg.addColorStop(0, "#4a0812");
      bg.addColorStop(1, "#1d0408");
    } else if (type === "mai") {
      bg.addColorStop(0, "#5c1608");
      bg.addColorStop(1, "#210705");
    } else if (type === "hoctap") {
      bg.addColorStop(0, "#240919");
      bg.addColorStop(1, "#120512");
    } else {
      bg.addColorStop(0, "#19072b");
      bg.addColorStop(1, "#2d0710");
    }
    sceneCtx.fillStyle = bg;
    sceneCtx.fillRect(0, 0, w, h);

    const glow = sceneCtx.createRadialGradient(w * 0.72, h * 0.28, 10, w * 0.72, h * 0.28, 120);
    glow.addColorStop(0, "rgba(255, 226, 153, 0.45)");
    glow.addColorStop(1, "rgba(255, 209, 102, 0)");
    sceneCtx.fillStyle = glow;
    sceneCtx.beginPath();
    sceneCtx.arc(w * 0.72, h * 0.28, 120, 0, Math.PI * 2);
    sceneCtx.fill();

    drawLantern(sceneCtx, 82, 74, 0.95);
    drawLantern(sceneCtx, w - 82, 84, 0.85);

    sceneCtx.strokeStyle = "#5c3324";
    sceneCtx.lineWidth = 6;
    sceneCtx.lineCap = "round";
    sceneCtx.beginPath();
    sceneCtx.moveTo(20, h - 35);
    sceneCtx.quadraticCurveTo(180, h - 130, 355, h - 185);
    sceneCtx.moveTo(155, h - 115);
    sceneCtx.quadraticCurveTo(235, h - 75, 310, h - 90);
    sceneCtx.stroke();

    const isMai = type === "mai";
    const petalColor = isMai ? "#ffd166" : "#ff8fa3";
    const centerColor = isMai ? "#d91e2a" : "#ffe699";

    const blossoms = [
      [110, h - 85, 0.9],
      [185, h - 132, 1.1],
      [255, h - 158, 1.0],
      [340, h - 182, 1.15],
      [235, h - 88, 0.85],
      [305, h - 92, 0.95]
    ];
    blossoms.forEach(([x, y, s]) => drawFlowerBlossom(sceneCtx, x, y, petalColor, centerColor, s));

    const burstCenters = [
      [385, 72, "#ffd166"],
      [445, 112, "#ff6b8b"]
    ];
    burstCenters.forEach(([cx, cy, col]) => {
      sceneCtx.strokeStyle = col;
      sceneCtx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        sceneCtx.beginPath();
        sceneCtx.moveTo(cx + Math.cos(ang) * 6, cy + Math.sin(ang) * 6);
        sceneCtx.lineTo(cx + Math.cos(ang) * 24, cy + Math.sin(ang) * 24);
        sceneCtx.stroke();
      }
    });

    sceneCtx.fillStyle = "rgba(0, 0, 0, 0.42)";
    sceneCtx.fillRect(0, h - 42, w, 42);
    sceneCtx.fillStyle = "#ffd166";
    sceneCtx.font = "bold 17px sans-serif";
    sceneCtx.textAlign = "center";
    sceneCtx.fillText("XUÂN ĐINH MÙI 2027 • AN KHANG THỊNH VƯỢNG", w / 2, h - 16);
  }

  function renderDots() {
    if (!slideDotsEl) return;
    slideDotsEl.innerHTML = "";
    TET_SLIDES.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.className = `dot ${idx === currentSlide ? "active" : ""}`;
      btn.type = "button";
      btn.setAttribute("aria-label", `Slide ${idx + 1}`);
      btn.addEventListener("click", () => showSlide(idx));
      slideDotsEl.appendChild(btn);
    });
  }

  function showSlide(index) {
    currentSlide = (index + TET_SLIDES.length) % TET_SLIDES.length;
    const item = TET_SLIDES[currentSlide];
    if (slideTagEl) slideTagEl.textContent = item.tag;
    if (slideTitleEl) slideTitleEl.textContent = item.title;
    if (slideWishEl) slideWishEl.textContent = item.wish;
    renderTetScene(item.scene);
    renderDots();
  }

  document.getElementById("prevSlideBtn")?.addEventListener("click", () => showSlide(currentSlide - 1));
  document.getElementById("nextSlideBtn")?.addEventListener("click", () => showSlide(currentSlide + 1));

  setInterval(() => {
    showSlide(currentSlide + 1);
  }, 6500);

  showSlide(0);

  // ================= 3. BỐC LÌ XÌ, QR TÙY CHỈNH & THIỆP =================
  const modal = document.getElementById("resultModal");
  const vietQrImg = document.getElementById("vietQrImg");
  const qrPlaceholder = document.getElementById("qrPlaceholder");
  const customQrInput = document.getElementById("customQrInput");
  const removeQrBtn = document.getElementById("removeQrBtn");
  const qrLabel = document.getElementById("qrLabel");
  const modalBadge = document.getElementById("modalBadge");

  let currentResult = { name: "Bạn", category: "LỘC XUÂN", fortune: "", amount: 0 };

  function syncQrView(userName) {
    const savedQr = localStorage.getItem(STORAGE_QR_KEY);
    if (savedQr) {
      vietQrImg.src = savedQr;
      vietQrImg.classList.remove("hidden");
      qrPlaceholder.classList.add("hidden");
      removeQrBtn.classList.remove("hidden");
      qrLabel.textContent = `Mã QR của ${userName} (quét để chuyển lì xì):`;
    } else {
      vietQrImg.src = "";
      vietQrImg.classList.add("hidden");
      qrPlaceholder.classList.remove("hidden");
      removeQrBtn.classList.add("hidden");
      qrLabel.textContent = "Chưa có mã QR nào được tải lên. Bấm nút bên dưới để đưa mã QR của bạn lên:";
    }
  }

  document.querySelectorAll(".envelope").forEach(env => {
    env.addEventListener("click", () => {
      const rawName = document.getElementById("userNameInput").value.trim();
      const userName = rawName || "Bạn";
      const picked = FORTUNE_BANK[Math.floor(Math.random() * FORTUNE_BANK.length)];
      const randomAmount = LUCKY_AMOUNTS[Math.floor(Math.random() * LUCKY_AMOUNTS.length)];

      currentResult = {
        name: userName,
        category: picked.category,
        fortune: picked.text,
        amount: randomAmount
      };

      modalBadge.textContent = `QUẺ ĐẦU NĂM 2027 • ${picked.category}`;
      document.getElementById("modalGreeting").textContent = `Chúc mừng năm mới, ${userName}!`;
      document.getElementById("modalFortune").textContent = picked.text;
      document.getElementById("luckyAmount").textContent = `${randomAmount.toLocaleString("vi-VN")} VNĐ`;

      syncQrView(userName);

      modal.classList.remove("hidden");
      launchBurst(window.innerWidth / 2, window.innerHeight / 3);
    });
  });

  customQrInput?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Ảnh QR nên dưới 2MB nhé!");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        localStorage.setItem(STORAGE_QR_KEY, reader.result);
      } catch (err) {}
      syncQrView(currentResult.name);
    };
    reader.readAsDataURL(file);
    customQrInput.value = "";
  });

  removeQrBtn?.addEventListener("click", () => {
    localStorage.removeItem(STORAGE_QR_KEY);
    syncQrView(currentResult.name);
  });

  document.getElementById("closeModal")?.addEventListener("click", () => modal.classList.add("hidden"));
  document.getElementById("retryBtn")?.addEventListener("click", () => modal.classList.add("hidden"));

  document.getElementById("downloadCardBtn")?.addEventListener("click", () => {
    const canvas = document.getElementById("cardExportCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 800, 500);
    grad.addColorStop(0, "#8f0b13");
    grad.addColorStop(1, "#3a0408");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 500);

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, 760, 460);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHÚC MỪNG NĂM MỚI ĐINH MÙI 2027", 400, 92);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(`Gửi tới: ${currentResult.name} (${currentResult.category})`, 400, 148);

    ctx.fillStyle = "#ffe699";
    ctx.font = "22px sans-serif";
    wrapText(ctx, currentResult.fortune, 400, 215, 660, 34);

    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText(`Lộc đầu năm: ${currentResult.amount.toLocaleString("vi-VN")} VNĐ`, 400, 395);

    const link = document.createElement("a");
    link.download = `Thiep-Tet-2027-${currentResult.name}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  });

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(" ");
    let line = "";
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line, x, y);
        line = words[n] + " ";
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
  }

  // ================= 4. NHẠC NỀN, PHÁO HOA & HOA RƠI =================
  const bgMusic = document.getElementById("bgMusic");
  const toggleMusicBtn = document.getElementById("toggleMusic");
  let isPlaying = false;

  toggleMusicBtn?.addEventListener("click", () => {
    if (!bgMusic) return;
    if (isPlaying) {
      bgMusic.pause();
      toggleMusicBtn.textContent = "🎵 Nhạc Tết: TẮT";
    } else {
      bgMusic.play().catch(() => {});
      toggleMusicBtn.textContent = "🎵 Nhạc Tết: BẬT";
    }
    isPlaying = !isPlaying;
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
    const count = Math.min(35, Math.floor(window.innerWidth / 35));
    for (let i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * fwCanvas.width,
        y: Math.random() * fwCanvas.height,
        r: Math.random() * 4 + 3,
        speedY: Math.random() * 1.1 + 0.6,
        speedX: Math.random() * 0.8 - 0.4,
        swing: Math.random() * Math.PI * 2,
        color: Math.random() > 0.45 ? "#ff8fa3" : "#ffd166"
      });
    }
  }
  initPetals();

  document.getElementById("toggleFireworks")?.addEventListener("click", (e) => {
    effectsEnabled = !effectsEnabled;
    e.currentTarget.textContent = effectsEnabled ? "🎆 Hiệu ứng: BẬT" : "🎆 Hiệu ứng: TẮT";
    if (!effectsEnabled && fwCtx && fwCanvas) {
      particles = [];
      fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    }
  });

  document.getElementById("burstNowBtn")?.addEventListener("click", () => {
    if (!effectsEnabled || !fwCanvas) return;
    launchBurst(Math.random() * fwCanvas.width * 0.6 + fwCanvas.width * 0.2, fwCanvas.height * 0.28);
  });

  function launchBurst(x, y) {
    if (!effectsEnabled) return;
    const colors = ["#ffd166", "#ff4d6d", "#ff9f1c", "#06d6a0", "#ffffff"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 48; i++) {
      const angle = (Math.PI * 2 * i) / 48;
      const speed = Math.random() * 4.2 + 1.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        color
      });
    }
  }

  setInterval(() => {
    if (effectsEnabled && fwCanvas && Math.random() < 0.65) {
      launchBurst(Math.random() * fwCanvas.width, Math.random() * fwCanvas.height * 0.52);
    }
  }, 1400);

  function animateEffects() {
    if (fwCtx && fwCanvas) {
      fwCtx.fillStyle = "rgba(22, 4, 6, 0.22)";
      fwCtx.fillRect(0, 0, fwCanvas.width, fwCanvas.height);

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

          fwCtx.globalAlpha = p.alpha;
          fwCtx.fillStyle = p.color;
          fwCtx.beginPath();
          fwCtx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
          fwCtx.fill();
        }
        fwCtx.globalAlpha = 1;
      }
    }

    requestAnimationFrame(animateEffects);
  }
  animateEffects();
});
