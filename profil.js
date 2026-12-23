
$(document).ready(function () {

    const modal = $("#modalEditProfil");
    let dataProfil = {};

    // Ambil data profil
    function muatProfil() {
        $.ajax({
            url: "api/profile.php",
            type: "GET",
            dataType: "json",
            cache: false,

            success: function (res) {
                if (!res.ok) {
                    $("#pesanProfil").text(res.message);
                    return;
                }

                dataProfil = res.user;
                tampilkanProfil(dataProfil);
            },

            error: function (xhr) {
                console.error("Error profil:", xhr.responseText);

                $("#pesanProfil").text(
                    xhr.responseJSON?.message ||
                    "Gagal mengambil data profil. Periksa database dan API."
                );

                // Jangan otomatis redirect ke login saat error server.
                if (xhr.status === 401) {
                    alert("Sesi login sudah berakhir. Silakan login kembali.");
                    window.location.href = "login.html";
                }
            }
        });
    }

    function inisial(nama) {
        return (nama || "AK")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(x => x.charAt(0))
            .join("")
            .toUpperCase();
    }

    function tampilkanProfil(u) {

        const nama = u.nama || "Pengguna";

        $("#namaPreview").text(nama);
        $("#jabatanPreview").text(u.jabatan || "Karyawan");
        $("#emailPreview").text(u.email || "-");

        $("#infoEmail").text(u.email || "-");
        $("#infoRole").text(u.role || "Karyawan");
        $("#infoLokasi").text(u.lokasi || "Belum diisi");

        $("#infoTanggal").text(
            u.created_at
                ? new Date(u.created_at.replace(" ", "T"))
                    .toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    })
                : "-"
        );

        $("#userName").text(nama);
        $("#userEmail").text(u.email || "-");
        $("#userInitial").text(inisial(nama));

        $("#fotoPreview").attr(
            "src",
            u.foto_profil
                ? u.foto_profil + "?v=" + Date.now()
                : "https://placehold.co/240x240/F1DED5/8A2631?text=" +
                  encodeURIComponent(inisial(nama))
        );

        $("#coverPreview").css(
            "background-image",
            u.foto_cover
                ? "url('" + u.foto_cover + "?v=" + Date.now() + "')"
                : ""
        );

        const skills = (u.keahlian || "")
            .split(",")
            .map(s => s.trim())
            .filter(Boolean);

        $("#skillsPreview").empty();

        if (!skills.length) {
            $("#skillsPreview").text("Belum ada keahlian.");
        } else {
            skills.forEach(function (skill) {
                $("<span>")
                    .addClass("skill-tag")
                    .text(skill)
                    .appendTo("#skillsPreview");
            });
        }
    }

    function isiForm() {
        $("#editNama").val(dataProfil.nama || "");
        $("#editJabatan").val(dataProfil.jabatan || "");
        $("#editLokasi").val(dataProfil.lokasi || "");
        $("#editKeahlian").val(dataProfil.keahlian || "");

        $("#editFoto").val("");
        $("#editCover").val("");
        $("#pesanProfil").text("");
    }

    $("#btnEdit, #btnFoto, #btnCover").on("click", function () {
        isiForm();
        modal.css("display", "flex");
    });

    $("#btnTutupModal, #btnBatal").on("click", function () {
        modal.fadeOut(150);
    });

    $("#formProfil").on("submit", function (e) {
        e.preventDefault();

        const tombol = $("#btnSimpanProfil");
        const formData = new FormData(this);

        tombol.prop("disabled", true).text("Menyimpan...");

        $.ajax({
            url: "api/profile.php",
            type: "POST",
            data: formData,
            processData: false,
            contentType: false,
            dataType: "json",

            success: function (res) {
                if (!res.ok) {
                    $("#pesanProfil").text(res.message);
                    return;
                }

                dataProfil = res.user;
                tampilkanProfil(dataProfil);

                modal.fadeOut(200);
                alert("Profil berhasil diperbarui.");
            },

            error: function (xhr) {
                console.error(xhr.responseText);

                $("#pesanProfil").text(
                    xhr.responseJSON?.message ||
                    "Gagal menyimpan profil. Periksa koneksi database."
                );
            },

            complete: function () {
                tombol.prop("disabled", false)
                    .text("Simpan Perubahan");
            }
        });
    });

    // Logout hanya melalui tombol logout yang benar.
    $("#btnLogout").off("click").on("click", function () {
        if (!confirm("Yakin ingin keluar dari akun?")) return;

        $.post("api/auth.php", {
            action: "logout"
        }, function () {
            window.location.href = "login.html";
        }, "json").fail(function () {
            alert("Logout gagal. Silakan coba lagi.");
        });
    });

    muatProfil();

});
