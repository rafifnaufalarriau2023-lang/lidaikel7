/* ============================================================
   CareerHub PCR — Logika Interaktif Aplikasi (JavaScript)
   Mencakup: Multi-Role Auth, Filter Real-Time, Pengingat H-3,
   Favorit, Daftar Minat, Kelola Admin, Ekspor Excel/Word,
   dan Pantauan Wali Dosen Per Kelas + Rekomendasi Kegiatan.
   ============================================================ */

const STORAGE_KEY = "careerhub_pcr_state_v1";

/**
 * Helper membuat tanggal relatif terhadap hari ini agar status
 * "Pendaftaran segera berakhir (H-3)", "Aktif", dan "Berakhir"
 * selalu tampil akurat kapan pun aplikasi dijalankan.
 */
function offsetDate(days) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  const diffMs = target - today;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function formatDateID(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

/**
 * Data bawaan awal (seed data) untuk demo & dokumentasi Bab IV
 */
function createDefaultState() {
  return {
    users: [
      {
        id: "mhs-1",
        role: "mahasiswa",
        name: "Raka Pratama",
        nim: "265730101",
        kelas: "2 SI A",
        jurusan: "Sistem Informasi",
        email: "raka26si@mahasiswa.pcr.ac.id",
        password: "password123"
      },
      {
        id: "mhs-2",
        role: "mahasiswa",
        name: "Nadia Putri Rahma",
        nim: "265730102",
        kelas: "2 SI A",
        jurusan: "Sistem Informasi",
        email: "nadia26si@mahasiswa.pcr.ac.id",
        password: "password123"
      },
      {
        id: "mhs-3",
        role: "mahasiswa",
        name: "Fajar Nugroho",
        nim: "265730114",
        kelas: "2 SI B",
        jurusan: "Sistem Informasi",
        email: "fajar26si@mahasiswa.pcr.ac.id",
        password: "password123"
      },
      {
        id: "mhs-4",
        role: "mahasiswa",
        name: "Siti Aisyah",
        nim: "255730108",
        kelas: "3 SI A",
        jurusan: "Sistem Informasi",
        email: "aisyah25si@mahasiswa.pcr.ac.id",
        password: "password123"
      },
      {
        id: "mhs-5",
        role: "mahasiswa",
        name: "Dimas Saputra",
        nim: "255530120",
        kelas: "3 TI A",
        jurusan: "Teknik Informatika",
        email: "dimas25ti@mahasiswa.pcr.ac.id",
        password: "password123"
      },
      {
        id: "adm-1",
        role: "admin",
        name: "Admin Kemahasiswaan PCR",
        nim: "STAF-KMHS",
        kelas: "Bagian Kemahasiswaan",
        jurusan: "Politeknik Caltex Riau",
        email: "kemahasiswaan@pcr.ac.id",
        password: "password123"
      },
      {
        id: "dsn-1",
        role: "dosen",
        name: "Dr. Hendra Wijaya, M.Kom",
        nim: "NIP-19860412",
        kelas: "Wali Dosen 2 SI A",
        jurusan: "Sistem Informasi",
        email: "hendra@pcr.ac.id",
        password: "password123"
      }
    ],
    categories: ["Magang", "Pelatihan", "Kompetisi"],
    fields: [
      "Software Engineering",
      "Data & AI",
      "UI/UX Design",
      "Cybersecurity",
      "Bisnis Digital",
      "Jaringan & Cloud"
    ],
    majors: [
      "Semua Jurusan",
      "Sistem Informasi",
      "Teknik Informatika",
      "Teknik Komputer",
      "Teknologi Rekayasa Komputer"
    ],
    opportunities: [
      {
        id: "opp-1",
        title: "Magang Web Developer & Sistem Informasi (MBKM)",
        org: "PT Pertamina Hulu Rokan (PHR)",
        category: "Magang",
        field: "Software Engineering",
        major: "Sistem Informasi",
        deadline: offsetDate(2),
        phone: "0761-8401200",
        email: "internship.phr@pertamina.com",
        link: "https://phr.pertamina.com/karir",
        desc: "Program magang selama 5 bulan untuk mahasiswa aktif yang ingin terlibat langsung dalam pengembangan portal operasional berbasis web menggunakan Laravel dan MySQL di lingkungan kerja industri migas Riau.",
        reqs: [
          "Mahasiswa aktif D4 minimal semester 4",
          "Memahami dasar HTML, CSS, JavaScript, PHP/Laravel, dan MySQL",
          "Melampirkan CV terbaru, transkrip nilai, dan surat pengantar kampus"
        ],
        status: "Aktif",
        verified: true
      },
      {
        id: "opp-2",
        title: "Bootcamp UI/UX Design & Prototyping dengan Figma",
        org: "Digital Talent Scholarship Komdigi x PCR",
        category: "Pelatihan",
        field: "UI/UX Design",
        major: "Semua Jurusan",
        deadline: offsetDate(1),
        phone: "0812-7510-4421",
        email: "dts.riau@komdigi.go.id",
        link: "https://digitalent.komdigi.go.id",
        desc: "Pelatihan intensif gratis bersertifikat nasional selama 4 minggu untuk mempelajari riset pengguna, wireframe, design system, hingga prototyping interaktif menggunakan Figma.",
        reqs: [
          "Mahasiswa aktif Politeknik Caltex Riau seluruh jurusan",
          "Memiliki laptop dengan koneksi internet stabil",
          "Berkomitmen mengikuti seluruh sesi dan proyek akhir"
        ],
        status: "Aktif",
        verified: true
      },
      {
        id: "opp-3",
        title: "KMIPN 2026 — Lomba Inovasi Solusi Digital Politeknik",
        org: "Bakorma Politeknik Se-Indonesia",
        category: "Kompetisi",
        field: "Bisnis Digital",
        major: "Semua Jurusan",
        deadline: offsetDate(9),
        phone: "0852-6500-9811",
        email: "panitia.kmipn@poltek.ac.id",
        link: "https://kmipn.politeknik.ac.id",
        desc: "Kompetisi Mahasiswa Bidang Informatika Politeknik Nasional untuk merancang solusi digital berdampak bagi kampus dan masyarakat. Tersedia kategori Perencanaan Bisnis TIK, E-Government, dan Aplikasi Web.",
        reqs: [
          "Tim terdiri dari 3–5 mahasiswa aktif dari kampus yang sama",
          "Memiliki dosen pembimbing resmi dari program studi",
          "Mengumpulkan proposal ide dan prototipe awal sebelum batas waktu"
        ],
        status: "Aktif",
        verified: true
      },
      {
        id: "opp-4",
        title: "Magang Data Analyst & Business Intelligence",
        org: "PT Bank Riau Kepri Syariah",
        category: "Magang",
        field: "Data & AI",
        major: "Sistem Informasi",
        deadline: offsetDate(14),
        phone: "0761-47070",
        email: "hc.magang@brksyariah.co.id",
        link: "https://www.brksyariah.co.id/karir",
        desc: "Kesempatan magang di Divisi Data & Digital Banking untuk menyusun dashboard analitik, membersihkan data transaksi, dan membantu pelaporan performa layanan digital perbankan.",
        reqs: [
          "Mahasiswa aktif Sistem Informasi atau Teknik Informatika",
          "Menguasai Microsoft Excel tingkat lanjut dan dasar SQL",
          "Teliti, komunikatif, dan bersedia ditempatkan di Pekanbaru"
        ],
        status: "Aktif",
        verified: true
      },
      {
        id: "opp-5",
        title: "Sertifikasi Junior Cybersecurity & Cloud Fundamental",
        org: "Pusat Sertifikasi Profesi & Akademi Cloud",
        category: "Pelatihan",
        field: "Cybersecurity",
        major: "Teknik Informatika",
        deadline: offsetDate(6),
        phone: "0813-6544-2100",
        email: "sertifikasi@cloudacademy.id",
        link: "https://cloudacademy.id/beasiswa-mahasiswa",
        desc: "Program pelatihan terarah lengkap dengan voucher ujian sertifikasi dasar keamanan informasi dan arsitektur cloud modern untuk persiapan masuk dunia kerja.",
        reqs: [
          "Memahami dasar jaringan komputer dan sistem operasi Linux",
          "Mengisi formulir seleksi dan tes penempatan online",
          "Melampirkan KTM aktif"
        ],
        status: "Aktif",
        verified: true
      },
      {
        id: "opp-6",
        title: "Hackathon Smart Campus Riau 2026",
        org: "Asosiasi Startup Digital Pekanbaru",
        category: "Kompetisi",
        field: "Software Engineering",
        major: "Semua Jurusan",
        deadline: offsetDate(-4),
        phone: "0821-7009-3310",
        email: "hello@riauhackathon.id",
        link: "https://riauhackathon.id",
        desc: "Ajang kolaborasi pengembangan aplikasi 48 jam bertema transformasi digital layanan kampus cerdas di Provinsi Riau.",
        reqs: [
          "Tim berisi maksimal 4 mahasiswa",
          "Membawa perangkat kerja masing-masing"
        ],
        status: "Berakhir",
        verified: true
      }
    ],
    favorites: {
      "mhs-1": ["opp-1", "opp-3"]
    },
    interests: [
      {
        id: "int-1",
        userId: "mhs-1",
        oppId: "opp-1",
        date: offsetDate(-2),
        note: "Tertarik mendalami pengembangan Laravel di industri migas."
      },
      {
        id: "int-2",
        userId: "mhs-2",
        oppId: "opp-2",
        date: offsetDate(-1),
        note: "Ingin memperdalam UI/UX Figma untuk proyek mata kuliah."
      },
      {
        id: "int-3",
        userId: "mhs-2",
        oppId: "opp-3",
        date: offsetDate(-1),
        note: "Berencana mendaftar bersama tim kelas 2 SI A."
      },
      {
        id: "int-4",
        userId: "mhs-3",
        oppId: "opp-4",
        date: offsetDate(-3),
        note: "Fokus minat di bidang pengolahan data dan BI."
      },
      {
        id: "int-5",
        userId: "mhs-4",
        oppId: "opp-1",
        date: offsetDate(-2),
        note: "Persiapan magang semester depan."
      }
    ],
    recommendations: [
      {
        id: "rek-1",
        dosenName: "Dr. Hendra Wijaya, M.Kom",
        targetUserId: "mhs-1",
        oppId: "opp-3",
        date: offsetDate(-1),
        note: "Proyek CareerHub kelompok Anda sangat cocok dikembangkan lebih lanjut untuk kategori Inovasi Solusi Digital KMIPN."
      }
    ]
  };
}

let state = loadState();
let currentUser = null;
let currentMhsTab = "all";
let currentAdminTab = "kelola";
let currentDosenTab = "kelas";
let activeDetailOppId = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.opportunities) && Array.isArray(parsed.users)) {
        return autoUpdateExpiredStatus(parsed);
      }
    }
  } catch (e) {
    console.warn("Gagal membaca localStorage, menggunakan data bawaan.", e);
  }
  const initial = autoUpdateExpiredStatus(createDefaultState());
  saveState(initial);
  return initial;
}

function saveState(data = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Perbaikan hasil uji coba (Bab IV): otomatis mengubah status menjadi
 * "Berakhir" apabila melewati batas pendaftaran.
 */
function autoUpdateExpiredStatus(data) {
  data.opportunities.forEach((opp) => {
    if (opp.status === "Aktif" && daysUntil(opp.deadline) < 0) {
      opp.status = "Berakhir";
    }
  });
  return data;
}

function getEffectiveStatus(opp) {
  if (opp.status === "Arsip") return "Arsip";
  if (opp.status === "Berakhir" || daysUntil(opp.deadline) < 0) return "Berakhir";
  return "Aktif";
}

function isUrgent(opp) {
  const status = getEffectiveStatus(opp);
  const diff = daysUntil(opp.deadline);
  return status === "Aktif" && diff >= 0 && diff <= 3;
}

function getCategoryBadgeClass(cat) {
  const lower = (cat || "").toLowerCase();
  if (lower.includes("magang")) return "badge-magang";
  if (lower.includes("pelatihan")) return "badge-pelatihan";
  if (lower.includes("kompetisi") || lower.includes("lomba")) return "badge-kompetisi";
  return "badge-default";
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ============================================================
   AUTENTIKASI & NAVIGASI PERAN
   ============================================================ */
function loginAsUser(user) {
  currentUser = user;
  document.getElementById("auth-view").classList.add("hidden");
  document.getElementById("app-shell").classList.remove("hidden");

  // Update Topbar
  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  document.getElementById("user-avatar").textContent = initials;
  document.getElementById("user-name").textContent = user.name;
  document.getElementById("user-sub").textContent = `${user.nim} • ${user.kelas}`;

  document.getElementById("mahasiswa-view").classList.add("hidden");
  document.getElementById("admin-view").classList.add("hidden");
  document.getElementById("dosen-view").classList.add("hidden");
  document.getElementById("notif-wrapper").classList.add("hidden");

  if (user.role === "mahasiswa") {
    document.getElementById("topbar-role-label").textContent = "Dashboard Mahasiswa";
    document.getElementById("mahasiswa-view").classList.remove("hidden");
    document.getElementById("notif-wrapper").classList.remove("hidden");
    populateMahasiswaFilters();
    renderMahasiswaDashboard();
  } else if (user.role === "admin") {
    document.getElementById("topbar-role-label").textContent = "Panel Admin / Kemahasiswaan";
    document.getElementById("admin-view").classList.remove("hidden");
    renderAdminDashboard();
  } else if (user.role === "dosen") {
    document.getElementById("topbar-role-label").textContent = "Dashboard Dosen / Wali Dosen";
    document.getElementById("dosen-view").classList.remove("hidden");
    renderDosenDashboard();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function logout() {
  currentUser = null;
  document.getElementById("notif-dropdown").classList.add("hidden");
  document.getElementById("app-shell").classList.add("hidden");
  document.getElementById("auth-view").classList.remove("hidden");
  document.getElementById("login-form").reset();
  document.getElementById("login-error").classList.add("hidden");
}

/* ============================================================
   DASHBOARD MAHASISWA
   ============================================================ */
function populateMahasiswaFilters() {
  const katSel = document.getElementById("filter-kategori");
  const bidSel = document.getElementById("filter-bidang");
  const jurSel = document.getElementById("filter-jurusan");

  const prevKat = katSel.value || "Semua";
  const prevBid = bidSel.value || "Semua";
  const prevJur = jurSel.value || "Semua";

  katSel.innerHTML =
    `<option value="Semua">Semua Kategori</option>` +
    state.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");

  bidSel.innerHTML =
    `<option value="Semua">Semua Bidang</option>` +
    state.fields.map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`).join("");

  jurSel.innerHTML =
    `<option value="Semua">Semua Jurusan</option>` +
    state.majors
      .filter((m) => m !== "Semua Jurusan")
      .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
      .join("");

  katSel.value = prevKat;
  bidSel.value = prevBid;
  jurSel.value = prevJur;
}

function getUserFavs() {
  if (!currentUser) return [];
  return state.favorites[currentUser.id] || [];
}

function getUserInterests() {
  if (!currentUser) return [];
  return state.interests.filter((i) => i.userId === currentUser.id);
}

function getUserRecommendations() {
  if (!currentUser) return [];
  return state.recommendations.filter(
    (r) => r.targetUserId === currentUser.id || r.targetUserId === `kelas:${currentUser.kelas}`
  );
}

function renderMahasiswaDashboard() {
  if (!currentUser || currentUser.role !== "mahasiswa") return;

  const visibleOpps = state.opportunities.filter((o) => getEffectiveStatus(o) !== "Arsip");
  const activeOpps = visibleOpps.filter((o) => getEffectiveStatus(o) === "Aktif");
  const urgentOpps = activeOpps.filter((o) => isUrgent(o));
  const favIds = getUserFavs();
  const userInts = getUserInterests();
  const userReks = getUserRecommendations();

  // KPI
  document.getElementById("mhs-kpi-aktif").textContent = activeOpps.length;
  document.getElementById("mhs-kpi-urgent").textContent = urgentOpps.length;
  document.getElementById("mhs-kpi-fav").textContent = favIds.length;
  document.getElementById("mhs-kpi-minat").textContent = userInts.length + userReks.length;

  // Badge Tabs
  document.getElementById("tab-badge-fav").textContent = favIds.length;
  document.getElementById("tab-badge-minat").textContent = userInts.length;
  document.getElementById("tab-badge-rek").textContent = userReks.length;

  // Banner Peringatan Deadline
  const banner = document.getElementById("deadline-banner");
  if (urgentOpps.length > 0) {
    banner.classList.remove("hidden");
    const titles = urgentOpps.map((o) => o.title).slice(0, 2).join(" & ");
    document.getElementById("deadline-banner-text").textContent =
      `Terdapat ${urgentOpps.length} kegiatan yang akan tutup dalam ≤ 3 hari: ${titles}.`;
  } else {
    banner.classList.add("hidden");
  }

  // Notifikasi Lonceng
  renderNotifications(urgentOpps, userReks);

  // Switch tampilan tab
  const filterPanel = document.getElementById("mhs-filter-panel");
  const cardsContainer = document.getElementById("mhs-cards-container");
  const rekContainer = document.getElementById("mhs-rekomendasi-container");

  if (currentMhsTab === "rekomendasi") {
    filterPanel.classList.add("hidden");
    cardsContainer.classList.add("hidden");
    rekContainer.classList.remove("hidden");
    renderMahasiswaRecommendations(userReks);
    return;
  }

  filterPanel.classList.remove("hidden");
  cardsContainer.classList.remove("hidden");
  rekContainer.classList.add("hidden");

  // Terapkan filter
  const q = document.getElementById("filter-search").value.trim().toLowerCase();
  const kat = document.getElementById("filter-kategori").value;
  const bid = document.getElementById("filter-bidang").value;
  const jur = document.getElementById("filter-jurusan").value;
  const tgl = document.getElementById("filter-tanggal").value;

  let filtered = visibleOpps.filter((opp) => {
    if (currentMhsTab === "favorit" && !favIds.includes(opp.id)) return false;
    if (currentMhsTab === "minat" && !userInts.some((i) => i.oppId === opp.id)) return false;

    if (q) {
      const hay = `${opp.title} ${opp.org} ${opp.desc} ${opp.field} ${opp.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (kat !== "Semua" && opp.category !== kat) return false;
    if (bid !== "Semua" && opp.field !== bid) return false;
    if (jur !== "Semua" && opp.major !== "Semua Jurusan" && opp.major !== jur) return false;

    const status = getEffectiveStatus(opp);
    const diff = daysUntil(opp.deadline);
    if (tgl === "aktif" && status !== "Aktif") return false;
    if (tgl === "urgent" && !isUrgent(opp)) return false;
    if (tgl === "minggu" && !(status === "Aktif" && diff >= 0 && diff <= 7)) return false;

    return true;
  });

  // Urutkan deadline terdekat dulu untuk yang aktif
  filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  document.getElementById("mhs-result-count").textContent =
    `Menampilkan ${filtered.length} informasi`;

  if (filtered.length === 0) {
    cardsContainer.innerHTML = `
      <div class="empty-state">
        <h3>Tidak ada informasi yang cocok</h3>
        <p class="small-text">Coba ubah kata kunci pencarian atau atur ulang filter di atas.</p>
      </div>
    `;
    return;
  }

  cardsContainer.innerHTML = filtered
    .map((opp) => {
      const status = getEffectiveStatus(opp);
      const urgent = isUrgent(opp);
      const diff = daysUntil(opp.deadline);
      const isFav = favIds.includes(opp.id);
      const hasMinat = userInts.some((i) => i.oppId === opp.id);

      let statusBadge = `<span class="badge badge-active">Aktif</span>`;
      let countdownLabel = diff === 0 ? "Hari terakhir!" : `${diff} hari lagi`;
      if (status === "Berakhir") {
        statusBadge = `<span class="badge badge-expired">Berakhir</span>`;
        countdownLabel = "Pendaftaran ditutup";
      } else if (urgent) {
        statusBadge = `<span class="badge badge-urgent">⏰ Pendaftaran segera berakhir</span>`;
      }

      return `
        <article class="opp-card ${urgent ? "urgent-card" : ""} ${status === "Berakhir" ? "expired-card" : ""}">
          <div>
            <div class="badge-row">
              <span class="badge ${getCategoryBadgeClass(opp.category)}">${escapeHtml(opp.category)}</span>
              ${opp.verified ? `<span class="badge badge-verified">✓ Terverifikasi</span>` : ""}
              ${statusBadge}
              ${hasMinat ? `<span class="badge badge-minat">✓ Minat Terdaftar</span>` : ""}
            </div>
            <h3 class="opp-title">${escapeHtml(opp.title)}</h3>
            <div class="opp-org">${escapeHtml(opp.org)}</div>
            <p class="opp-desc">${escapeHtml(opp.desc)}</p>
          </div>

          <div>
            <div class="opp-meta">
              <div><strong>Bidang:</strong> ${escapeHtml(opp.field)} • ${escapeHtml(opp.major)}</div>
              <div><strong>Deadline:</strong> ${formatDateID(opp.deadline)} (${countdownLabel})</div>
            </div>
            <div class="opp-actions" style="margin-top: 12px;">
              <button type="button" class="btn btn-primary btn-sm" data-open-detail="${opp.id}">
                Lihat Detail
              </button>
              <button type="button" class="btn-fav ${isFav ? "active" : ""}" data-toggle-fav="${opp.id}" title="Simpan ke Favorit">
                ${isFav ? "⭐" : "☆"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderMahasiswaRecommendations(userReks) {
  const container = document.getElementById("mhs-rekomendasi-container");
  if (userReks.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Belum ada rekomendasi dari Dosen / Wali Dosen</h3>
        <p class="small-text">Rekomendasi kegiatan yang dikirim oleh pembimbing akan tampil otomatis di sini.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = userReks
    .map((rek) => {
      const opp = state.opportunities.find((o) => o.id === rek.oppId);
      if (!opp) return "";
      return `
        <div class="rek-card">
          <div>
            <div class="badge-row">
              <span class="badge badge-active">Rekomendasi dari ${escapeHtml(rek.dosenName)}</span>
              <span class="badge ${getCategoryBadgeClass(opp.category)}">${escapeHtml(opp.category)}</span>
            </div>
            <h3 class="opp-title">${escapeHtml(opp.title)}</h3>
            <p class="muted-text small-text">${escapeHtml(opp.org)} • Deadline: ${formatDateID(opp.deadline)}</p>
            <div class="rek-note">
              <strong>Catatan Pembimbing:</strong> "${escapeHtml(rek.note)}"
            </div>
          </div>
          <button type="button" class="btn btn-primary" data-open-detail="${opp.id}">
            Lihat Detail Kegiatan
          </button>
        </div>
      `;
    })
    .join("");
}

function renderNotifications(urgentOpps, userReks) {
  const list = document.getElementById("notif-list");
  const badge = document.getElementById("notif-badge");
  const items = [];

  urgentOpps.forEach((opp) => {
    const diff = daysUntil(opp.deadline);
    items.push({
      urgent: true,
      title: `Pengingat Deadline (${diff === 0 ? "Hari Ini" : `H-${diff}`})`,
      body: `${opp.title} oleh ${opp.org} akan segera berakhir pada ${formatDateID(opp.deadline)}.`,
      oppId: opp.id
    });
  });

  userReks.forEach((rek) => {
    const opp = state.opportunities.find((o) => o.id === rek.oppId);
    if (opp) {
      items.push({
        urgent: false,
        title: `Rekomendasi Baru dari ${rek.dosenName}`,
        body: `Anda direkomendasikan mengikuti "${opp.title}".`,
        oppId: opp.id
      });
    }
  });

  if (items.length > 0) {
    badge.textContent = items.length;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }

  if (items.length === 0) {
    list.innerHTML = `<p class="muted-text small-text" style="padding:12px;">Belum ada notifikasi terbaru.</p>`;
    return;
  }

  list.innerHTML = items
    .map(
      (it) => `
      <div class="notif-item ${it.urgent ? "urgent" : ""}" style="cursor:pointer;" data-open-detail="${it.oppId}">
        <strong>${escapeHtml(it.title)}</strong>
        <span>${escapeHtml(it.body)}</span>
      </div>
    `
    )
    .join("");
}

function toggleFavorite(oppId) {
  if (!currentUser) return;
  const list = state.favorites[currentUser.id] || [];
  const idx = list.indexOf(oppId);
  if (idx >= 0) {
    list.splice(idx, 1);
    showToast("Dihapus dari daftar favorit.");
  } else {
    list.push(oppId);
    showToast("Disimpan ke daftar favorit.");
  }
  state.favorites[currentUser.id] = list;
  saveState();
  renderMahasiswaDashboard();
  if (activeDetailOppId === oppId) openDetailModal(oppId);
}

function openDetailModal(oppId) {
  const opp = state.opportunities.find((o) => o.id === oppId);
  if (!opp) return;
  activeDetailOppId = oppId;

  const status = getEffectiveStatus(opp);
  const urgent = isUrgent(opp);
  const diff = daysUntil(opp.deadline);
  const isFav = getUserFavs().includes(opp.id);
  const existingInterest = getUserInterests().find((i) => i.oppId === opp.id);

  document.getElementById("detail-badges").innerHTML = `
    <span class="badge ${getCategoryBadgeClass(opp.category)}">${escapeHtml(opp.category)}</span>
    ${opp.verified ? `<span class="badge badge-verified">✓ Terverifikasi Admin</span>` : ""}
    ${
      status === "Berakhir"
        ? `<span class="badge badge-expired">Berakhir</span>`
        : urgent
        ? `<span class="badge badge-urgent">⏰ Pendaftaran segera berakhir</span>`
        : `<span class="badge badge-active">Aktif</span>`
    }
  `;

  document.getElementById("detail-title").textContent = opp.title;
  document.getElementById("detail-org").textContent = opp.org;
  document.getElementById("detail-deadline").textContent = formatDateID(opp.deadline);

  const countdownEl = document.getElementById("detail-countdown");
  if (status === "Berakhir") {
    countdownEl.textContent = "Batas pendaftaran telah berakhir";
    countdownEl.classList.remove("urgent");
  } else if (urgent) {
    countdownEl.textContent = diff === 0 ? "Tutup hari ini!" : `Tersisa ${diff} hari lagi — segera daftar`;
    countdownEl.classList.add("urgent");
  } else {
    countdownEl.textContent = `Tersisa ${diff} hari lagi`;
    countdownEl.classList.remove("urgent");
  }

  document.getElementById("detail-bidang").textContent = opp.field;
  document.getElementById("detail-jurusan").textContent = opp.major;
  document.getElementById("detail-phone").textContent = opp.phone;
  document.getElementById("detail-email").textContent = opp.email;
  document.getElementById("detail-desc").textContent = opp.desc;
  document.getElementById("detail-reqs").innerHTML = (opp.reqs || [])
    .map((r) => `<li>${escapeHtml(r)}</li>`)
    .join("");

  const noteInput = document.getElementById("detail-minat-note");
  const minatBtn = document.getElementById("btn-detail-minat");
  if (existingInterest) {
    noteInput.value = existingInterest.note || "";
    minatBtn.textContent = "Perbarui Minat ✓";
    minatBtn.className = "btn btn-success";
  } else {
    noteInput.value = "";
    minatBtn.textContent = "Daftar Minat";
    minatBtn.className = "btn btn-primary";
  }
  minatBtn.disabled = status === "Berakhir";

  const favBtn = document.getElementById("btn-detail-fav");
  favBtn.textContent = isFav ? "⭐ Tersimpan di Favorit" : "☆ Simpan Favorit";

  const linkBtn = document.getElementById("btn-detail-link");
  linkBtn.href = opp.link;

  document.getElementById("notif-dropdown").classList.add("hidden");
  document.getElementById("modal-detail").classList.remove("hidden");
}

function submitMahasiswaInterest() {
  if (!currentUser || !activeDetailOppId) return;
  const note = document.getElementById("detail-minat-note").value.trim() || "Berminat mengikuti kegiatan ini.";
  const existing = state.interests.find(
    (i) => i.userId === currentUser.id && i.oppId === activeDetailOppId
  );

  if (existing) {
    existing.note = note;
    existing.date = offsetDate(0);
    showToast("Data minat Anda berhasil diperbarui.");
  } else {
    state.interests.push({
      id: "int-" + Date.now(),
      userId: currentUser.id,
      oppId: activeDetailOppId,
      date: offsetDate(0),
      note
    });
    showToast("Minat berhasil didaftarkan dan tercatat di Admin & Wali Dosen.");
  }

  saveState();
  renderMahasiswaDashboard();
  openDetailModal(activeDetailOppId);
}

/* ============================================================
   DASHBOARD ADMIN / KEMAHASISWAAN
   ============================================================ */
function renderAdminDashboard() {
  if (!currentUser || currentUser.role !== "admin") return;

  const activeCount = state.opportunities.filter((o) => getEffectiveStatus(o) === "Aktif").length;
  const urgentCount = state.opportunities.filter((o) => isUrgent(o)).length;
  const closedCount = state.opportunities.filter((o) => getEffectiveStatus(o) !== "Aktif").length;

  document.getElementById("adm-kpi-aktif").textContent = activeCount;
  document.getElementById("adm-kpi-urgent").textContent = urgentCount;
  document.getElementById("adm-kpi-berakhir").textContent = closedCount;
  document.getElementById("adm-kpi-peminat").textContent = state.interests.length;

  renderAdminOppTable();
  renderAdminMasterData();
  renderAdminRekap();
  renderAdminReport();
}

function renderAdminOppTable() {
  const q = document.getElementById("admin-search-opp").value.trim().toLowerCase();
  const statusFilter = document.getElementById("admin-filter-status").value;
  const tbody = document.getElementById("admin-opp-tbody");

  const filtered = state.opportunities.filter((o) => {
    const st = getEffectiveStatus(o);
    if (statusFilter !== "Semua" && st !== statusFilter) return false;
    if (q && !`${o.title} ${o.org} ${o.category}`.toLowerCase().includes(q)) return false;
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted-text">Tidak ada data informasi.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((opp) => {
      const st = getEffectiveStatus(opp);
      const countPeminat = state.interests.filter((i) => i.oppId === opp.id).length;
      const badgeSt =
        st === "Aktif"
          ? isUrgent(opp)
            ? `<span class="badge badge-urgent">Segera Berakhir</span>`
            : `<span class="badge badge-active">Aktif</span>`
          : `<span class="badge badge-expired">${st}</span>`;

      return `
        <tr>
          <td>
            <strong>${escapeHtml(opp.title)}</strong><br />
            <small class="muted-text">${escapeHtml(opp.org)}</small>
          </td>
          <td>
            <span class="badge ${getCategoryBadgeClass(opp.category)}">${escapeHtml(opp.category)}</span><br />
            <small class="muted-text">${escapeHtml(opp.field)}</small>
          </td>
          <td>${escapeHtml(opp.major)}</td>
          <td>${formatDateID(opp.deadline)}</td>
          <td>
            ${opp.verified ? `<span class="badge badge-verified">✓ Terverifikasi</span>` : `<span class="badge badge-default">Belum Verifikasi</span>`}
            <div style="margin-top:4px;">${badgeSt}</div>
          </td>
          <td><strong>${countPeminat}</strong> mhs</td>
          <td>
            <div class="action-group">
              <button type="button" class="btn btn-outline btn-sm" data-edit-opp="${opp.id}">Ubah</button>
              <button type="button" class="btn btn-outline btn-sm" data-toggle-status="${opp.id}">
                ${st === "Aktif" ? "Tandai Berakhir" : "Aktifkan"}
              </button>
              <button type="button" class="btn btn-outline-danger btn-sm" data-delete-opp="${opp.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderAdminMasterData() {
  const renderChips = (key, elId) => {
    const ul = document.getElementById(elId);
    ul.innerHTML = state[key]
      .map(
        (item, idx) => `
        <li class="chip-item">
          <span>${escapeHtml(item)}</span>
          <button type="button" class="chip-del" data-del-master="${key}" data-idx="${idx}" title="Hapus">&times;</button>
        </li>
      `
      )
      .join("");
  };

  renderChips("categories", "list-categories");
  renderChips("fields", "list-fields");
  renderChips("majors", "list-majors");
}

function renderAdminRekap() {
  const filterSel = document.getElementById("admin-rekap-filter");
  const prev = filterSel.value || "Semua";
  filterSel.innerHTML =
    `<option value="Semua">Semua Kegiatan</option>` +
    state.opportunities
      .map((o) => `<option value="${o.id}">${escapeHtml(o.title)}</option>`)
      .join("");
  filterSel.value = prev;

  const tbody = document.getElementById("admin-rekap-tbody");
  const list = state.interests.filter((i) => filterSel.value === "Semua" || i.oppId === filterSel.value);

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="muted-text">Belum ada mahasiswa yang mendaftarkan minat.</td></tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((item, index) => {
      const mhs = state.users.find((u) => u.id === item.userId);
      const opp = state.opportunities.find((o) => o.id === item.oppId);
      return `
        <tr>
          <td>${index + 1}</td>
          <td><strong>${escapeHtml(mhs ? mhs.name : "-")}</strong></td>
          <td>${escapeHtml(mhs ? `${mhs.nim} (${mhs.kelas})` : "-")}</td>
          <td>${escapeHtml(mhs ? mhs.jurusan : "-")}</td>
          <td>${escapeHtml(opp ? opp.title : "-")}</td>
          <td><span class="badge ${getCategoryBadgeClass(opp ? opp.category : "")}">${escapeHtml(opp ? opp.category : "-")}</span></td>
          <td>${formatDateID(item.date)}</td>
          <td>${escapeHtml(item.note)}</td>
        </tr>
      `;
    })
    .join("");
}

function renderAdminReport() {
  const summaryEl = document.getElementById("admin-report-summary");
  const byCat = state.categories.map((cat) => {
    const oppIds = state.opportunities.filter((o) => o.category === cat).map((o) => o.id);
    const peminat = state.interests.filter((i) => oppIds.includes(i.oppId)).length;
    return { cat, totalOpp: oppIds.length, peminat };
  });

  summaryEl.innerHTML = byCat
    .map(
      (row) => `
      <div class="report-box">
        <span>Kategori ${escapeHtml(row.cat)}</span>
        <strong>${row.totalOpp} Kegiatan • ${row.peminat} Peminat</strong>
      </div>
    `
    )
    .join("");

  const tbody = document.getElementById("admin-report-tbody");
  tbody.innerHTML = state.opportunities
    .map((opp, idx) => {
      const count = state.interests.filter((i) => i.oppId === opp.id).length;
      return `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${escapeHtml(opp.title)}</strong></td>
          <td>${escapeHtml(opp.category)}</td>
          <td>${escapeHtml(opp.org)}</td>
          <td>${formatDateID(opp.deadline)}</td>
          <td>${getEffectiveStatus(opp)}</td>
          <td><strong>${count}</strong></td>
        </tr>
      `;
    })
    .join("");
}

function openOppModal(oppId = null) {
  const form = document.getElementById("opp-form");
  form.reset();
  document.getElementById("opp-form-error").classList.add("hidden");

  // Isi dropdown master
  document.getElementById("opp-kategori").innerHTML = state.categories
    .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
    .join("");
  document.getElementById("opp-bidang").innerHTML = state.fields
    .map((f) => `<option value="${escapeHtml(f)}">${escapeHtml(f)}</option>`)
    .join("");
  document.getElementById("opp-jurusan").innerHTML = state.majors
    .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
    .join("");

  if (oppId) {
    const opp = state.opportunities.find((o) => o.id === oppId);
    if (!opp) return;
    document.getElementById("opp-modal-title").textContent = "Ubah Informasi Kegiatan";
    document.getElementById("opp-id").value = opp.id;
    document.getElementById("opp-judul").value = opp.title;
    document.getElementById("opp-penyelenggara").value = opp.org;
    document.getElementById("opp-kategori").value = opp.category;
    document.getElementById("opp-bidang").value = opp.field;
    document.getElementById("opp-jurusan").value = opp.major;
    document.getElementById("opp-deadline").value = opp.deadline;
    document.getElementById("opp-phone").value = opp.phone;
    document.getElementById("opp-email").value = opp.email;
    document.getElementById("opp-link").value = opp.link;
    document.getElementById("opp-desc").value = opp.desc;
    document.getElementById("opp-reqs").value = (opp.reqs || []).join("\n");
    document.getElementById("opp-status").value = opp.status;
    document.getElementById("opp-verified").checked = !!opp.verified;
  } else {
    document.getElementById("opp-modal-title").textContent = "Tambah Informasi Kegiatan Baru";
    document.getElementById("opp-id").value = "";
    document.getElementById("opp-deadline").value = offsetDate(10);
    document.getElementById("opp-verified").checked = true;
  }

  document.getElementById("modal-opp-form").classList.remove("hidden");
}

function handleSaveOpp(e) {
  e.preventDefault();
  const errBox = document.getElementById("opp-form-error");
  errBox.classList.add("hidden");

  const id = document.getElementById("opp-id").value;
  const link = document.getElementById("opp-link").value.trim();

  // Validasi URL resmi (hasil perbaikan Bab IV)
  let validUrl = false;
  try {
    const parsed = new URL(link);
    validUrl = parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (_) {
    validUrl = false;
  }

  if (!validUrl) {
    errBox.textContent = "Format tautan resmi tidak valid. URL harus diawali dengan https:// atau http://";
    errBox.classList.remove("hidden");
    return;
  }

  const reqs = document
    .getElementById("opp-reqs")
    .value.split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const payload = {
    id: id || "opp-" + Date.now(),
    title: document.getElementById("opp-judul").value.trim(),
    org: document.getElementById("opp-penyelenggara").value.trim(),
    category: document.getElementById("opp-kategori").value,
    field: document.getElementById("opp-bidang").value,
    major: document.getElementById("opp-jurusan").value,
    deadline: document.getElementById("opp-deadline").value,
    phone: document.getElementById("opp-phone").value.trim(),
    email: document.getElementById("opp-email").value.trim(),
    link,
    desc: document.getElementById("opp-desc").value.trim(),
    reqs: reqs.length ? reqs : ["Mahasiswa aktif Politeknik Caltex Riau"],
    status: document.getElementById("opp-status").value,
    verified: document.getElementById("opp-verified").checked
  };

  if (id) {
    const idx = state.opportunities.findIndex((o) => o.id === id);
    if (idx >= 0) state.opportunities[idx] = payload;
    showToast("Informasi kegiatan berhasil diperbarui.");
  } else {
    state.opportunities.unshift(payload);
    showToast("Informasi kegiatan baru berhasil dipublikasikan.");
  }

  autoUpdateExpiredStatus(state);
  saveState();
  document.getElementById("modal-opp-form").classList.add("hidden");
  renderAdminDashboard();
}

/**
 * Ekspor Laporan Nyata ke Excel (.xls) dan Word (.doc)
 */
function buildReportHtml(title) {
  const rowsOpp = state.opportunities
    .map((opp, idx) => {
      const cnt = state.interests.filter((i) => i.oppId === opp.id).length;
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(opp.title)}</td>
          <td>${escapeHtml(opp.category)}</td>
          <td>${escapeHtml(opp.org)}</td>
          <td>${escapeHtml(opp.major)}</td>
          <td>${formatDateID(opp.deadline)}</td>
          <td>${getEffectiveStatus(opp)}</td>
          <td>${cnt}</td>
        </tr>
      `;
    })
    .join("");

  const rowsInt = state.interests
    .map((it, idx) => {
      const mhs = state.users.find((u) => u.id === it.userId);
      const opp = state.opportunities.find((o) => o.id === it.oppId);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${escapeHtml(mhs ? mhs.name : "-")}</td>
          <td>${escapeHtml(mhs ? mhs.nim : "-")}</td>
          <td>${escapeHtml(mhs ? mhs.kelas : "-")}</td>
          <td>${escapeHtml(opp ? opp.title : "-")}</td>
          <td>${formatDateID(it.date)}</td>
          <td>${escapeHtml(it.note)}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="UTF-8" />
      <style>
        body { font-family: Arial, sans-serif; font-size: 11pt; }
        h2, h3 { color: #0b3d5c; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 20px; }
        th, td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: left; }
        th { background-color: #0b3d5c; color: #ffffff; }
      </style>
    </head>
    <body>
      <h2>${escapeHtml(title)}</h2>
      <p>Politeknik Caltex Riau — Dicetak pada ${formatDateID(offsetDate(0))}</p>
      <h3>1. Rekapitulasi Daftar Kegiatan</h3>
      <table>
        <thead>
          <tr>
            <th>No</th><th>Judul Kegiatan</th><th>Kategori</th><th>Penyelenggara</th>
            <th>Jurusan</th><th>Batas Daftar</th><th>Status</th><th>Peminat</th>
          </tr>
        </thead>
        <tbody>${rowsOpp}</tbody>
      </table>
      <h3>2. Daftar Mahasiswa Peminat</h3>
      <table>
        <thead>
          <tr>
            <th>No</th><th>Nama Mahasiswa</th><th>NIM</th><th>Kelas</th>
            <th>Kegiatan</th><th>Tanggal Daftar</th><th>Catatan</th>
          </tr>
        </thead>
        <tbody>${rowsInt}</tbody>
      </table>
    </body>
    </html>
  `;
}

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob(["\ufeff", content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* ============================================================
   DASHBOARD DOSEN / WALI DOSEN
   ============================================================ */
function renderDosenDashboard() {
  if (!currentUser || currentUser.role !== "dosen") return;

  const mahasiswaList = state.users.filter((u) => u.role === "mahasiswa");
  const aktifMinatIds = new Set(state.interests.map((i) => i.userId));
  const activeOpps = state.opportunities.filter((o) => getEffectiveStatus(o) === "Aktif");

  document.getElementById("dsn-kpi-mhs").textContent = mahasiswaList.length;
  document.getElementById("dsn-kpi-aktif").textContent = aktifMinatIds.size;
  document.getElementById("dsn-kpi-rek").textContent = state.recommendations.length;
  document.getElementById("dsn-kpi-opp").textContent = activeOpps.length;

  renderDosenKelasTable();
  renderDosenMinatTable();
  renderDosenRekFormAndHistory();
}

function renderDosenKelasTable() {
  const kelas = document.getElementById("dosen-filter-kelas").value;
  const tbody = document.getElementById("dosen-kelas-tbody");
  const students = state.users.filter(
    (u) => u.role === "mahasiswa" && (kelas === "Semua" || u.kelas === kelas)
  );

  if (students.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted-text">Tidak ada mahasiswa pada kelas terpilih.</td></tr>`;
    return;
  }

  tbody.innerHTML = students
    .map((mhs) => {
      const mhsInts = state.interests.filter((i) => i.userId === mhs.id);
      const titles = mhsInts
        .map((i) => {
          const opp = state.opportunities.find((o) => o.id === i.oppId);
          return opp ? opp.title : "";
        })
        .filter(Boolean);

      return `
        <tr>
          <td><strong>${escapeHtml(mhs.name)}</strong></td>
          <td>${escapeHtml(mhs.nim)}</td>
          <td><span class="badge badge-active">${escapeHtml(mhs.kelas)}</span></td>
          <td>${escapeHtml(mhs.jurusan)}</td>
          <td><strong>${mhsInts.length}</strong> kegiatan</td>
          <td>${titles.length ? titles.map((t) => `• ${escapeHtml(t)}`).join("<br/>") : `<span class="muted-text">Belum mendaftar minat</span>`}</td>
          <td>
            <button type="button" class="btn btn-primary btn-sm" data-quick-rek="${mhs.id}">
              Kirim Rekomendasi
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderDosenMinatTable() {
  const kat = document.getElementById("dosen-filter-kat-minat").value;
  const tbody = document.getElementById("dosen-minat-tbody");

  const rows = state.interests.filter((it) => {
    const opp = state.opportunities.find((o) => o.id === it.oppId);
    if (!opp) return false;
    return kat === "Semua" || opp.category === kat;
  });

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted-text">Belum ada data minat pada kategori ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((it) => {
      const mhs = state.users.find((u) => u.id === it.userId);
      const opp = state.opportunities.find((o) => o.id === it.oppId);
      return `
        <tr>
          <td><strong>${escapeHtml(mhs ? mhs.name : "-")}</strong><br/><small class="muted-text">${escapeHtml(mhs ? mhs.nim : "")}</small></td>
          <td>${escapeHtml(mhs ? mhs.kelas : "-")}</td>
          <td>${escapeHtml(opp ? opp.title : "-")}</td>
          <td><span class="badge ${getCategoryBadgeClass(opp ? opp.category : "")}">${escapeHtml(opp ? opp.category : "-")}</span></td>
          <td>${formatDateID(it.date)}</td>
          <td>${escapeHtml(it.note)}</td>
        </tr>
      `;
    })
    .join("");
}

function renderDosenRekFormAndHistory() {
  const targetSel = document.getElementById("rek-target");
  const oppSel = document.getElementById("rek-opp");
  const prevTarget = targetSel.value;

  const students = state.users.filter((u) => u.role === "mahasiswa");
  const classes = [...new Set(students.map((s) => s.kelas))];

  targetSel.innerHTML =
    `<optgroup label="Mahasiswa Individu">` +
    students
      .map((s) => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.kelas)} - ${escapeHtml(s.nim)})</option>`)
      .join("") +
    `</optgroup><optgroup label="Seluruh Mahasiswa Satu Kelas">` +
    classes.map((k) => `<option value="kelas:${escapeHtml(k)}">Seluruh Kelas ${escapeHtml(k)}</option>`).join("") +
    `</optgroup>`;

  if (prevTarget) targetSel.value = prevTarget;

  const activeOpps = state.opportunities.filter((o) => getEffectiveStatus(o) === "Aktif");
  oppSel.innerHTML = activeOpps
    .map((o) => `<option value="${o.id}">[${escapeHtml(o.category)}] ${escapeHtml(o.title)}</option>`)
    .join("");

  const histEl = document.getElementById("dosen-rek-history");
  if (state.recommendations.length === 0) {
    histEl.innerHTML = `<p class="muted-text small-text">Belum ada rekomendasi yang dikirim.</p>`;
    return;
  }

  histEl.innerHTML = state.recommendations
    .slice()
    .reverse()
    .map((rek) => {
      const opp = state.opportunities.find((o) => o.id === rek.oppId);
      let targetLabel = rek.targetUserId;
      if (rek.targetUserId.startsWith("kelas:")) {
        targetLabel = `Seluruh Kelas ${rek.targetUserId.replace("kelas:", "")}`;
      } else {
        const mhs = state.users.find((u) => u.id === rek.targetUserId);
        targetLabel = mhs ? `${mhs.name} (${mhs.kelas})` : rek.targetUserId;
      }

      return `
        <div class="rek-history-item">
          <div><strong>Kepada:</strong> ${escapeHtml(targetLabel)}</div>
          <div><strong>Kegiatan:</strong> ${escapeHtml(opp ? opp.title : "-")}</div>
          <div class="muted-text small-text" style="margin-top:4px;">"${escapeHtml(rek.note)}" • ${formatDateID(rek.date)}</div>
        </div>
      `;
    })
    .join("");
}

function switchDosenTab(tabName) {
  currentDosenTab = tabName;
  document.querySelectorAll("#dosen-tabs .subnav-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.dosenTab === tabName);
  });
  document.getElementById("dosen-tab-kelas").classList.toggle("hidden", tabName !== "kelas");
  document.getElementById("dosen-tab-minat").classList.toggle("hidden", tabName !== "minat");
  document.getElementById("dosen-tab-rekomendasi").classList.toggle("hidden", tabName !== "rekomendasi");
}

/* ============================================================
   EVENT LISTENERS INISIALISASI
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  // Tab Login / Registrasi
  document.querySelectorAll(".auth-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".auth-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.dataset.authTab;
      document.getElementById("login-form").classList.toggle("hidden", tab !== "login");
      document.getElementById("register-form").classList.toggle("hidden", tab !== "register");
    });
  });

  // Login Form Submit
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const pass = document.getElementById("login-password").value;
    const errEl = document.getElementById("login-error");

    const user = state.users.find((u) => u.email.toLowerCase() === email && u.password === pass);
    if (!user) {
      errEl.textContent = "Email atau kata sandi tidak cocok. Gunakan tombol Akun Demo di bawah untuk masuk cepat.";
      errEl.classList.remove("hidden");
      return;
    }
    errEl.classList.add("hidden");
    loginAsUser(user);
  });

  // Registrasi Mahasiswa
  document.getElementById("register-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const msgEl = document.getElementById("register-msg");
    const email = document.getElementById("reg-email").value.trim().toLowerCase();

    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      msgEl.className = "form-alert";
      msgEl.textContent = "Email sudah terdaftar. Silakan masuk melalui tab Masuk.";
      return;
    }

    const newUser = {
      id: "mhs-" + Date.now(),
      role: "mahasiswa",
      name: document.getElementById("reg-nama").value.trim(),
      nim: document.getElementById("reg-nim").value.trim(),
      jurusan: document.getElementById("reg-jurusan").value,
      kelas: document.getElementById("reg-kelas").value,
      email,
      password: document.getElementById("reg-password").value
    };

    state.users.push(newUser);
    saveState();
    msgEl.className = "form-alert success";
    msgEl.textContent = "Akun berhasil dibuat! Mengarahkan ke Dashboard Mahasiswa...";
    setTimeout(() => {
      document.getElementById("register-form").reset();
      msgEl.classList.add("hidden");
      loginAsUser(newUser);
    }, 800);
  });

  // Tombol Masuk Cepat (Demo)
  document.querySelectorAll("[data-demo-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.demoRole;
      const user = state.users.find((u) => u.role === role);
      if (user) loginAsUser(user);
    });
  });

  // Logout & Reset Demo
  document.getElementById("btn-logout").addEventListener("click", logout);
  document.getElementById("btn-reset-demo").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    showToast("Data demo telah dikembalikan ke kondisi awal.");
    if (currentUser) {
      const refreshed = state.users.find((u) => u.role === currentUser.role) || state.users[0];
      loginAsUser(refreshed);
    }
  });

  // Notifikasi Dropdown
  document.getElementById("btn-notif").addEventListener("click", () => {
    document.getElementById("notif-dropdown").classList.toggle("hidden");
  });
  document.getElementById("btn-clear-notif").addEventListener("click", () => {
    document.getElementById("notif-dropdown").classList.add("hidden");
  });

  // Mahasiswa Tabs & Filters
  document.querySelectorAll("#mhs-tabs .subnav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mhs-tabs .subnav-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentMhsTab = btn.dataset.mhsTab;
      renderMahasiswaDashboard();
    });
  });

  ["filter-search", "filter-kategori", "filter-bidang", "filter-jurusan", "filter-tanggal"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderMahasiswaDashboard);
    document.getElementById(id).addEventListener("change", renderMahasiswaDashboard);
  });

  document.getElementById("btn-reset-filter").addEventListener("click", () => {
    document.getElementById("filter-search").value = "";
    document.getElementById("filter-kategori").value = "Semua";
    document.getElementById("filter-bidang").value = "Semua";
    document.getElementById("filter-jurusan").value = "Semua";
    document.getElementById("filter-tanggal").value = "aktif";
    renderMahasiswaDashboard();
  });

  document.getElementById("btn-filter-urgent").addEventListener("click", () => {
    currentMhsTab = "all";
    document.querySelectorAll("#mhs-tabs .subnav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.mhsTab === "all");
    });
    document.getElementById("filter-tanggal").value = "urgent";
    renderMahasiswaDashboard();
  });

  // Delegasi klik kartu, favorit, modal detail, admin & dosen
  document.body.addEventListener("click", (e) => {
    const detailBtn = e.target.closest("[data-open-detail]");
    if (detailBtn) {
      openDetailModal(detailBtn.dataset.openDetail);
      return;
    }

    const favBtn = e.target.closest("[data-toggle-fav]");
    if (favBtn) {
      toggleFavorite(favBtn.dataset.toggleFav);
      return;
    }

    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) {
      document.getElementById(closeBtn.dataset.closeModal).classList.add("hidden");
      return;
    }

    const editOppBtn = e.target.closest("[data-edit-opp]");
    if (editOppBtn) {
      openOppModal(editOppBtn.dataset.editOpp);
      return;
    }

    const toggleStBtn = e.target.closest("[data-toggle-status]");
    if (toggleStBtn) {
      const opp = state.opportunities.find((o) => o.id === toggleStBtn.dataset.toggleStatus);
      if (opp) {
        opp.status = getEffectiveStatus(opp) === "Aktif" ? "Berakhir" : "Aktif";
        if (opp.status === "Aktif" && daysUntil(opp.deadline) < 0) {
          opp.deadline = offsetDate(7);
        }
        saveState();
        renderAdminDashboard();
        showToast(`Status kegiatan diubah menjadi ${opp.status}.`);
      }
      return;
    }

    const delOppBtn = e.target.closest("[data-delete-opp]");
    if (delOppBtn) {
      const id = delOppBtn.dataset.deleteOpp;
      state.opportunities = state.opportunities.filter((o) => o.id !== id);
      state.interests = state.interests.filter((i) => i.oppId !== id);
      saveState();
      renderAdminDashboard();
      showToast("Informasi kegiatan berhasil dihapus.");
      return;
    }

    const addMasterBtn = e.target.closest("[data-add-master]");
    if (addMasterBtn) {
      const key = addMasterBtn.dataset.addMaster;
      const inputMap = {
        categories: "new-kategori-input",
        fields: "new-bidang-input",
        majors: "new-jurusan-input"
      };
      const inp = document.getElementById(inputMap[key]);
      const val = inp.value.trim();
      if (val && !state[key].includes(val)) {
        state[key].push(val);
        inp.value = "";
        saveState();
        renderAdminMasterData();
        showToast(`"${val}" berhasil ditambahkan.`);
      }
      return;
    }

    const delMasterBtn = e.target.closest("[data-del-master]");
    if (delMasterBtn) {
      const key = delMasterBtn.dataset.delMaster;
      const idx = Number(delMasterBtn.dataset.idx);
      if (state[key].length > 1) {
        state[key].splice(idx, 1);
        saveState();
        renderAdminMasterData();
        showToast("Item berhasil dihapus.");
      }
      return;
    }

    const quickRekBtn = e.target.closest("[data-quick-rek]");
    if (quickRekBtn) {
      switchDosenTab("rekomendasi");
      renderDosenRekFormAndHistory();
      document.getElementById("rek-target").value = quickRekBtn.dataset.quickRek;
      document.getElementById("rek-catatan").focus();
      return;
    }
  });

  // Tombol di dalam Modal Detail
  document.getElementById("btn-detail-fav").addEventListener("click", () => {
    if (activeDetailOppId) toggleFavorite(activeDetailOppId);
  });
  document.getElementById("btn-detail-minat").addEventListener("click", submitMahasiswaInterest);

  // Admin Tabs & Actions
  document.querySelectorAll("#admin-tabs .subnav-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentAdminTab = btn.dataset.adminTab;
      document.querySelectorAll("#admin-tabs .subnav-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      ["kelola", "kategori", "rekap", "laporan"].forEach((t) => {
        document.getElementById(`admin-tab-${t}`).classList.toggle("hidden", t !== currentAdminTab);
      });
    });
  });

  document.getElementById("btn-open-add-opp").addEventListener("click", () => openOppModal(null));
  document.getElementById("opp-form").addEventListener("submit", handleSaveOpp);
  document.getElementById("admin-search-opp").addEventListener("input", renderAdminOppTable);
  document.getElementById("admin-filter-status").addEventListener("change", renderAdminOppTable);
  document.getElementById("admin-rekap-filter").addEventListener("change", renderAdminRekap);

  document.getElementById("btn-export-excel").addEventListener("click", () => {
    const html = buildReportHtml("Laporan Rekapitulasi CareerHub PCR");
    downloadBlob(html, "Laporan_CareerHub_PCR.xls", "application/vnd.ms-excel;charset=utf-8");
    showToast("Laporan Excel (.xls) berhasil diunduh.");
  });

  document.getElementById("btn-export-word").addEventListener("click", () => {
    const html = buildReportHtml("Laporan Rekapitulasi CareerHub PCR");
    downloadBlob(html, "Laporan_CareerHub_PCR.doc", "application/msword;charset=utf-8");
    showToast("Laporan Word (.doc) berhasil diunduh.");
  });

  // Dosen Tabs & Actions
  document.querySelectorAll("#dosen-tabs .subnav-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchDosenTab(btn.dataset.dosenTab));
  });

  document.getElementById("btn-jump-rekomendasi").addEventListener("click", () => {
    switchDosenTab("rekomendasi");
  });

  document.getElementById("dosen-filter-kelas").addEventListener("change", renderDosenKelasTable);
  document.getElementById("dosen-filter-kat-minat").addEventListener("change", renderDosenMinatTable);

  document.getElementById("form-rekomendasi").addEventListener("submit", (e) => {
    e.preventDefault();
    const targetUserId = document.getElementById("rek-target").value;
    const oppId = document.getElementById("rek-opp").value;
    const note = document.getElementById("rek-catatan").value.trim();

    if (!targetUserId || !oppId || !note) return;

    state.recommendations.push({
      id: "rek-" + Date.now(),
      dosenName: currentUser.name,
      targetUserId,
      oppId,
      date: offsetDate(0),
      note
    });
    saveState();
    document.getElementById("rek-catatan").value = "";
    renderDosenDashboard();
    showToast("Rekomendasi berhasil dikirim ke akun mahasiswa!");
  });
});
