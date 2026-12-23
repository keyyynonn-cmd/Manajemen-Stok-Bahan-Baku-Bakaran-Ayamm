$(function () {
    let dataProfil = {};
    const modal = $('#modalEditProfil');

    function tampilkanProfil(u) {
        dataProfil = u || {};
        const nama = dataProfil.nama || 'Pengguna';
        $('#namaPreview').text(nama);
        $('#jabatanPreview').text(dataProfil.jabatan || 'Karyawan');
        $('#emailPreview,#infoEmail').text(dataProfil.email || '-');
        $('#infoRole').text(dataProfil.role || '-');
        $('#infoLokasi').text(dataProfil.lokasi || 'Belum diisi');
        const d = dataProfil.created_at ? new Date(String(dataProfil.created_at).replace(' ', 'T')) : null;
        $('#infoTanggal').text(d && !isNaN(d) ? d.toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'}) : '-');
        const huruf = nama.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase() || 'AK';
        $('#profilInitial').text(huruf).toggle(!dataProfil.foto_profil);
        if (dataProfil.foto_profil) {
            $('#fotoPreview').attr('src', dataProfil.foto_profil + '?v=' + Date.now()).show()
                .off('error').on('error', function(){ $(this).hide(); $('#profilInitial').show().text(huruf); });
        } else {
            $('#fotoPreview').hide().removeAttr('src');
        }
        $('#coverPreview').css('background-image', dataProfil.foto_cover ? 'url("' + dataProfil.foto_cover.replace(/"/g, '') + '")' : '');
        const skills = (dataProfil.keahlian || '').split(',').map(s=>s.trim()).filter(Boolean);
        $('#skillsPreview').empty();
        if (!skills.length) $('#skillsPreview').text('Belum ada keahlian.');
        else skills.forEach(s=>$('<span>').addClass('skill-tag').text(s).appendTo('#skillsPreview'));
        $('#userName').text(nama); $('#userEmail').text(dataProfil.email || '-');
        $('#userInitial').text(huruf);
        if ($('#userPhoto').length) {
            if (dataProfil.foto_profil) {
                $('#userPhoto').attr('src', dataProfil.foto_profil + '?v=' + Date.now()).show()
                    .closest('.user-avatar').addClass('has-photo');
            } else {
                $('#userPhoto').hide().removeAttr('src').closest('.user-avatar').removeClass('has-photo');
            }
        }
    }

    function muatProfil() {
        $.getJSON('api/profile.php').done(function(res){
            if (!res.ok) { $('#pesanProfil').text(res.message || 'Gagal memuat profil.'); return; }
            tampilkanProfil(res.user);
        }).fail(function(xhr){
            if (xhr.status === 401) { window.location.href = 'login.html'; return; }
            $('#pesanProfil').text(xhr.responseJSON?.message || 'Profil gagal dimuat. Pastikan Apache, MySQL, dan database aktif serta kolom profil sudah ditambahkan.');
        });
    }

    function isiForm(){
        $('#editNama').val(dataProfil.nama || ''); $('#editJabatan').val(dataProfil.jabatan || '');
        $('#editLokasi').val(dataProfil.lokasi || ''); $('#editKeahlian').val(dataProfil.keahlian || '');
        $('#editFoto,#editCover').val(''); $('#pesanProfil').text('');
    }
    $('#btnEdit,#btnFoto,#btnCover').on('click',function(){isiForm();modal.css('display','flex');});
    $('#btnTutupModal,#btnBatal').on('click',function(){modal.fadeOut(150);});
    modal.on('click',function(e){if(e.target===this)modal.fadeOut(150);});
    $('#formProfil').on('submit',function(e){
        e.preventDefault(); const tombol=$(this).find('[type="submit"]');
        tombol.prop('disabled',true).text('Menyimpan...'); $('#pesanProfil').text('');
        $.ajax({url:'api/profile.php',type:'POST',data:new FormData(this),processData:false,contentType:false,dataType:'json'})
        .done(function(res){if(!res.ok){$('#pesanProfil').text(res.message || 'Gagal menyimpan profil.');return;} tampilkanProfil(res.user);modal.fadeOut(180);alert('Profil berhasil diperbarui.');})
        .fail(function(xhr){$('#pesanProfil').text(xhr.responseJSON?.message || 'Gagal menyimpan. Periksa koneksi database dan kolom profil.');})
        .always(function(){tombol.prop('disabled',false).text('Simpan Perubahan');});
    });
    $('#btnLogout').on('click',function(){if(!confirm('Yakin ingin keluar dari akun?'))return;$.post('api/auth.php',{action:'logout'}).always(function(){window.location.href='login.html';});});
    muatProfil();
});
