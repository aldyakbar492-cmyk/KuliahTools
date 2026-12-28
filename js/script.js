
const formatButtons = document.querySelectorAll(".format");

const fileInput = document.getElementById("fileInput");
const convertButton = document.getElementById("convertButton");

const fileInfo = document.getElementById("fileInfo");
const statusMessage = document.getElementById("statusMessage");

const uploadIcon = document.getElementById("uploadIcon");
const uploadTitle = document.getElementById("uploadTitle");
const uploadDescription = document.getElementById("uploadDescription");

// Popup hadiah
const giftPopup = document.getElementById("giftPopup");
const closeGift = document.getElementById("closeGift");
const closeGiftButton = document.getElementById("closeGiftButton");
const giftVideo = document.getElementById("giftVideo");
const giftTitle = document.getElementById("giftTitle");
const giftDescription = document.getElementById("giftDescription");
const downloadGift = document.getElementById("downloadGift");

let selectedFormat = "image-pdf";
let selectedFile = null;

// Daftar video hadiah
const giftStickers = [
    "assets/1.mp4",
    "assets/stiker2_sahabat.mp4",
    "assets/stiker3_deadline.mp4",
    "assets/stiker4_slowres.mp4",
    "assets/stiker5_sombong.mp4"
];

// Pengaturan format
const formats = {
    "image-pdf": {
        accept: ".jpg,.jpeg,.png",
        title: "Pilih Gambar",
        description: "Pilih gambar JPG atau PNG dari perangkatmu",
        icon: "🖼️"
    },

    "word-pdf": {
        accept: ".doc,.docx",
        title: "Pilih Dokumen Word",
        description: "Pilih dokumen DOC atau DOCX",
        icon: "📄"
    },

    "pdf-word": {
        accept: ".pdf",
        title: "Pilih File PDF",
        description: "Pilih dokumen PDF yang ingin diubah",
        icon: "📕"
    },

    "pdf-jpg": {
        accept: ".pdf",
        title: "Pilih File PDF",
        description: "Pilih PDF yang ingin diubah menjadi JPG",
        icon: "🖼️"
    }
};

// Ekstensi yang diperbolehkan
const allowedExtensions = {
    "image-pdf": ["jpg", "jpeg", "png"],
    "word-pdf": ["doc", "docx"],
    "pdf-word": ["pdf"],
    "pdf-jpg": ["pdf"]
};

// Mengganti format
function updateFormat(format) {
    selectedFormat = format;
    selectedFile = null;

    const setting = formats[format];

    fileInput.accept = setting.accept;
    fileInput.value = "";

    uploadIcon.textContent = setting.icon;
    uploadTitle.textContent = setting.title;
    uploadDescription.textContent = setting.description;

    fileInfo.textContent = "";
    statusMessage.textContent = "";

    convertButton.disabled = true;
}

// Tombol pilihan format
formatButtons.forEach(button => {
    button.addEventListener("click", () => {
        formatButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        updateFormat(button.dataset.format);
    });
});

// Memilih file
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];

    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();

    const validExtension =
        allowedExtensions[selectedFormat].includes(extension);

    if (!validExtension) {
        selectedFile = null;
        fileInfo.textContent = "Format file tidak sesuai.";
        statusMessage.textContent = "Silakan pilih file yang benar.";
        convertButton.disabled = true;
        fileInput.value = "";
        return;
    }

    selectedFile = file;

    fileInfo.textContent = `File dipilih: ${file.name}`;

    statusMessage.textContent = "File berhasil dipilih.";

    convertButton.disabled = false;
});

// Konversi file
convertButton.addEventListener("click", async () => {
    if (!selectedFile) {
        statusMessage.textContent = "Silakan pilih file terlebih dahulu.";
        return;
    }

    if (selectedFormat === "image-pdf") {
        await convertImageToPDF();
    } else {
        statusMessage.textContent =
            "Fitur konversi ini belum tersedia. Kita kerjakan berikutnya.";
    }
});

// Konversi gambar ke PDF
async function convertImageToPDF() {
    try {
        convertButton.disabled = true;
        statusMessage.textContent = "Sedang mengonversi file...";

        const { PDFDocument } = PDFLib;

        const pdfDoc = await PDFDocument.create();

        const imageBytes = await selectedFile.arrayBuffer();

        let image;

        if (selectedFile.type === "image/png" ||
            selectedFile.name.toLowerCase().endsWith(".png")) {
            image = await pdfDoc.embedPng(imageBytes);
        } else {
            image = await pdfDoc.embedJpg(imageBytes);
        }

        const page = pdfDoc.addPage([
            image.width,
            image.height
        ]);

        page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width,
            height: image.height
        });

        const pdfBytes = await pdfDoc.save();

        const blob = new Blob([pdfBytes], {
            type: "application/pdf"
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "hasil-konversi.pdf";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        statusMessage.textContent = "Konversi berhasil! PDF sudah dibuat.";

        showGift();

    } catch (error) {
        console.error(error);

        statusMessage.textContent =
            "Terjadi kesalahan saat mengonversi file.";

    } finally {
        convertButton.disabled = !selectedFile;
    }
}

// Menampilkan popup hadiah
function showGift() {
    const randomIndex = Math.floor(
        Math.random() * giftStickers.length
    );

    const selectedVideo = giftStickers[randomIndex];

    giftTitle.textContent = "Yeay! Konversi Berhasil 🎉";

    giftDescription.textContent =
        "Terima kasih sudah menggunakan KuliahTools!";

    giftVideo.src = selectedVideo;
    downloadGift.href = selectedVideo;

    giftPopup.style.display = "flex";

    giftVideo.load();
}

// Menutup popup
function hideGift() {
    giftPopup.style.display = "none";

    giftVideo.pause();
    giftVideo.removeAttribute("src");
    giftVideo.load();
}

closeGift.addEventListener("click", hideGift);
closeGiftButton.addEventListener("click", hideGift);

// Menutup popup saat klik area luar
giftPopup.addEventListener("click", (event) => {
    if (event.target === giftPopup) {
        hideGift();
    }
});

// Service Worker PWA
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(() => {
                console.log("KuliahTools PWA berhasil dijalankan!");
            })
            .catch(error => {
                console.error("PWA gagal dijalankan:", error);
            });
    });
}
