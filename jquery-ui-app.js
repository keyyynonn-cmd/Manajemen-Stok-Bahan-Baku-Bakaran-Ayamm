// js/jquery-ui-app.js - Modul 5 & Modul 6 (jQuery Selector, Event, Effect & AJAX)
$(document).ready(function () {

    // SIDEBAR: simpan status tutup/buka.
    const sidebarLayout = document.querySelector(".app-layout");
    const sidebarToggle = document.getElementById("sidebarToggle");
    if (sidebarLayout) {
        const tertutup = localStorage.getItem("sidebarTertutup") === "true";
        sidebarLayout.classList.toggle("sidebar-collapsed", tertutup);
        if (sidebarToggle) {
            sidebarToggle.addEventListener("click", function () {
                const ditutup = sidebarLayout.classList.toggle("sidebar-collapsed");
                localStorage.setItem("sidebarTertutup", String(ditutup));
                sidebarToggle.setAttribute("aria-expanded", String(!ditutup));
            });
        }
    }

    function inisialNama(nama) {
        return (nama || "AK").trim().split(/\s+/).slice(0, 2)
            .map(function (bagian) { return bagian.charAt(0); }).join("").toUpperCase() || "AK";
    }

    function tampilkanUserNavbar(user) {
        const nama = user.nama || "Karyawan";
        $("#userName").text(nama);
        $("#userEmail").text(user.email || "");
        $("#userInitial").text(inisialNama(nama));
        const $foto = $("#userPhoto");
        if ($foto.length) {
            if (user.foto_profil) {
                $foto.attr("src", user.foto_profil + "?v=" + Date.now()).show()
                    .off("error").on("error", function () {
                        $(this).hide().closest(".user-avatar").removeClass("has-photo");
                    });
                $foto.closest(".user-avatar").addClass("has-photo");
            } else {
                $foto.hide().removeAttr("src").closest(".user-avatar").removeClass("has-photo");
            }
        }
        $("#welcomeText").text("Selamat datang, " + nama.split(" ")[0] + ". Berikut kondisi bahan baku dapur hari ini.");
    }

    const halamanLogin = $("#formLogin").length > 0 || $("#formRegister").length > 0;
    if (!halamanLogin && $(".app-layout").length) {
        $.ajax({url:"api/profile.php",type:"GET",dataType:"json",cache:false})
            .done(function(res) {
                if (res && res.ok && res.user) {
                    tampilkanUserNavbar(res.user);
                    window.profilPenggunaAktif = res.user;
                }
            })
            .fail(function(xhr) {
                if (xhr.status === 401) window.location.href = "login.html";
                else console.error("Gagal memuat profil navbar:", xhr.responseText || xhr.statusText);
            });
    }

    // MODAL TAMBAH: tombol pembuka sebelumnya belum memiliki event handler.
    const modalMap = {
        "#btnBukaModalBahan": "#modalBahan",
        "#btnBukaModalSupplier": "#modalSupplier",
        "#btnBukaModalTransaksi": "#modalTransaksi",
        "#btnBukaModalMenu": "#modalMenu",
        "#btnBukaModalMenuEmpty": "#modalMenu"
    };
    Object.entries(modalMap).forEach(function ([tombol, modal]) {
        $(document).off("click", tombol).on("click", tombol, function () {
            $(modal).stop(true, true).fadeIn(160).css("display", "flex");
        });
    });

    // Tombol batal/tutup dan klik area gelap menutup modal.
    $(document).off("click", ".tutup-modal").on("click", ".tutup-modal", function () {
        const target = $(this).data("target");
        if (target) $(target).stop(true, true).fadeOut(140);
    });
    $(document).off("click", ".modal-backdrop").on("click", ".modal-backdrop", function (e) {
        if (e.target === this) $(this).stop(true, true).fadeOut(140);
    });

    // Tab Login / Buat Akun
    $("#tabLogin").click(function () {
        $("#formRegister").hide();
        $("#formLogin").fadeIn(200);
        $(this).addClass("btn-primary");
        $("#tabRegister").removeClass("btn-primary");
    });

    $("#tabRegister").click(function () {
        $("#formLogin").hide();
        $("#formRegister").fadeIn(200);
        $(this).addClass("btn-primary");
        $("#tabLogin").removeClass("btn-primary");
    });

    // Submit Buat Akun via AJAX
    $("#formRegister").submit(function (e) {
        e.preventDefault();
        const payload = {
            action: "register",
            nama: $("#regNama").val().trim(),
            email: $("#regEmail").val().trim(),
            password: $("#regPassword").val()
        };

        $.ajax({
            url: "api/auth.php",
            type: "POST",
            data: payload,
            dataType: "json",
            success: function (res) {
                $("#pesanAuth").show().css({
                    background: res.ok ? "#e6f7ee" : "#fde8e8",
                    color: res.ok ? "#157347" : "#b42318"
                }).text(res.message);
                if (res.ok) {
                    setTimeout(function () { window.location.href = "home.html"; }, 500);
                }
            },
            error: function (xhr) { const r=xhr.responseJSON; $("#pesanAuth").show().css({background:"#fde8e8",color:"#b42318"}).text(r?.message || "Server tidak dapat dihubungi. Jalankan melalui XAMPP."); }
        });
    });

    // Submit Login via AJAX
    $("#formLogin").submit(function (e) {
        e.preventDefault();
        const email = $("#loginEmail").val().trim();
        const password = $("#loginPassword").val();

        $.ajax({
            url: "api/auth.php",
            type: "POST",
            data: { action: "login", email: email, password: password },
            dataType: "json",
            success: function (res) {
                if (res.ok) {
                    window.location.href = "home.html";
                } else {
                    $("#pesanAuth").show().css({ background: "#fde8e8", color: "#b42318" }).text(res.message);
                }
            },
            error: function (xhr) { const r=xhr.responseJSON; $("#pesanAuth").show().css({background:"#fde8e8",color:"#b42318"}).text(r?.message || "Login gagal. Pastikan XAMPP dan database aktif."); }
        });
    });

    $("#formTambahSupplier").off("submit").on("submit", function(e){ e.preventDefault();
        simpanKeServer({action:"add_supplier",nama_supplier:$("#namaSupplier").val().trim(),kontak:$("#kontakSupplier").val().trim(),alamat:$("#alamatSupplier").val().trim(),catatan:$("#catatanSupplier").val().trim()},function(){ $("#modalSupplier").fadeOut(150); $("#formTambahSupplier")[0].reset(); });
    });

    $("#btnCetakLaporan").click(function () {
        window.print();
    });

    // Muat data hanya pada halaman aplikasi, bukan halaman login.
    if (!halamanLogin) muatDataSistem();
});

function simpanKeServer(payload, done){
    $.ajax({url:"api/stok_api.php",type:"POST",data:payload,dataType:"json"})
      .done(function(res){ if(!res.ok){alert(res.message||"Gagal menyimpan data.");return;} if(done)done(res); muatDataSistem(); })
      .fail(function(xhr){alert(xhr.responseJSON?.message||"Gagal terhubung ke server. Pastikan dijalankan melalui XAMPP.");});
}

let stateData = {
    bahan: [],
    transaksi: [],
    supplier: [],
    menu: []
};

function muatDataSistem() {
    $.ajax({
        url: "api/stok_api.php",
        type: "GET",
        data: { action: "get_all" },
        dataType: "json",
        success: function (res) {
            if (res && res.bahan) {
                stateData = res;
            }
            renderSemua();
        },
        error: function (xhr) {
            renderSemua();
            console.error("Gagal memuat data aplikasi:", xhr.responseText || xhr.statusText);
            if (xhr.status === 401) {
                alert("Sesi login tidak ditemukan. Silakan login kembali.");
                window.location.href = "login.html";
            } else {
                alert("Data gagal dimuat dari server. Periksa koneksi database dan folder project di XAMPP, lalu lihat Console browser (F12) untuk detail.");
            }
        }
    });
}

function renderSemua() {
    renderRingkasan();
    renderBahan();
    renderSelectBahanDanSupplier();
    renderTransaksi("semua");
    renderLaporan("semua");
    renderSupplier();
    renderMenu();
}

function renderRingkasan() {
    const menipis = stateData.bahan.filter(b => Number(b.stok) <= Number(b.minimum));
    const masukHariIni = stateData.transaksi.filter(t => t.jenis === "masuk").reduce((acc, t) => acc + Number(t.jumlah), 0);
    const keluarHariIni = stateData.transaksi.filter(t => t.jenis === "keluar").reduce((acc, t) => acc + Number(t.jumlah), 0);

    $("#statJenis").text(stateData.bahan.length);
    $("#statMasuk").text(masukHariIni);
    $("#statKeluar").text(keluarHariIni);
    $("#statMenipis").text(menipis.length);

    let htmlMenipis = "";
    if (menipis.length === 0) {
        htmlMenipis = "<p style='color:var(--text-muted); font-size:13px;'>Semua stok aman.</p>";
    } else {
        menipis.forEach(item => {
            const pct = Math.min(100, Math.round((Number(item.stok) / Math.max(1, Number(item.minimum))) * 100));
            htmlMenipis += `
                <div style="padding:10px 0; border-bottom:1px solid var(--border-soft);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <div>
                            <strong>${item.nama_bahan}</strong>
                            <span class="badge-menipis" style="margin-left:6px;">MENIPIS</span>
                        </div>
                        <div style="text-align:right;">
                            <strong>${item.stok}</strong> <span style="font-size:12px;">${item.satuan}</span>
                            <div style="font-size:11px; color:var(--text-muted);">min ${item.minimum}</div>
                        </div>
                    </div>
                    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;"></div></div>
                </div>`;
        });
    }
    $("#listMenipis").html(htmlMenipis);

    let htmlAkt = "";
    stateData.transaksi.slice(0, 4).forEach(t => {
        const isMasuk = t.jenis === "masuk";
        htmlAkt += `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border-soft);">
                <div>
                    <div style="font-weight:600;">${t.nama_bahan}</div>
                    <div style="font-size:11px; color:var(--text-muted);">${t.tanggal} · ${t.jam || "21.00"}</div>
                </div>
                <div style="font-weight:700; color:${isMasuk ? "#157347" : "#c0392b"};">
                    ${isMasuk ? "+" : "-"}${t.jumlah}
                </div>
            </div>`;
    });
    $("#listAktivitas").html(htmlAkt);
}

function renderBahan() {
    const keyword = ($("#cariBahan").val() || "").toLowerCase();
    const katAktif = $(".filter-kat.btn-primary").data("kat") || "Semua";

    const filtered = stateData.bahan.filter(b => {
        const cocokNama = b.nama_bahan.toLowerCase().includes(keyword);
        const cocokKat = katAktif === "Semua" || b.kategori === katAktif;
        return cocokNama && cocokKat;
    });

    $("#infoJumlahBahan").text(stateData.bahan.length + " jenis bahan terdaftar di gudang dapur.");

    let rows = "";
    filtered.forEach(b => {
        const isMenipis = Number(b.stok) <= Number(b.minimum);
        const pct = Math.min(100, Math.round((Number(b.stok) / Math.max(1, Number(b.minimum) * 2)) * 100));
        rows += `
            <tr>
                <td><span class="user-avatar" style="margin-right:8px;">${b.kode || b.nama_bahan.slice(0, 2).toUpperCase()}</span><strong>${b.nama_bahan}</strong></td>
                <td>${b.kategori}</td>
                <td style="width:180px;">
                    <strong>${b.stok}</strong> <span style="font-size:12px;">${b.satuan}</span>
                    <div style="font-size:11px; color:var(--text-muted);">min ${b.minimum} ${b.satuan}</div>
                    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%; background:${isMenipis ? "#e09b2d" : "#1f8a5b"};"></div></div>
                </td>
                <td><span class="${isMenipis ? "badge-menipis" : "badge-aman"}">● ${isMenipis ? "Menipis" : "Aman"}</span></td>
                <td>
                    <div class="aksi-wrap">
                        <button type="button" class="btn-aksi-dots" data-id="${b.id}" title="Opsi aksi">...</button>
                        <div class="aksi-menu" id="aksiMenu-${b.id}">
                            <button type="button" class="aksi-item edit-bahan" data-id="${b.id}">Edit</button>
                            <button type="button" class="aksi-item hapus hapus-bahan" data-id="${b.id}">Hapus</button>
                        </div>
                    </div>
                </td>
            </tr>`;
    });
    $("#tabelBahanBody").html(rows);
}

// Buka/tutup menu '...'
$(document).on("click", ".btn-aksi-dots", function (e) {
    e.stopPropagation();
    const id = $(this).data("id");
    $(".aksi-menu").not("#aksiMenu-" + id).removeClass("show");
    $("#aksiMenu-" + id).toggleClass("show");
});

// Tutup menu '...' jika klik di luar
$(document).on("click", function () {
    $(".aksi-menu").removeClass("show");
});

// Klik opsi Edit
$(document).on("click", ".edit-bahan", function (e) {
    e.stopPropagation();
    $(".aksi-menu").removeClass("show");
    const id = Number($(this).data("id"));
    const item = stateData.bahan.find(b => Number(b.id) === id);
    if (!item) return;

    $("#editIdBahan").val(item.id);
    $("#editNamaBahan").val(item.nama_bahan);
    $("#editKategoriBahan").val(item.kategori);
    $("#editSatuanBahan").val(item.satuan);
    $("#editStokBahan").val(item.stok);
    $("#editMinimumBahan").val(item.minimum);
    $("#editHargaBahan").val(item.harga_satuan || 0);
    $("#editCatatanBahan").val(item.catatan || "");

    $("#modalEditBahan").fadeIn(160).css("display", "flex");
});

// Simpan perubahan Edit
$("#formEditBahan").off("submit").on("submit", function(e){ e.preventDefault();
    simpanKeServer({action:"update_bahan",id:$("#editIdBahan").val(),nama_bahan:$("#editNamaBahan").val().trim(),kategori:$("#editKategoriBahan").val(),satuan:$("#editSatuanBahan").val(),stok:$("#editStokBahan").val(),minimum:$("#editMinimumBahan").val(),harga_satuan:$("#editHargaBahan").val(),catatan:$("#editCatatanBahan").val().trim()},function(){ $("#modalEditBahan").fadeOut(150); });
});

$(document).on("click", ".hapus-bahan", function (e) {
    e.stopPropagation();
    $(".aksi-menu").removeClass("show");
    const id = Number($(this).data("id"));
    if (!confirm("Yakin mau menghapus bahan ini?")) return;
    simpanKeServer({action:"delete_bahan",id:id});
});

function renderSelectBahanDanSupplier() {
    let optBahan = "";
    stateData.bahan.forEach(b => {
        optBahan += `<option value="${b.id}" data-stok="${b.stok}" data-satuan="${b.satuan}">${b.nama_bahan} · ${b.stok} ${b.satuan}</option>`;
    });
    $("#pilihBahanTrx, #resepBahanId").html(optBahan);

    let optSup = `<option value="">Tanpa supplier</option>`;
    stateData.supplier.forEach(s => {
        optSup += `<option value="${s.id}">${s.nama_supplier}</option>`;
    });
    $("#supplierBahan, #supplierTrx").html(optSup);
    updatePreviewTransaksi();
}

function updatePreviewTransaksi() {
    const selected = $("#pilihBahanTrx option:selected");
    const stokAwal = parseFloat(selected.data("stok") || 0);
    const satuan = selected.data("satuan") || "unit";
    const jumlah = parseFloat($("#jumlahTrx").val() || 0);
    const totalBelanja = parseFloat($("#totalBelanjaTrx").val() || 0);
    const jenis = $("#jenisTransaksi").val();
    const stokAkhir = hitungStokBaru(stokAwal, jumlah, jenis);
    const hargaPerSatuan = jumlah > 0 ? Math.round(totalBelanja / jumlah) : 0;

    $("#previewStokTrx").text(`Stok sekarang ${stokAwal} ${satuan} → setelah dicatat ${stokAkhir} ${satuan} · ${formatRupiah(hargaPerSatuan)} / ${satuan}`);
}

$("#pilihBahanTrx, #jumlahTrx, #totalBelanjaTrx").on("input change", updatePreviewTransaksi);

$("#tabTrxMasuk").click(function () {
    $("#jenisTransaksi").val("masuk");
    $(this).addClass("btn-primary");
    $("#tabTrxKeluar").removeClass("btn-primary");
    updatePreviewTransaksi();
});

$("#tabTrxKeluar").click(function () {
    $("#jenisTransaksi").val("keluar");
    $(this).addClass("btn-primary");
    $("#tabTrxMasuk").removeClass("btn-primary");
    updatePreviewTransaksi();
});

$("#formTambahBahan").off("submit").on("submit",function(e){e.preventDefault();
    simpanKeServer({action:"add_bahan",nama_bahan:$("#namaBahan").val().trim(),kategori:$("#kategoriBahan").val(),satuan:$("#satuanBahan").val(),stok:$("#stokAwal").val(),minimum:$("#stokMinimum").val(),harga_satuan:$("#hargaSatuan").val(),catatan:$("#catatanBahan").val(),supplier_id:$("#supplierBahan").val()},function(){ $("#modalBahan").fadeOut(150); $("#formTambahBahan")[0].reset(); });
});

$("#formCatatTransaksi").off("submit").on("submit",function(e){e.preventDefault();
    simpanKeServer({action:"add_transaksi",bahan_id:$("#pilihBahanTrx").val(),jenis:$("#jenisTransaksi").val(),jumlah:$("#jumlahTrx").val(),total_belanja:$("#totalBelanjaTrx").val(),tanggal:$("#tanggalTrx").val(),supplier_id:$("#supplierTrx").val(),keterangan:$("#keteranganTrx").val().trim()},function(){ $("#modalTransaksi").fadeOut(150); $("#formCatatTransaksi")[0].reset(); });
});

function renderTransaksi(jenisFilter) {
    const list = stateData.transaksi.filter(t => jenisFilter === "semua" || t.jenis === jenisFilter);
    let html = "";
    list.forEach(t => {
        const isMasuk = t.jenis === "masuk";
        html += `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:12px; border-bottom:1px solid var(--border-soft);">
                <div>
                    <strong>${t.nama_bahan}</strong>
                    <div style="font-size:12px; color:var(--text-muted);">${t.tanggal} · ${t.jam || "21.00"} · ${t.keterangan}</div>
                </div>
                <div style="text-align:right;">
                    <div style="font-weight:700; color:${isMasuk ? "#157347" : "#c0392b"};">${isMasuk ? "+" : "-"}${t.jumlah} <span style="font-weight:400; color:var(--text-muted);">${t.satuan}</span></div>
                    ${isMasuk && Number(t.total_belanja) > 0 ? `<div style="font-size:11px; color:var(--text-muted);">${formatRupiah(t.total_belanja)}</div>` : ""}
                </div>
            </div>`;
    });
    $("#daftarTransaksi").html(html);
}

function renderLaporan(jenisFilter) {
    const list = stateData.transaksi.filter(t => jenisFilter === "semua" || t.jenis === jenisFilter);
    const totalMasuk = list.filter(t => t.jenis === "masuk").reduce((a, b) => a + Number(b.jumlah), 0);
    const totalKeluar = list.filter(t => t.jenis === "keluar").reduce((a, b) => a + Number(b.jumlah), 0);
    const totalBelanja = list.reduce((a, b) => a + Number(b.total_belanja || 0), 0);

    $("#lapJumlahTrx").text(list.length);
    $("#lapTotalMasuk").text(totalMasuk);
    $("#lapTotalKeluar").text(totalKeluar);
    $("#lapTotalBelanja").text(formatRupiah(totalBelanja));

    let rows = "";
    list.forEach(t => {
        const isMasuk = t.jenis === "masuk";
        rows += `
            <tr>
                <td>${t.tanggal} ${t.jam || ""}</td>
                <td><strong>${t.nama_bahan}</strong></td>
                <td><span class="${isMasuk ? "badge-aman" : "badge-menipis"}">${isMasuk ? "MASUK" : "KELUAR"}</span></td>
                <td style="font-weight:700; color:${isMasuk ? "#157347" : "#c0392b"};">${isMasuk ? "+" : "-"}${t.jumlah} <span style="font-weight:400;">${t.satuan}</span></td>
                <td>${t.keterangan}</td>
            </tr>`;
    });
    $("#tabelLaporanBody").html(rows);
}

function renderSupplier() {
    let html = "";
    stateData.supplier.forEach(s => {
        html += `
            <div class="card">
                <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                    <span class="user-avatar">${s.nama_supplier.slice(0,2).toUpperCase()}</span>
                    <div>
                        <strong>${s.nama_supplier}</strong>
                        <div style="font-size:11px; color:var(--text-muted);">${s.tanggal_label || ""}</div>
                    </div>
                </div>
                <div style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">📞 ${s.kontak || "-"}</div>
                <div style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">📍 ${s.alamat || "Belum ada alamat"}</div>
                ${s.catatan ? `<div style="font-size:12px; color:var(--text-muted); margin-bottom:12px;">📝 ${s.catatan}</div>` : `<div style="margin-bottom:12px;"></div>`}
                <button type="button" class="btn" style="width:100%;">Ubah data</button>
            </div>`;
    });
    $("#daftarSupplier").html(html);
}


$("#formTambahMenu").off("submit").on("submit",function(e){e.preventDefault();
    simpanKeServer({action:"add_menu",nama_menu:$("#namaMenu").val().trim(),harga_jual:$("#hargaJualMenu").val(),deskripsi:$("#deskripsiMenu").val()},function(){ $("#modalMenu").fadeOut(150); $("#formTambahMenu")[0].reset(); });
});

function renderMenu() {
    if (stateData.menu.length === 0) return;
    let html = "<div style='text-align:left;'>";
    stateData.menu.forEach(m => {
        html += `<div style="padding:10px 0; border-bottom:1px solid var(--border-soft);"><strong>${m.nama_menu}</strong> · ${formatRupiah(m.harga_jual)} <div style="font-size:12px; color:var(--text-muted);">${m.deskripsi}</div></div>`;
    });
    html += "</div>";
    $("#daftarMenuBox").css("text-align", "left").html(html);
}

$(document).on("click", ".filter-kat", function () {
    $(".filter-kat").removeClass("btn-primary");
    $(this).addClass("btn-primary");
    renderBahan();
});

$("#cariBahan").on("keyup", renderBahan);

$(document).on("click", ".filter-trx", function () {
    $(".filter-trx").removeClass("btn-primary");
    $(this).addClass("btn-primary");
    renderTransaksi($(this).data("jenis"));
});

$(document).on("click", ".filter-lap", function () {
    $(".filter-lap").removeClass("btn-primary");
    $(this).addClass("btn-primary");
    renderLaporan($(this).data("jenis"));
});

/* ==========================================
   ANIMASI API & CABAI SAAT KLIK
========================================== */

$(document).on("click", function (event) {

    // Efek hanya muncul pada halaman aplikasi
    if ($("#formLogin").length) return;

    const efek = ["🔥", "🌶️", "🌶️", "✨", "🔥"];

    const gambar = efek[
        Math.floor(Math.random() * efek.length)
    ];

    const element = $("<span></span>")
        .addClass("click-effect")
        .text(gambar);

    element.css({
        left: event.clientX + "px",
        top: event.clientY + "px"
    });

    $("body").append(element);

    // Hapus elemen setelah animasi selesai
    setTimeout(function () {
        element.remove();
    }, 900);
});


/* ==========================================
   TANGGAL DAN JAM REALTIME
========================================== */

function updateTanggalJam() {

    const sekarang = new Date();

    const tanggal = sekarang.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const jam = sekarang.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
    });

    $("#tanggalRealtime").text(tanggal);
    $("#jamRealtime").text(jam);
}

// Jalankan langsung
updateTanggalJam();

// Perbarui setiap satu detik
setInterval(updateTanggalJam, 1000);
