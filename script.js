const CONFIG = {
  tetDate: new Date("2027-02-06T00:00:00+07:00").getTime()
};

const STORAGE_QR_KEY = "tet2027_user_uploaded_qr";

// Các khung cảnh Tết & lời chúc hiển thị ngay trên màn hình chính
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

// Kho lời chúc phong phú cho phần Gieo Quẻ & Bốc Lì Xì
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
    ["days", "hours", "minutes", "seconds"].forEach(id => document.getElementById(id).textContent = "00");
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
const sceneCtx = sceneCanvas.getContext("2d");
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

  // Dây treo
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -45);
  ctx.lineTo(0, -24);
  ctx.stroke();

  // Thân đèn lồng
  ctx.fillStyle = "#d91e2a";
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Nan dọc
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Tua rua
  ctx.fillStyle =
