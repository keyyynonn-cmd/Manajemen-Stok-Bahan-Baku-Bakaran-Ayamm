// js/app.js - Modul 4 & Modul 6 (JavaScript & XMLHttpRequest / Helper)
function formatRupiah(angka) {
    const num = Number(angka || 0);
    return "Rp " + num.toLocaleString("id-ID");
}

function hitungStokBaru(stokSaatIni, jumlah, jenis) {
    const s = parseFloat(stokSaatIni || 0);
    const j = parseFloat(jumlah || 0);
    return jenis === "masuk" ? s + j : Math.max(0, s - j);
}

// Contoh pembuatan objek XMLHttpRequest (Modul 6)
function buatXHR() {
    if (typeof XMLHttpRequest !== "undefined") {
        return new XMLHttpRequest();
    }
    return null;
}

/* =========================================
   LOGIN & REGISTER - BAKARAN AYAM PEDAS
   Koneksi PHP MySQL melalui api/auth.php
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const formLogin = document.getElementById("formLogin");
    const formRegister = document.getElementById("formRegister");
    const pesanAuth = document.getElementById("pesanAuth");

    const API_AUTH = "api/auth.php";

    // Menampilkan pesan
    function tampilkanPesan(pesan, berhasil = false) {
        if (!pesanAuth) return;

        pesanAuth.style.display = "block";
        pesanAuth.textContent = pesan;

        pesanAuth.style.background = berhasil ? "#e0f4e5" : "#fbe1e1";
        pesanAuth.style.color = berhasil ? "#216638" : "#9b2020";
    }

    // Mengirim data ke PHP
    async function kirimAuth(data) {
        const response = await fetch(API_AUTH, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify(data)
        });

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.message || "Terjadi kesalahan server.");
        }

        return hasil;
    }

    // Memeriksa hasil dari PHP
    function statusBerhasil(hasil) {
        return hasil.success === true ||
               hasil.ok === true ||
               hasil.status === true ||
               hasil.success === 1;
    }

    // PROSES LOGIN
    if (formLogin) {
        formLogin.addEventListener("submit", async function (e) {
            e.preventDefault();

            const tombol = formLogin.querySelector('[type="submit"]');
            tombol.disabled = true;
            tombol.textContent = "Memproses...";

            try {
                const hasil = await kirimAuth({
                    action: "login",
                    email: document.getElementById("loginEmail").value.trim(),
                    password: document.getElementById("loginPassword").value
                });

                if (statusBerhasil(hasil)) {
                    tampilkanPesan("Login berhasil! Mengalihkan...", true);

                    setTimeout(function () {
                        window.location.href = "home.html";
                    }, 800);

                } else {
                    tampilkanPesan(hasil.message || "Login gagal. Periksa akun kamu.");
                }

            } catch (error) {
                tampilkanPesan(error.message || "Tidak dapat terhubung ke server.");
            } finally {
                tombol.disabled = false;
                tombol.textContent = "Login";
            }
        });
    }

    // PROSES PENDAFTARAN
    if (formRegister) {
        formRegister.addEventListener("submit", async function (e) {
            e.preventDefault();

            const tombol = formRegister.querySelector('[type="submit"]');
            tombol.disabled = true;
            tombol.textContent = "Mendaftarkan...";

            try {
                const hasil = await kirimAuth({
                    action: "register",
                    nama: document.getElementById("regNama").value.trim(),
                    email: document.getElementById("regEmail").value.trim(),
                    password: document.getElementById("regPassword").value
                });

                if (statusBerhasil(hasil)) {
                    tampilkanPesan(
                        hasil.message || "Pendaftaran berhasil. Tunggu admin mengaktifkan akun.",
                        true
                    );

                    formRegister.reset();

                    setTimeout(function () {
                        window.location.href = "login.html";
                    }, 2500);

                } else {
                    tampilkanPesan(hasil.message || "Pendaftaran gagal.");
                }

            } catch (error) {
                tampilkanPesan(error.message || "Tidak dapat terhubung ke server.");
            } finally {
                tombol.disabled = false;
                tombol.textContent = "Buat Akun";
            }
        });
    }

});
