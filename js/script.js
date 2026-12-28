
const formatButtons = document.querySelectorAll(".format");

const fileInput = document.getElementById("fileInput");
const uploadButton = document.getElementById("uploadButton");
const convertButton = document.getElementById("convertButton");

const fileInfo = document.getElementById("fileInfo");
const statusMessage = document.getElementById("statusMessage");

const uploadIcon = document.getElementById("uploadIcon");
const uploadTitle = document.getElementById("uploadTitle");
const uploadDescription = document.getElementById("uploadDescription");

// Elemen popup hadiah
const giftPopup = document.getElementById("giftPopup");
const closeGift = document.getElementById("closeGift");
const closeGiftButton = document.getElementById("closeGiftButton");

const giftVideo = document.getElementById("giftVideo");
const giftTitle = document.getElementById("giftTitle");
const giftDescription = document.getElementById("giftDescription");
const downloadGift = document.getElementById("downloadGift");

let selectedFormat = "image-pdf";
let selectedFile = null;

// Daftar hadiah stiker
const giftStickers = [
    {
        file: "assets/1.mp4",
        title: "Stiker Pasangan 💗",
        description: "Katanya kangen, kok balesnya nunggu lebaran?"
    },
    {
        file: "assets/stiker2_sahabat.mp4",
        title: "Stiker Sahabat 🧋",
        description: "Diajak nongkrong gas, giliran patungan mendadak nyerupuut doang."
    },
    {
        file: "assets/stiker3_deadlline.mp4",
        title: "Stiker Semangat 🔥",
        description: "Jangan menyerah, kamu lebih hebat dari yang kamu kira!"
    },
    {
        file: "assets/stiker4_slowres.mp4",
        title: "Stiker Bestie 🐻",
        description: "Teman boleh banyak, yang traktir tetap harus satu!"
    },
    {
        file: "assets/stiker5_sombong.mp4",
        title: "Stiker Healing 🌈",
        description: "Tugas boleh numpuk, bahagia jangan ikut tertunda!"
    }
];

// Menyimpan stiker yang terakhir muncul
let lastGiftIndex = -1;

// Pengaturan setiap jenis konversi
const formats = {
    "image-pdf": {
        icon: "🖼️",
        title: "Masukkan gambar kamu",
        description: "Ubah gambar JPG atau PNG menjadi satu file PDF.",
        accept: ".jpg,.jpeg,.png",
        info: "Format JPG atau PNG",
        button: "Jadikan PDF"
    },

    "word-pdf": {
        icon: "📝",
        title: "Masukkan dokumen Word",
        description: "Pilih dokumen Word yang ingin diubah menjadi PDF.",
        accept: ".doc,.docx",
        info: "Format DOC atau DOCX",
        button: "Ubah ke PDF"
    },

    "pdf-word": {
        icon: "📄",
        title: "Masukkan file PDF",
        description: "Pilih file PDF yang ingin diubah menjadi Word.",
        accept: ".pdf",
        info: "Format PDF",
        button: "Ubah ke Word"
    },

    "pdf-jpg": {
        icon: "🌄",
        title: "Masukkan file PDF",
        description: "Ubah halaman PDF menjadi gambar JPG.",
        accept: ".pdf",
        info: "Format PDF",
        button: "Ubah ke JPG"
    }
};

// Tipe file yang diperbolehkan
const allowedExtensions = {
    "image-pdf": ["jpg", "jpeg", "png"],
    "word-pdf": ["doc", "docx"],
    "pdf-word": ["pdf"],
    "pdf-jpg": ["pdf"]
};

// MIME type yang diperbolehkan
const allowedTypes = {
    "image-pdf": ["image/jpeg", "image/png"],

    "word-pdf": [
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ],

    "pdf-word": ["application/pdf"],
    "pdf-jpg": ["application/pdf"]
};

// Menampilkan hadiah stiker secara acak
function showGiftPopup() {
    if (
        !giftPopup ||
        !giftVideo ||
        !giftTitle ||
        !giftDescription ||
        !downloadGift
    ) {
        console.error("Elemen popup hadiah belum lengkap.");
        return;
    }

    if (giftStickers.length === 0) return;

    let randomIndex;

    // Memilih stiker yang berbeda dari sebelumnya
    do {
        randomIndex = Math.floor(
            Math.random() * giftStickers.length
        );
    } while (
        giftStickers.length > 1 &&
        randomIndex === lastGiftIndex
    );

    lastGiftIndex = randomIndex;

    const sticker = giftStickers[randomIndex];

    // Mengatur video dan informasi stiker
    giftVideo.src = sticker.file;
    giftTitle.textContent = sticker.title;
    giftDescription.textContent = sticker.description;

    // Mengatur tombol download
    downloadGift.href = sticker.file;
    downloadGift.download = sticker.file.split("/").pop();

    // Menampilkan popup
    giftPopup.style.display = "flex";

    // Memutar video
    giftVideo.load();

    giftVideo.play().catch((error) => {
        console.log("Video belum bisa diputar otomatis:", error);
    });
}

// Menutup popup hadiah
function hideGiftPopup() {
    if (giftPopup) {
        giftPopup.style.display = "none";
    }

    if (giftVideo) {
        giftVideo.pause();
    }
}

// Tombol X
if (closeGift) {
    closeGift.addEventListener("click", hideGiftPopup);
}

// Tombol terima kasih
if (closeGiftButton) {
    closeGiftButton.addEventListener("click", hideGiftPopup);
}

// Klik area luar popup
if (giftPopup) {
    giftPopup.addEventListener("click", (event) => {
        if (event.target === giftPopup) {
            hideGiftPopup();
        }
    });
}

// Mengubah tampilan berdasarkan pilihan
function updateFormat(format) {
    const setting = formats[format];

    selectedFormat = format;
    selectedFile = null;

    uploadIcon.textContent = setting.icon;
    uploadTitle.textContent = setting.title;
    uploadDescription.textContent = setting.description;

    fileInfo.textContent = setting.info;
    fileInput.accept = setting.accept;

    convertButton.textContent = setting.button;
    convertButton.disabled = true;

    fileInput.value = "";
    statusMessage.textContent = "";
}

// Klik pilihan format
formatButtons.forEach((button) => {
    button.addEventListener("click", () => {
        formatButtons.forEach((item) => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        updateFormat(button.dataset.format);
    });
});

// Membuka file explorer
uploadButton.addEventListener("click", () => {
    fileInput.click();
});

// Memilih dan memvalidasi file
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];

    if (!file) return;

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    const validExtension =
        allowedExtensions[selectedFormat].includes(extension);

    const validType =
        allowedTypes[selectedFormat].includes(file.type);

    // Jika file tidak sesuai
    if (!validExtension || !validType) {
        selectedFile = null;
        fileInput.value = "";

        fileInfo.textContent = formats[selectedFormat].info;
        convertButton.disabled = true;

        statusMessage.textContent =
            "File tidak sesuai! Silakan pilih " +
            formats[selectedFormat].info + ".";

        return;
    }

    // Jika file sesuai
    selectedFile = file;

    fileInfo.textContent = file.name;
    convertButton.disabled = false;

    statusMessage.textContent = "File berhasil dipilih.";
});

// Proses konversi
convertButton.addEventListener("click", async () => {
    if (!selectedFile) return;

    // Fitur yang belum tersedia
    if (selectedFormat !== "image-pdf") {
        statusMessage.textContent =
            "Fitur konversi ini belum tersedia. Kita kerjakan berikutnya.";

        return;
    }

    try {
        convertButton.disabled = true;

        statusMessage.textContent = "Sedang membuat PDF...";

        // Membuat dokumen PDF
        const pdfDoc = await PDFLib.PDFDocument.create();

        // Membaca gambar
        const imageBytes = await selectedFile.arrayBuffer();

        let image;

        if (selectedFile.type === "image/jpeg") {
            image = await pdfDoc.embedJpg(imageBytes);
        } else {
            image = await pdfDoc.embedPng(imageBytes);
        }

        // Membuat halaman PDF
        const page = pdfDoc.addPage([
            image.width,
            image.height
        ]);

        // Memasukkan gambar ke PDF
        page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height
        });

        // Menyimpan PDF
        const pdfBytes = await pdfDoc.save();

        // Membuat file PDF
        const blob = new Blob([pdfBytes], {
            type: "application/pdf"
        });

        const url = URL.createObjectURL(blob);

        // Mengunduh PDF
        const link = document.createElement("a");

        link.href = url;

        link.download =
            selectedFile.name.replace(/\.[^/.]+$/, "") + ".pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        // Menghapus URL sementara
        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        statusMessage.textContent =
            "PDF berhasil dibuat dan diunduh.";

        // Menampilkan hadiah setelah konversi berhasil
        showGiftPopup();

    } catch (error) {
        console.error(error);

        statusMessage.textContent =
            "Terjadi kesalahan saat membuat PDF.";

    } finally {
        convertButton.disabled = false;
    }
});

// Tampilan awal
updateFormat("image-pdf");


// Registrasi PWA
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(() => {
                console.log("KuliahTools PWA berhasil dijalankan!");
            })
            .catch((error) => {
                console.error("PWA gagal dijalankan:", error);
            });
    });
}
