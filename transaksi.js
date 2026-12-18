
// ======================================
// DATA PRODUK DAN STOK AWAL
// ======================================

const daftarProduk = [
    {
        id: 1,
        nama: "Kerupuk Ikan",
        harga: 15000,
        stokAwal: 20,
        gambar: "assets/kerupuk-ikan.jpg"
    },
    {
        id: 2,
        nama: "Kerupuk Ikan Pipih",
        harga: 49000,
        stokAwal: 15,
        gambar: "assets/ikan-pipih.jpg"
    },
    {
        id: 3,
        nama: "Abon Ikan Haruan",
        harga: 75000,
        stokAwal: 10,
        gambar: "assets/abon-ikan.jpg"
    },
    {
        id: 4,
        nama: "Kerupuk Udang",
        harga: 20000,
        stokAwal: 20,
        gambar: "assets/kerupuk-udang.jpg"
    },
    {
        id: 5,
        nama: "Amplang",
        harga: 25000,
        stokAwal: 25,
        gambar: "assets/amplang.jpg"
    },
    {
        id: 6,
        nama: "Kerupuk Goreng",
        harga: 38000,
        stokAwal: 15,
        gambar: "assets/kerupuk-goreng.jpg"
    },
    {
        id: 7,
        nama: "Stick Ikan",
        harga: 28000,
        stokAwal: 18,
        gambar: "assets/stik-ikan.jpg"
    },
    {
        id: 8,
        nama: "Kerupuk Bawang",
        harga: 10000,
        stokAwal: 30,
        gambar: "assets/kerupuk-bawang.jpg"
    }
];


// ======================================
// PENYIMPANAN DATA
// ======================================

function ambilData(key, nilaiAwal) {
    const data = localStorage.getItem(key);

    if (data === null) {
        return nilaiAwal;
    }

    try {
        return JSON.parse(data);
    } catch (error) {
        return nilaiAwal;
    }
}

function simpanData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function inisialisasiStok() {
    if (localStorage.getItem("stokProduk") === null) {
        const stok = {};

        daftarProduk.forEach(produk => {
            stok[produk.id] = produk.stokAwal;
        });

        simpanData("stokProduk", stok);
    }
}

function ambilStok() {
    return ambilData("stokProduk", {});
}

function ambilKeranjang() {
    return ambilData("keranjang", []);
}

function rupiah(angka) {
    return "Rp" + angka.toLocaleString("id-ID");
}


// ======================================
// JUMLAH KERANJANG PADA HEADER
// ======================================

function updateCartCount() {
    const keranjang = ambilKeranjang();

    const jumlah = keranjang.reduce(
        (total, item) => total + item.jumlah, 0
    );

    document.querySelectorAll("#cart-count").forEach(element => {
        element.textContent = jumlah;
    });
}


// ======================================
// MENAMPILKAN PRODUK
// ======================================

function tampilkanProduk() {
    const container = document.getElementById("product-list");

    if (!container) return;

    const stok = ambilStok();

    container.innerHTML = "";

    daftarProduk.forEach(produk => {
        const jumlahStok = Number(stok[produk.id] ?? 0);
        const habis = jumlahStok <= 0;

        container.innerHTML += `
            <div class="product-card">

                <img src="${produk.gambar}"
                     alt="${produk.nama}">

                <div class="product-content">

                    <h3>${produk.nama}</h3>

                    <p>
                        Produk pilihan dengan rasa gurih
                        dan tekstur yang renyah.
                    </p>

                    <span class="price">
                        ${rupiah(produk.harga)}
                    </span>

                    <p class="stock ${habis ? "stock-empty" : ""}">
                        ${habis
                            ? "Stok Habis"
                            : "Stok Tersedia: " + jumlahStok + " pcs"}
                    </p>

                    <button
                        class="product-button"
                        onclick="tambahKeranjang(${produk.id})"
                        ${habis ? "disabled" : ""}>
                        ${habis ? "Stok Habis" : "Tambah ke Keranjang 🛒"}
                    </button>

                </div>
            </div>
        `;
    });
}


// ======================================
// TAMBAH PRODUK KE KERANJANG
// ======================================

function tambahKeranjang(id) {
    const produk = daftarProduk.find(item => item.id === id);

    if (!produk) return;

    const keranjang = ambilKeranjang();
    const stok = ambilStok();

    const jumlahStok = Number(stok[id] ?? 0);

    const item = keranjang.find(
        barang => barang.id === id
    );

    const jumlahDalamKeranjang = item ? item.jumlah : 0;

    if (jumlahDalamKeranjang >= jumlahStok) {
        alert("Jumlah pembelian melebihi stok tersedia!");
        return;
    }

    if (item) {
        item.jumlah += 1;
    } else {
        keranjang.push({
            id: produk.id,
            nama: produk.nama,
            harga: produk.harga,
            jumlah: 1
        });
    }

    simpanData("keranjang", keranjang);

    updateCartCount();

    alert(produk.nama + " berhasil ditambahkan ke keranjang!");

    tampilkanProduk();
}


// ======================================
// MENAMPILKAN KERANJANG
// ======================================

function tampilkanKeranjang() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    const keranjang = ambilKeranjang();

    container.innerHTML = "";

    let total = 0;
    let jumlahBarang = 0;

    if (keranjang.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <h3>🛒 Keranjang Masih Kosong</h3>
                <p>Silakan pilih produk terlebih dahulu.</p>
                <a href="produk.html" class="button">
                    Lihat Produk
                </a>
            </div>
        `;

        document.getElementById("cart-total").textContent = rupiah(0);
        document.getElementById("total-items").textContent = 0;

        document.getElementById("checkout-section").style.display = "none";

        return;
    }

    document.getElementById("checkout-section").style.display = "block";

    const stok = ambilStok();

    keranjang.forEach(item => {
        const subtotal = item.harga * item.jumlah;

        total += subtotal;
        jumlahBarang += item.jumlah;

        const jumlahStok = Number(stok[item.id] ?? 0);

        container.innerHTML += `
            <div class="cart-item">

                <div class="cart-item-info">
                    <h3>${item.nama}</h3>

                    <p>Harga: ${rupiah(item.harga)}</p>

                    <p>Subtotal: <strong>${rupiah(subtotal)}</strong></p>

                    <small>Stok tersedia: ${jumlahStok} pcs</small>
                </div>

                <div class="quantity-control">

                    <button onclick="ubahJumlah(${item.id}, -1)">
                        -
                    </button>

                    <span>${item.jumlah}</span>

                    <button onclick="ubahJumlah(${item.id}, 1)">
                        +
                    </button>

                </div>

                <button
                    class="delete-button"
                    onclick="hapusKeranjang(${item.id})">
                    Hapus
                </button>

            </div>
        `;
    });

    document.getElementById("cart-total").textContent =
        rupiah(total);

    document.getElementById("total-items").textContent =
        jumlahBarang;
}


// ======================================
// UBAH JUMLAH PRODUK
// ======================================

function ubahJumlah(id, perubahan) {
    const keranjang = ambilKeranjang();

    const item = keranjang.find(
        barang => barang.id === id
    );

    if (!item) return;

    const stok = ambilStok();
    const jumlahStok = Number(stok[id] ?? 0);

    const jumlahBaru = item.jumlah + perubahan;

    if (jumlahBaru <= 0) {
        hapusKeranjang(id);
        return;
    }

    if (jumlahBaru > jumlahStok) {
        alert("Maaf, jumlah melebihi stok yang tersedia!");
        return;
    }

    item.jumlah = jumlahBaru;

    simpanData("keranjang", keranjang);

    tampilkanKeranjang();
    updateCartCount();
}


// ======================================
// HAPUS PRODUK
// ======================================

function hapusKeranjang(id) {
    const keranjang = ambilKeranjang().filter(
        item => item.id !== id
    );

    simpanData("keranjang", keranjang);

    tampilkanKeranjang();
    updateCartCount();
}


// ======================================
// PROSES CHECKOUT
// ======================================

function prosesCheckout(event) {
    event.preventDefault();

    const keranjang = ambilKeranjang();

    if (keranjang.length === 0) {
        alert("Keranjang masih kosong!");
        return;
    }

    const nama = document.getElementById("nama").value.trim();
    const hp = document.getElementById("hp").value.trim();
    const tanggal = document.getElementById("tanggal").value;

    const metodeInput = document.querySelector(
        'input[name="metode"]:checked'
    );

    if (!nama || !hp || !tanggal || !metodeInput) {
        alert("Mohon lengkapi semua data pemesanan!");
        return;
    }

    if (!/^[0-9+\-\s]{8,16}$/.test(hp)) {
        alert("Nomor HP tidak valid!");
        return;
    }

    const stok = ambilStok();

    // Periksa stok sekali lagi sebelum transaksi.
    for (const item of keranjang) {
        const tersedia = Number(stok[item.id] ?? 0);

        if (item.jumlah > tersedia) {
            alert(
                "Stok " + item.nama +
                " tidak mencukupi. Silakan periksa keranjang."
            );
            tampilkanKeranjang();
            return;
        }
    }

    // Hitung total pembelian.
    let total = 0;

    const detailProduk = keranjang.map(item => {
        const subtotal = item.harga * item.jumlah;
        total += subtotal;

        return {
            id: item.id,
            nama: item.nama,
            harga: item.harga,
            jumlah: item.jumlah,
            subtotal: subtotal
        };
    });

    // Kurangi stok setelah semua pemeriksaan berhasil.
    detailProduk.forEach(item => {
        stok[item.id] -= item.jumlah;
    });

    simpanData("stokProduk", stok);

    const transaksi = {
        nomor: "ME-" + Date.now(),
        nama: nama,
        hp: hp,
        tanggal: tanggal,
        metode: metodeInput.value,
        produk: detailProduk,
        total: total,
        waktu: new Date().toLocaleString("id-ID")
    };

    // Simpan struk transaksi.
    simpanData("transaksiTerakhir", transaksi);

    // Kosongkan keranjang setelah transaksi selesai.
    simpanData("keranjang", []);

    alert("Pesanan berhasil dibuat! Struk pembelian akan ditampilkan.");

    window.location.href = "struk.html";
}


// ======================================
// MENAMPILKAN STRUK
// ======================================

function tampilkanStruk() {
    const container = document.getElementById("receipt-content");

    if (!container) return;

    const transaksi = ambilData("transaksiTerakhir", null);

    if (!transaksi) {
        container.innerHTML = `
            <div class="empty-cart">
                <h2>Belum Ada Transaksi</h2>
                <p>Silakan lakukan pembelian terlebih dahulu.</p>
                <a href="produk.html" class="button">
                    Belanja Sekarang
                </a>
            </div>
        `;
        return;
    }

    let daftarItem = "";

    transaksi.produk.forEach(item => {
        daftarItem += `
            <tr>
                <td>${item.nama}</td>
                <td>${item.jumlah}</td>
                <td>${rupiah(item.harga)}</td>
                <td>${rupiah(item.subtotal)}</td>
            </tr>
        `;
    });

    container.innerHTML = `
        <div class="receipt">

            <div class="receipt-header">
                <h2>KERUPUK MAMA ELSA</h2>
                <p>Struk Pembelian</p>
                <p>Terima kasih telah berbelanja!</p>
            </div>

            <hr>

            <div class="receipt-info">
                <p><strong>No. Transaksi:</strong> ${transaksi.nomor}</p>
                <p><strong>Tanggal:</strong> ${transaksi.tanggal}</p>
                <p><strong>Waktu:</strong> ${transaksi.waktu}</p>
                <p><strong>Nama:</strong> ${transaksi.nama}</p>
                <p><strong>No. HP:</strong> ${transaksi.hp}</p>
                <p><strong>Pengambilan:</strong> ${transaksi.metode}</p>
            </div>

            <hr>

            <h3>Detail Pembelian</h3>

            <div class="table-wrapper">
                <table class="receipt-table">
                    <thead>
                        <tr>
                            <th>Produk</th>
                            <th>Jumlah</th>
                            <th>Harga</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${daftarItem}
                    </tbody>
                </table>
            </div>

            <hr>

            <div class="receipt-total">
                <h3>
                    TOTAL PEMBAYARAN:
                    ${rupiah(transaksi.total)}
                </h3>
            </div>

            <div class="receipt-footer">
                <p>Pesanan berhasil dicatat.</p>
                <p>Terima kasih telah berbelanja di Mama Elsa ❤️</p>
            </div>

        </div>
    `;
}


// ======================================
// JALANKAN FUNGSI SESUAI HALAMAN
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    inisialisasiStok();

    updateCartCount();

    tampilkanProduk();

    tampilkanKeranjang();

    tampilkanStruk();

    const form = document.getElementById("checkout-form");

    if (form) {
        form.addEventListener("submit", prosesCheckout);
    }

    const tanggalInput = document.getElementById("tanggal");

    if (tanggalInput) {
        const hariIni = new Date();
        const tahun = hariIni.getFullYear();
        const bulan = String(hariIni.getMonth() + 1).padStart(2, "0");
        const hari = String(hariIni.getDate()).padStart(2, "0");

        const tanggalLokal = `${tahun}-${bulan}-${hari}`;

        tanggalInput.min = tanggalLokal;
        tanggalInput.value = tanggalLokal;
    }

});
