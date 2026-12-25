document.addEventListener("DOMContentLoaded", () => {
  const SUPABASE_URL = "https://ifqphesyjrdbdvalfhbp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_PgDKhsv-uB2LXe9nEodAVA_pnvcSh5A";

  const TET_DATE = new Date("2027-02-06T00:00:00+07:00").getTime();

  let previewUnlocked = false;
  let allWishes = [];
  let isSubmitting = false;

  const isLegacyJwt = SUPABASE_KEY.startsWith("eyJ");
  const supabaseClient = isLegacyJwt && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;

  const FLOWER_SLOTS = [
    [14, 79], [22, 72], [30, 66], [37, 56], [44, 48], [52, 43],
    [60, 38], [67, 29], [73, 19], [80, 22], [87, 15], [93, 12],
    [25, 81], [34, 78], [41, 36], [56, 56], [65, 60], [72, 62],
    [79, 34], [86, 36], [19, 80], [49, 52], [62, 24], [75, 14]
  ];

  // ================= 1. ĐẾM NGƯỢC =================
  function isTetUnlocked() {
    return previewUnlocked || Date.now() >= TET_DATE;
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = TET_DATE - now;

    if (diff <= 0) {
      document.getElementById("tetStatus").textContent = "🎆 ĐÃ ĐẾN GIAO THỪA 2027! Bấm vào từng bông hoa đào để đọc lời chúc nhé! 🎆";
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

  // ================= 2. KẾT NỐI SUPABASE (SDK + REST) =================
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

  // ================= 3. VẼ HOA ĐÀO & ĐỌC/GỬI =================
  const flowersLayer = document.getElementById("flowersLayer");
  const wishCountEl = document.getElementById("wishCount");
  const emptyHintEl = document.getElementById("treeEmptyHint");

  function renderFlowers() {
    flowersLayer.inner
