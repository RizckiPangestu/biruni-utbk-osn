const DURASI_SUBTES_MENIT = {
  PU: 30,
  PPU: 15,
  PBM: 25,
  PK: 20,
  LBI: 45,
  LBE: 30,
  PM: 42.5
};

const NAMA_SUBTES = {
  PU: "Penalaran Umum",
  PPU: "Pengetahuan & Pemahaman Umum",
  PBM: "Pemahaman Bacaan & Menulis",
  PK: "Pengetahuan Kuantitatif",
  LBI: "Literasi Bahasa Indonesia",
  LBE: "Literasi Bahasa Inggris",
  PM: "Penalaran Matematika"
};

const KATALOG_PROGRAM = [
  {
    id: "PKT-01",
    jalur: "UTBK",
    tipe: "Tryout",
    judul: "Tryout UTBK Paket 01 (Runut per Subtes)",
    deskripsi: "Dikerjakan berurutan per subtes dengan alokasi waktu tiap sesi dan pembahasan.",
    aksesTryout: true
  },
  {
    id: "OSN-MAT-01",
    jalur: "OLIMPIADE",
    tipe: "Tryout",
    judul: "Latihan Olimpiade Matematika Dasar",
    deskripsi: "Asah logika, pola bilangan, dan pemecahan masalah tingkat olimpiade.",
    aksesTryout: false
  },
  {
    id: "VID-UTBK-PU",
    jalur: "UTBK",
    tipe: "Video",
    judul: "Video Strategi Penalaran Umum (PU)",
    deskripsi: "Ringkasan pola silogisme, pernyataan majemuk, dan analisis data.",
    aksesTryout: false
  },
  {
    id: "VID-OSN-KOMBI",
    jalur: "OLIMPIADE",
    tipe: "Video",
    judul: "Video Konsep Kombinatorika & Prinsip Rumah Merpati",
    deskripsi: "Penjelasan bertahap strategi olimpiade beserta contoh soal.",
    aksesTryout: false
  }
];

const DAFTAR_VIDEO = [
  {
    id: "v1",
    jalur: "UTBK",
    judul: "Strategi Cepat Silogisme & Modus Tollens",
    durasi: "12 menit",
    embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    deskripsi: "Panduan membaca premis secara sistematis agar tidak terjebak opsi jebakan pada subtes PU."
  },
  {
    id: "v2",
    jalur: "UTBK",
    judul: "Membaca Grafik & Tabel Penalaran Matematika",
    durasi: "15 menit",
    embedUrl: "",
    deskripsi: "Langkah mengekstrak data kuantitatif dari grafik dan menghubungkannya dengan pertanyaan."
  },
  {
    id: "v3",
    jalur: "OLIMPIADE",
    judul: "Pengantar Kombinatorika & Counting Olimpiade",
    durasi: "18 menit",
    embedUrl: "",
    deskripsi: "Teknik menghitung kasus tanpa terlewat dan menghindari perhitungan ganda pada soal olimpiade."
  }
];

const STORAGE_AKUN_KEY = "biruni_akun_terdaftar";

let daftarSubtesRunut = [];
let idxSubtesAktif = 0;
let soalTampil = [];
let indeksAktif = 0;
let jawabanUser = {};
let statusRagu = {};
let sisaDetik = 30 * 60;
let intervalTimer = null;
let filterBeranda = "SEMUA";
let riwayatSkor = [];
let daftarPrivat = [];

// Referensi Elemen
const elLoginView = document.getElementById("login-view");
const elAppShell = document.getElementById("app-shell");
const elUserBadge = document.getElementById("user-badge");
const elLoginForm = document.getElementById("login-form");
const elRegForm = document.getElementById("register-form");
const elBtnToggleReg = document.getElementById("btn-toggle-register");
const elSwitchText = document.getElementById("switch-text");
const elRegPesan = document.getElementById("reg-pesan");

const pages = {
  beranda: document.getElementById("page-beranda"),
  belajar: document.getElementById("page-belajar"),
  paket: document.getElementById("page-paket"),
  tryout: document.getElementById("page-tryout-ruang")
};

const modePanels = {
  tryout: document.getElementById("mode-tryout"),
  video: document.getElementById("mode-video"),
  privat: document.getElementById("mode-privat")
};

// Keamanan Hash Password (Lokal Browser)
async function hashPassword(teks) {
  const encoder = new TextEncoder();
  const data = encoder.encode(teks);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

function ambilDaftarAkun() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_AKUN_KEY) || "[]");
  } catch (err) {
    return [];
  }
}

function simpanDaftarAkun(list) {
  localStorage.setItem(STORAGE_AKUN_KEY, JSON.stringify(list));
}

// Login & Daftar
elBtnToggleReg.addEventListener("click", () => {
  const sedangDaftar = !elRegForm.classList.contains("hidden");
  if (sedangDaftar) {
    elRegForm.classList.add("hidden");
    elLoginForm.classList.remove("hidden");
    elSwitchText.textContent = "Belum punya akun?";
    elBtnToggleReg.textContent = "Daftar Sekarang";
  } else {
    elRegForm.classList.remove("hidden");
    elLoginForm.classList.add("hidden");
    elSwitchText.textContent = "Sudah punya akun?";
    elBtnToggleReg.textContent = "Masuk di Sini";
  }
});

elRegForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nama = document.getElementById("reg-nama").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const password = document.getElementById("reg-password").value;

  const akunLama = ambilDaftarAkun();
  if (akunLama.some((a) => a.email === email)) {
    elRegPesan.textContent = "Email ini sudah terdaftar di browser ini. Silakan masuk.";
    elRegPesan.classList.remove("hidden");
    return;
  }

  const passwordHash = await hashPassword(password);
  akunLama.push({ nama, email, passwordHash });
  simpanDaftarAkun(akunLama);

  elRegPesan.textContent = `Akun untuk ${nama} berhasil dibuat!`;
  elRegPesan.classList.remove("hidden");

  setTimeout(() => {
    elRegForm.reset();
    elRegPesan.classList.add("hidden");
    elRegForm.classList.add("hidden");
    elLoginForm.classList.remove("hidden");
    elSwitchText.textContent = "Belum punya akun?";
    elBtnToggleReg.textContent = "Daftar Sekarang";
    masukAplikasi(email, nama);
  }, 600);
});

elLoginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  const akunTersimpan = ambilDaftarAkun().find((a) => a.email === email);
  if (akunTersimpan) {
    const inputHash = await hashPassword(password);
    if (inputHash !== akunTersimpan.passwordHash) {
      alert("Password tidak sesuai!");
      return;
    }
    masukAplikasi(email, akunTersimpan.nama);
    return;
  }

  masukAplikasi(email);
});

document.getElementById("btn-demo-login").addEventListener("click", () => {
  masukAplikasi("siswa.biruni@example.com", "Siswa Biruni");
});

document.getElementById("btn-logout").addEventListener("click", () => {
  clearInterval(intervalTimer);
  elAppShell.classList.add("hidden");
  elLoginView.classList.remove("hidden");
});

function masukAplikasi(email, namaCustom) {
  elUserBadge.textContent = namaCustom || (email ? email.split("@")[0] : "Siswa Biruni");
  elLoginView.classList.add("hidden");
  elAppShell.classList.remove("hidden");
  bukaHalaman("beranda");
  renderBeranda();
  renderBelajar();
  renderPaketSaya();
}

function bukaHalaman(namaHalaman) {
  Object.values(pages).forEach((el) => el.classList.add("hidden"));
  if (pages[namaHalaman]) {
    pages[namaHalaman].classList.remove("hidden");
  }
  document.querySelectorAll(".nav-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === namaHalaman);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bukaModeBelajar(mode) {
  bukaHalaman("belajar");
  Object.keys(modePanels).forEach((k) => {
    modePanels[k].classList.toggle("hidden", k !== mode);
  });
  document.querySelectorAll(".mode-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
}

document.querySelectorAll(".nav-link").forEach((btn) => {
  btn.addEventListener("click", () => bukaHalaman(btn.dataset.page));
});

document.querySelectorAll(".mode-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => bukaModeBelajar(btn.dataset.mode));
});

document.getElementById("hero-ke-belajar").addEventListener("click", () => bukaModeBelajar("tryout"));
document.getElementById("hero-ke-privat").addEventListener("click", () => bukaModeBelajar("privat"));

document.querySelectorAll(".fitur-mini-card").forEach((card) => {
  card.addEventListener("click", () => bukaModeBelajar(card.dataset.jump));
});

// Beranda & Katalog
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBeranda = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
    renderBeranda();
  });
});

function buatKartuProgram(item) {
  const div = document.createElement("div");
  div.className = "card program-card";
  const tombolLabel = item.tipe === "Tryout"
    ? (item.aksesTryout ? "Mulai Tryout" : "Lihat Paket Tryout")
    : item.tipe === "Video"
      ? "Tonton Video"
      : "Atur Les Privat";

  div.innerHTML = `
    <div>
      <div class="program-meta">
        <span class="subtes-badge">${item.jalur}</span>
        <span class="topik-label">${item.tipe}</span>
      </div>
      <h4>${item.judul}</h4>
      <p>${item.deskripsi}</p>
    </div>
    <button class="btn-primary" type="button">${tombolLabel}</button>
  `;

  div.querySelector("button").addEventListener("click", () => {
    if (item.tipe === "Tryout" && item.aksesTryout) {
      mulaiRuangTryout();
    } else if (item.tipe === "Tryout") {
      bukaModeBelajar("tryout");
    } else if (item.tipe === "Video") {
      bukaModeBelajar("video");
    } else {
      bukaModeBelajar("privat");
    }
  });
  return div;
}

function renderBeranda() {
  const wrap = document.getElementById("beranda-katalog");
  wrap.innerHTML = "";
  const list = filterBeranda === "SEMUA"
    ? KATALOG_PROGRAM
    : KATALOG_PROGRAM.filter((p) => p.jalur === filterBeranda);

  list.forEach((item) => wrap.appendChild(buatKartuProgram(item)));
}

function renderBelajar() {
  const paketWrap = document.getElementById("daftar-paket-tryout");
  paketWrap.innerHTML = "";
  const semuaSoal = (typeof DATA_PAKET !== "undefined" && DATA_PAKET.soal) ? DATA_PAKET.soal : [];

  const kartuUtama = document.createElement("div");
  kartuUtama.className = "card program-card";
  kartuUtama.innerHTML = `
    <div>
      <div class="program-meta">
        <span class="subtes-badge">UTBK</span>
        <span class="topik-label">Runut per Subtes (${semuaSoal.length} soal)</span>
      </div>
      <h4>${(typeof DATA_PAKET !== "undefined" && DATA_PAKET.id_paket) ? DATA_PAKET.id_paket : "PKT-01"} — Simulasi Tryout UTBK</h4>
      <p>Dikerjakan berurutan per subtes sesuai alokasi waktu tiap sesi.</p>
    </div>
    <button class="btn-primary" type="button">Mulai Tryout Runut</button>
  `;
  kartuUtama.querySelector("button").addEventListener("click", mulaiRuangTryout);
  paketWrap.appendChild(kartuUtama);

  const kartuOsn = document.createElement("div");
  kartuOsn.className = "card program-card";
  kartuOsn.innerHTML = `
    <div>
      <div class="program-meta">
        <span class="subtes-badge">OLIMPIADE</span>
        <span class="topik-label">Segera Hadir</span>
      </div>
      <h4>OSN-01 — Paket Latihan Olimpiade</h4>
      <p>Bank soal olimpiade sedang disusun bertahap. Sementara ini kamu bisa mulai dari video konsep atau les privat.</p>
    </div>
    <button class="btn-secondary" type="button">Buka Video Olimpiade</button>
  `;
  kartuOsn.querySelector("button").addEventListener("click", () => bukaModeBelajar("video"));
  paketWrap.appendChild(kartuOsn);

  renderPlaylistVideo();
}

// Video Pembelajaran
function pilihVideo(video) {
  document.getElementById("video-kategori-badge").textContent = video.jalur;
  document.getElementById("video-judul").textContent = video.judul;
  document.getElementById("video-deskripsi").textContent = video.deskripsi;

  const frameWrap = document.getElementById("video-frame-wrap");
  if (video.embedUrl) {
    frameWrap.innerHTML = `<iframe src="${video.embedUrl}" title="${video.judul}" allowfullscreen></iframe>`;
  } else {
    frameWrap.innerHTML = `<div style="padding:24px;text-align:center;">
      <strong>Slot Video Pembelajaran (${video.durasi})</strong>
      <p style="margin:6px 0 0;font-size:0.9rem;">Tempelkan tautan embed video materi untuk topik "${video.judul}".</p>
    </div>`;
  }

  document.querySelectorAll(".video-item-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.vid === video.id);
  });
}

function renderPlaylistVideo() {
  const listEl = document.getElementById("video-playlist");
  listEl.innerHTML = "";
  DAFTAR_VIDEO.forEach((vid, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "video-item-btn";
    btn.dataset.vid = vid.id;
    btn.innerHTML = `<strong>${vid.judul}</strong><small class="muted">${vid.jalur} • ${vid.durasi}</small>`;
    btn.addEventListener("click", () => pilihVideo(vid));
    listEl.appendChild(btn);
    if (idx === 0) pilihVideo(vid);
  });
}

// Les Privat
document.getElementById("privat-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const item = {
    program: document.getElementById("privat-program").value,
    topik: document.getElementById("privat-topik").value.trim(),
    jadwal: document.getElementById("privat-jadwal").value.trim(),
    catatan: document.getElementById("privat-catatan").value.trim()
  };
  daftarPrivat.unshift(item);
  renderDaftarPrivat();
  e.target.reset();
});

function renderDaftarPrivat() {
  const wrap = document.getElementById("privat-daftar");
  if (!daftarPrivat.length) {
    wrap.innerHTML = `<p class="muted">Belum ada pengajuan les privat yang dicatat.</p>`;
    return;
  }
  wrap.innerHTML = "";
  daftarPrivat.forEach((p) => {
    const div = document.createElement("div");
    div.className = "privat-item";
    div.innerHTML = `
      <span class="subtes-badge">${p.program}</span>
      <strong style="display:block;margin-top:6px;">${p.topik}</strong>
      <div class="muted">Jadwal: ${p.jadwal}</div>
      ${p.catatan ? `<div class="muted">Catatan: ${p.catatan}</div>` : ""}
    `;
    wrap.appendChild(div);
  });
}

function renderPaketSaya() {
  const wrap = document.getElementById("paket-saya-list");
  wrap.innerHTML = "";
  const aktifCard = document.createElement("div");
  aktifCard.className = "card program-card";
  aktifCard.innerHTML = `
    <div>
      <div class="program-meta">
        <span class="subtes-badge">AKTIF</span>
        <span class="topik-label">UTBK &amp; Olimpiade</span>
      </div>
      <h4>Akses Belajar Biruni (Paket Awal)</h4>
      <p>Termasuk tryout ${(typeof DATA_PAKET !== "undefined" && DATA_PAKET.id_paket) ? DATA_PAKET.id_paket : "PKT-01"}, video materi, dan pengajuan les privat.</p>
      <p class="mt-10"><strong>Riwayat Tryout:</strong> ${riwayatSkor.length ? riwayatSkor.join(" | ") : "Belum ada percobaan selesai"}</p>
    </div>
    <button class="btn-primary" type="button">Lanjut Tryout</button>
  `;
  aktifCard.querySelector("button").addEventListener("click", mulaiRuangTryout);
  wrap.appendChild(aktifCard);
}

// LOGIKA RUANG TRYOUT RUNUT PER SUBTES
const elPaketLabel = document.getElementById("paket-label");
const elTimer = document.getElementById("timer");
const elSubtesUrutanBadge = document.getElementById("subtes-urutan-badge");
const elSubtesJudulAktif = document.getElementById("subtes-judul-aktif");
const elSubtesKet = document.getElementById("subtes-ket");
const elSubtesTabs = document.getElementById("subtes-tabs");
const elBtnNextSubtes = document.getElementById("btn-next-subtes");
const elKonteksJudul = document.getElementById("konteks-judul");
const elKonteksIsi = document.getElementById("konteks-isi");
const elNomorBadge = document.getElementById("nomor-badge");
const elSubtesBadge = document.getElementById("subtes-badge");
const elTopikLabel = document.getElementById("topik-label");
const elPertanyaan = document.getElementById("pertanyaan-teks");
const elGambar = document.getElementById("soal-gambar");
const elOpsiList = document.getElementById("opsi-list");
const elNomorGrid = document.getElementById("nomor-grid");
const elBtnPrev = document.getElementById("btn-prev");
const elBtnNext = document.getElementById("btn-next");
const elBtnRagu = document.getElementById("btn-ragu");
const elBtnSelesai = document.getElementById("btn-selesai");
const elTryoutView = document.getElementById("tryout-view");
const elHasilView = document.getElementById("hasil-view");

function susunUrutanSubtes() {
  const semuaSoal = (typeof DATA_PAKET !== "undefined" && DATA_PAKET.soal) ? DATA_PAKET.soal : [];
  const urutanStandar = ["PU", "PPU", "PBM", "PK", "LBI", "LBE", "PM"];
  const adaDiData = new Set(
    semuaSoal.map((s) => (s.subtes || "").trim().toUpperCase()).filter(Boolean)
  );
  const hasil = [];
  urutanStandar.forEach((kode) => {
    if (adaDiData.has(kode)) hasil.push(kode);
  });
  adaDiData.forEach((kode) => {
    if (!hasil.includes(kode)) hasil.push(kode);
  });
  return hasil;
}

function hitungDurasiSubtes(kodeSubtes) {
  const menitStandar = DURASI_SUBTES_MENIT[kodeSubtes] || 20;
  return Math.max(5 * 60, Math.round(menitStandar * 60));
}

function mulaiRuangTryout() {
  bukaHalaman("tryout");
  elHasilView.classList.add("hidden");
  elTryoutView.classList.remove("hidden");
  elPaketLabel.textContent = (typeof DATA_PAKET !== "undefined" && DATA_PAKET.id_paket) ? DATA_PAKET.id_paket : "PKT-01";

  jawabanUser = {};
  statusRagu = {};
  daftarSubtesRunut = susunUrutanSubtes();
  muatSubtesKe(0);
}

function muatSubtesKe(indexSubtes) {
  const semuaSoal = (typeof DATA_PAKET !== "undefined" && DATA_PAKET.soal) ? DATA_PAKET.soal : [];
  if (!daftarSubtesRunut.length) {
    soalTampil = [...semuaSoal];
    elSubtesUrutanBadge.textContent = "Sesi 1";
    elSubtesJudulAktif.textContent = "Paket Soal";
    elSubtesKet.textContent = `${soalTampil.length} soal`;
    indeksAktif = 0;
    sisaDetik = 30 * 60;
    renderSoal();
    renderNavigasi();
    mulaiTimer();
    return;
  }

  idxSubtesAktif = indexSubtes;
  const kode = daftarSubtesRunut[idxSubtesAktif];
  const nama = NAMA_SUBTES[kode] || kode;

  soalTampil = semuaSoal.filter(
    (s) => (s.subtes || "").trim().toUpperCase() === kode
  );
  indeksAktif = 0;
  sisaDetik = hitungDurasiSubtes(kode);

  elSubtesUrutanBadge.textContent = `Sesi ${idxSubtesAktif + 1} / ${daftarSubtesRunut.length}`;
  elSubtesJudulAktif.textContent = `${kode} — ${nama}`;
  elSubtesKet.textContent = `${soalTampil.length} soal`;

  const isSubtesTerakhir = idxSubtesAktif >= daftarSubtesRunut.length - 1;
  elBtnNextSubtes.textContent = isSubtesTerakhir ? "Selesai Semua Sesi" : "Lanjut Subtes →";

  renderLangkahSubtes();
  renderSoal();
  renderNavigasi();
  mulaiTimer();
}

function renderLangkahSubtes() {
  elSubtesTabs.innerHTML = "";
  daftarSubtesRunut.forEach((kode, idx) => {
    const span = document.createElement("span");
    span.className = "subtes-step-pill";
    if (idx < idxSubtesAktif) span.classList.add("done");
    if (idx === idxSubtesAktif) span.classList.add("active");
    span.textContent = `${idx + 1}. ${kode}`;
    elSubtesTabs.appendChild(span);
  });
}

function lanjutSubtesOtomatisAtauManual() {
  if (idxSubtesAktif < daftarSubtesRunut.length - 1) {
    muatSubtesKe(idxSubtesAktif + 1);
  } else {
    selesaikanTryout();
  }
}

function formatWaktu(totalDetik) {
  const aman = Math.max(0, Math.round(totalDetik));
  const jam = String(Math.floor(aman / 3600)).padStart(2, "0");
  const menit = String(Math.floor((aman % 3600) / 60)).padStart(2, "0");
  const detik = String(aman % 60).padStart(2, "0");
  return `${jam}:${menit}:${detik}`;
}

function mulaiTimer() {
  clearInterval(intervalTimer);
  elTimer.textContent = formatWaktu(sisaDetik);
  intervalTimer = setInterval(() => {
    sisaDetik -= 1;
    elTimer.textContent = formatWaktu(sisaDetik);
    if (sisaDetik <= 0) {
      clearInterval(intervalTimer);
      if (daftarSubtesRunut.length && idxSubtesAktif < daftarSubtesRunut.length - 1) {
        muatSubtesKe(idxSubtesAktif + 1);
      } else {
        selesaikanTryout();
      }
    }
  }, 1000);
}

function renderKonteks(idKonteks) {
  if (
    idKonteks &&
    idKonteks !== "-" &&
    typeof DATA_PAKET !== "undefined" &&
    DATA_PAKET.konteks &&
    DATA_PAKET.konteks[idKonteks]
  ) {
    const ctx = DATA_PAKET.konteks[idKonteks];
    elKonteksJudul.textContent = ctx.judul;
    elKonteksIsi.textContent = ctx.isi;
  } else {
    elKonteksJudul.textContent = "Soal Mandiri";
    elKonteksIsi.textContent =
      "Soal ini berdiri sendiri dan tidak menggunakan bacaan atau stimulus bersama.";
  }
}

function renderSoal() {
  if (!soalTampil.length) {
    elNomorBadge.textContent = "Kosong";
    elSubtesBadge.textContent = daftarSubtesRunut[idxSubtesAktif] || "-";
    elTopikLabel.textContent = "";
    elPertanyaan.textContent = "Belum ada soal pada subtes ini.";
    elOpsiList.innerHTML = "";
    elGambar.classList.add("hidden");
    return;
  }

  const soal = soalTampil[indeksAktif];
  renderKonteks(soal.id_konteks);

  elNomorBadge.textContent = `Soal ${indeksAktif + 1} / ${soalTampil.length}`;
  elSubtesBadge.textContent = soal.subtes;
  elTopikLabel.textContent = soal.topik;
  elPertanyaan.textContent = soal.pertanyaan;

  if (soal.gambar) {
    elGambar.src = soal.gambar;
    elGambar.classList.remove("hidden");
  } else {
    elGambar.src = "";
    elGambar.classList.add("hidden");
  }

  elOpsiList.innerHTML = "";
  ["A", "B", "C", "D", "E"].forEach((huruf) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "opsi-item";
    if (jawabanUser[soal.id_soal] === huruf) {
      btn.classList.add("selected");
    }
    btn.innerHTML = `<span class="opsi-huruf">${huruf}.</span><span>${soal.opsi[huruf]}</span>`;
    btn.addEventListener("click", () => {
      jawabanUser[soal.id_soal] = huruf;
      renderSoal();
      renderNavigasi();
    });
    elOpsiList.appendChild(btn);
  });

  elBtnPrev.disabled = indeksAktif === 0;
  elBtnNext.disabled = indeksAktif === soalTampil.length - 1;

  const isRagu = Boolean(statusRagu[soal.id_soal]);
  elBtnRagu.classList.toggle("active", isRagu);
  elBtnRagu.textContent = isRagu ? "Ditandai Ragu" : "Ragu-Ragu";

  if (window.MathJax && window.MathJax.typesetPromise) {
    window.MathJax.typesetPromise();
  }
}

function renderNavigasi() {
  elNomorGrid.innerHTML = "";
  soalTampil.forEach((soal, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nomor-btn";
    btn.textContent = idx + 1;

    if (jawabanUser[soal.id_soal]) btn.classList.add("answered");
    if (statusRagu[soal.id_soal]) btn.classList.add("ragu");
    if (idx === indeksAktif) btn.classList.add("active");

    btn.addEventListener("click", () => {
      indeksAktif = idx;
      renderSoal();
      renderNavigasi();
    });
    elNomorGrid.appendChild(btn);
  });
}

function selesaikanTryout() {
  clearInterval(intervalTimer);
  const semuaSoal = (typeof DATA_PAKET !== "undefined" && DATA_PAKET.soal) ? DATA_PAKET.soal : [];
  const total = semuaSoal.length;
  let benar = 0;
  let terjawab = 0;

  const elBahasList = document.getElementById("pembahasan-list");
  elBahasList.innerHTML = "";

  semuaSoal.forEach((soal, idx) => {
    const dipilih = jawabanUser[soal.id_soal] || "-";
    if (dipilih !== "-") terjawab += 1;
    const isBenar = dipilih === soal.kunci_jawaban;
    if (isBenar) benar += 1;

    const item = document.createElement("div");
    item.className = `card bahas-item ${isBenar ? "benar" : "salah"}`;
    item.innerHTML = `
      <div class="soal-meta">
        <span class="nomor-badge">Soal ${idx + 1}</span>
        <span class="subtes-badge">${soal.subtes}</span>
        <span class="status-pill ${isBenar ? "pill-benar" : "pill-salah"}">
          ${isBenar ? "Benar" : "Perlu Ditinjau"}
        </span>
      </div>
      <p><strong>Pertanyaan:</strong> ${soal.pertanyaan}</p>
      <p><strong>Jawaban Kamu:</strong> ${dipilih} | <strong>Kunci:</strong> ${soal.kunci_jawaban}</p>
      <p><strong>Pembahasan:</strong> ${soal.pembahasan}</p>
    `;
    elBahasList.appendChild(item);
  });

  const persen = total > 0 ? Math.round((benar / total) * 100) : 0;
  document.getElementById("skor-persen").textContent = `${persen}%`;
  document.getElementById("jumlah-benar").textContent = `${benar} / ${total}`;
  document.getElementById("jumlah-terjawab").textContent = `${terjawab} / ${total}`;

  riwayatSkor.unshift(`UTBK Runut: ${persen}% (${benar}/${total})`);
  renderPaketSaya();

  elTryoutView.classList.add("hidden");
  elHasilView.classList.remove("hidden");

  if (window.MathJax && window.MathJax.typesetPromise) {
    window.MathJax.typesetPromise();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

elBtnPrev.addEventListener("click", () => {
  if (indeksAktif > 0) {
    indeksAktif -= 1;
    renderSoal();
    renderNavigasi();
  }
});

elBtnNext.addEventListener("click", () => {
  if (indeksAktif < soalTampil.length - 1) {
    indeksAktif += 1;
    renderSoal();
    renderNavigasi();
  }
});

elBtnRagu.addEventListener("click", () => {
  if (!soalTampil.length) return;
  const idSoal = soalTampil[indeksAktif].id_soal;
  statusRagu[idSoal] = !statusRagu[idSoal];
  renderSoal();
  renderNavigasi();
});

elBtnNextSubtes.addEventListener("click", lanjutSubtesOtomatisAtauManual);
elBtnSelesai.addEventListener("click", selesaikanTryout);

document.getElementById("btn-ulang").addEventListener("click", () => {
  elHasilView.classList.add("hidden");
  elTryoutView.classList.remove("hidden");
  mulaiRuangTryout();
});

document.getElementById("btn-kembali-belajar").addEventListener("click", () => {
  clearInterval(intervalTimer);
  bukaModeBelajar("tryout");
});