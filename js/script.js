
/* =========================
   ELEMENT HTML
========================= */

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

/* =========================
   VARIABEL
========================= */

let selectedFormat = "image-pdf";
let selectedFile = null;

/* =========================
   VIDEO HADIAH
========================= */

const giftStickers = [
    "assets/1.mp4",
    "assets/stiker2_sahabat.mp4",
    "assets/stiker3_deadline.mp4",
    "assets/stiker4_slowres.mp4",
    "assets/stiker5_sombong.mp4"
];

/* =========================
   PENGATURAN FORMAT
========================= */

const formats = {
    "image-pdf": {
        accept: ".jpg,.jpeg,.png",
        title: "Masukkan gambar kamu",
        description: "Pilih gambar JPG atau PNG untuk dijadikan PDF.",
        icon: "🖼️",
        defaultInfo: "JPG atau PNG"
    },

    "word-pdf": {
        accept: ".doc,.docx",
        title: "Masukkan dokumen Word",
        description: "Pilih dokumen Word untuk dijadikan PDF.",
        icon: "📄",
        defaultInfo: "DOC atau DOCX"
    },

    "pdf-word": {
        accept: ".pdf",
        title: "Masukkan file PDF",
        description: "Pilih PDF yang ingin diubah menjadi Word.",
        icon: "📕",
        defaultInfo: "PDF"
    },

    "pdf-jpg": {
        accept: ".pdf",
        title: "Masukkan file PDF",
        description: "Pilih PDF yang ingin diubah menjadi JPG.",
        icon: "🖼️",
        defaultInfo: "PDF"
    }
};

/* =========================
   EKSTENSI FILE
========================= */

const allowedExtensions = {
    "image-pdf": ["jpg", "jpeg", "png"],
    "word-pdf": ["doc", "docx"],
    "pdf-word": ["pdf"],
    "pdf-jpg": ["pdf"]
};

/* =========================
   MENGGANTI FORMAT
========================= */

function updateFormat(format) {

    selectedFormat = format;
    selectedFile = null;

    const setting = formats[format];

    fileInput.accept = setting.accept;
    fileInput.value = "";

    uploadIcon.textContent = setting.icon;
    uploadTitle.textContent = setting.title;
    uploadDescription.textContent = setting.description;

    fileInfo.textContent = setting.defaultInfo;

    statusMessage.textContent = "";

    convertButton.disabled = true;
}

/* =========================
   TOMBOL PILIH FORMAT
========================= */

formatButtons.forEach(button => {

    button.addEventListener("click", () => {

        formatButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        updateFormat(button.dataset.format);

    });

});

/* =========================
   MEMILIH FILE
========================= */

fileInput.addEventListener("change", () => {

    const file = fileInput.files[0];

    if (!file) return;

    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    const validExtension =
        allowedExtensions[selectedFormat].includes(extension);

    if (!validExtension) {

        selectedFile = null;

        fileInfo.textContent = "Format file tidak sesuai.";

        statusMessage.textContent =
            "Silakan pilih file dengan format yang benar.";

        convertButton.disabled = true;

        fileInput.value = "";

        return;
    }

    selectedFile = file;

    fileInfo.textContent = `File dipilih: ${file.name}`;

    statusMessage.textContent =
        "File berhasil dipilih.";

    convertButton.disabled = false;

});

/* =========================
   TOMBOL KONVERSI
========================= */

convertButton.addEventListener("click", async () => {

    if (!selectedFile) {

        statusMessage.textContent =
            "Silakan pilih file terlebih dahulu.";

        return;
    }

    if (selectedFormat === "image-pdf") {

        await convertImageToPDF();

    } else {

        statusMessage.textContent =
            "Fitur konversi ini belum tersedia. Kita kerjakan berikutnya.";

    }

});

/* =========================
   KONVERSI GAMBAR KE PDF
========================= */

async function convertImageToPDF() {

    try {

        convertButton.disabled = true;

        statusMessage.textContent =
            "Sedang mengonversi file...";

        if (typeof PDFLib === "undefined") {
            throw new Error("Library PDF belum berhasil dimuat.");
        }

        const { PDFDocument } = PDFLib;

        const pdfDoc = await PDFDocument.create();

        const imageBytes = await selectedFile.arrayBuffer();

        const fileName = selectedFile.name.toLowerCase();

        let image;

        if (fileName.endsWith(".png")) {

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

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 5000);

        statusMessage.textContent =
            "Konversi berhasil! PDF sudah dibuat.";

        showGift();

    } catch (error) {

        console.error("Kesalahan konversi:", error);

        statusMessage.textContent =
            "Terjadi kesalahan saat mengonversi file. Coba file lain.";

    } finally {

        convertButton.disabled = !selectedFile;

    }

}

/* =========================
   MENAMPILKAN POPUP HADIAH
========================= */

function showGift() {

    const randomIndex = Math.floor(
        Math.random() * giftStickers.length
    );

    const selectedVideo = giftStickers[randomIndex];

    giftTitle.textContent =
        "Stiker Spesial! 🎉";

    giftDescription.textContent =
        "Terima kasih sudah menggunakan KuliahTools!";

    giftVideo.src = selectedVideo;

    downloadGift.href = selectedVideo;

    giftPopup.style.display = "flex";

    giftVideo.load();

    const playPromise = giftVideo.play();

    if (playPromise !== undefined) {
        playPromise.catch(error => {
            console.log("Video menunggu interaksi pengguna:", error);
        });
    }

}

/* =========================
   MENUTUP POPUP
========================= */

function hideGift() {

    giftPopup.style.display = "none";

    giftVideo.pause();

    giftVideo.removeAttribute("src");

    giftVideo.load();

    downloadGift.href = "";

}

closeGift.addEventListener("click", hideGift);

closeGiftButton.addEventListener("click", hideGift);

/* =========================
   KLIK AREA LUAR POPUP
========================= */

giftPopup.addEventListener("click", event => {

    if (event.target === giftPopup) {

        hideGift();

    }

});

/* =========================
   SERVICE WORKER PWA
========================= */

if ("serviceWorker" in navigator) {

    window.addEventListener("load", () => {

        navigator.serviceWorker.register("./sw.js")

            .then(() => {

                console.log(
                    "KuliahTools PWA berhasil dijalankan!"
                );

            })

            .catch(error => {

                console.error(
                    "PWA gagal dijalankan:",
                    error
                );

            });

    });

}

/* =========================
   FORMAT AWAL
========================= */

updateFormat("image-pdf");