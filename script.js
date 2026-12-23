
const photoInput = document.getElementById("photoInput");
const signatureInput = document.getElementById("signatureInput");

const photoPreview = document.getElementById("photoPreview");
const signaturePreview = document.getElementById("signaturePreview");

const widthInput = document.getElementById("widthInput");
const heightInput = document.getElementById("heightInput");
const sizeInput = document.getElementById("sizeInput");

const presetSelect = document.getElementById("presetSelect");
const applyPresetBtn = document.getElementById("applyPresetBtn");

// Preset settings
const presets = {
    passport: {
        width: 630,
        height: 810,
        size: 200
    },

    smallPhoto: {
        width: 200,
        height: 230,
        size: 50
    },

    signature: {
        width: 300,
        height: 120,
        size: 20
    }
};

// Apply selected preset
applyPresetBtn.addEventListener("click", function () {

    const selectedPreset = presetSelect.value;

    if (!selectedPreset) {
        alert("Please select a preset!");
        return;
    }

    const settings = presets[selectedPreset];

    widthInput.value = settings.width;
    heightInput.value = settings.height;
    sizeInput.value = settings.size;

    resultInfo.textContent =
        "Preset applied successfully! Now upload your photo and resize it.";
});

const resizeBtn = document.getElementById("resizeBtn");
const downloadBtn = document.getElementById("downloadBtn");

const canvas = document.getElementById("resultCanvas");
const ctx = canvas.getContext("2d");
const resultInfo = document.getElementById("resultInfo");

let selectedPhoto = null;
let processedBlob = null;

// PHOTO UPLOAD
photoInput.addEventListener("change", function () {
    const file = photoInput.files[0];

    if (!file) return;

    selectedPhoto = file;

    photoPreview.src = URL.createObjectURL(file);
    photoPreview.style.display = "block";

    document.getElementById("photoGuide").style.display = "block";

    resultInfo.textContent = "Photo uploaded successfully. Enter settings and click Resize & Compress.";
});

// SIGNATURE UPLOAD
signatureInput.addEventListener("change", function () {
    const file = signatureInput.files[0];

    if (!file) return;

    signaturePreview.src = URL.createObjectURL(file);
    signaturePreview.style.display = "block";
});

// RESIZE AND COMPRESS
resizeBtn.addEventListener("click", async function () {

    if (!selectedPhoto) {
        alert("Please upload a photo first!");
        return;
    }

    const width = Number(widthInput.value);
    const height = Number(heightInput.value);
    const maxKB = Number(sizeInput.value);

    if (width <= 0 || height <= 0 || maxKB <= 0) {
        alert("Please enter valid width, height and file size.");
        return;
    }

    resizeBtn.disabled = true;
    resultInfo.textContent = "Processing image...";

    try {
        const image = new Image();

        image.src = URL.createObjectURL(selectedPhoto);

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
        });

        // Set output dimensions
        canvas.width = width;
        canvas.height = height;

        // Draw image on canvas
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        // Fit image inside requested dimensions
        const scale = Math.min(
            width / image.width,
            height / image.height
        );

        const newWidth = image.width * scale;
        const newHeight = image.height * scale;

        const x = (width - newWidth) / 2;
        const y = (height - newHeight) / 2;

        ctx.drawImage(image, x, y, newWidth, newHeight);

        // Compress image to target KB
        let quality = 0.92;
        let blob = await createBlob(quality);

        while (blob.size > maxKB * 1024 && quality > 0.1) {
            quality -= 0.05;
            blob = await createBlob(quality);
        }

        processedBlob = blob;

        // Show result
        canvas.style.display = "block";

        const finalKB = (blob.size / 1024).toFixed(2);

        resultInfo.textContent =
            `Completed! Dimensions: ${width} × ${height}px | File Size: ${finalKB} KB`;

        if (blob.size > maxKB * 1024) {
            resultInfo.textContent +=
                " | Could not reach the requested KB limit at the current dimensions.";
        }

    } catch (error) {
        console.error(error);
        resultInfo.textContent = "Image processing failed. Please try another image.";
    }

    resizeBtn.disabled = false;

    function createBlob(quality) {
        return new Promise(resolve => {
            canvas.toBlob(resolve, "image/jpeg", quality);
        });
    }
});

// DOWNLOAD IMAGE
downloadBtn.addEventListener("click", function () {

    if (!processedBlob) {
        alert("Please resize your photo before downloading!");
        return;
    }

    const link = document.createElement("a");

    link.href = URL.createObjectURL(processedBlob);
    link.download = "processed_photo.jpg";

    link.click();

    URL.revokeObjectURL(link.href);
});


const signatureWidth = document.getElementById("signatureWidth");
const signatureHeight = document.getElementById("signatureHeight");
const signatureSize = document.getElementById("signatureSize");

const processSignatureBtn = document.getElementById("processSignatureBtn");
const downloadSignatureBtn = document.getElementById("downloadSignatureBtn");

const signatureCanvas = document.getElementById("signatureCanvas");
const signatureCtx = signatureCanvas.getContext("2d");
const signatureInfo = document.getElementById("signatureInfo");

let selectedSignature = null;
let processedSignatureBlob = null;

// Store selected signature
signatureInput.addEventListener("change", function () {
    selectedSignature = signatureInput.files[0];
    processedSignatureBlob = null;

    if (selectedSignature) {
        signatureInfo.textContent =
            "Signature uploaded! Enter dimensions and click Resize Signature.";
    }
});

// Resize signature
processSignatureBtn.addEventListener("click", async function () {

    if (!selectedSignature) {
        alert("Please upload your signature first!");
        return;
    }

    const width = Number(signatureWidth.value);
    const height = Number(signatureHeight.value);
    const maxKB = Number(signatureSize.value);

    if (width <= 0 || height <= 0 || maxKB <= 0) {
        alert("Please enter valid signature settings.");
        return;
    }

    processSignatureBtn.disabled = true;
    signatureInfo.textContent = "Processing signature...";

    try {
        const image = new Image();
        image.src = URL.createObjectURL(selectedSignature);

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
        });

        signatureCanvas.width = width;
        signatureCanvas.height = height;

        signatureCtx.clearRect(0, 0, width, height);

        // White background
        signatureCtx.fillStyle = "#ffffff";
        signatureCtx.fillRect(0, 0, width, height);

        // Fit signature inside canvas
        const scale = Math.min(
            width / image.width,
            height / image.height
        );

        const newWidth = image.width * scale;
        const newHeight = image.height * scale;

        const x = (width - newWidth) / 2;
        const y = (height - newHeight) / 2;

        signatureCtx.drawImage(image, x, y, newWidth, newHeight);

        let quality = 0.92;
        let blob = await makeSignatureBlob(quality);

        while (blob && blob.size > maxKB * 1024 && quality > 0.1) {
            quality -= 0.05;
            blob = await makeSignatureBlob(quality);
        }

        if (!blob) {
            throw new Error("Signature image conversion failed.");
        }

        processedSignatureBlob = blob;

        const actualKB = (blob.size / 1024).toFixed(2);

        signatureInfo.textContent =
            `Done! ${width} × ${height}px | ${actualKB} KB`;

        if (blob.size > maxKB * 1024) {
            signatureInfo.textContent +=
                " - Target size not reached. Try smaller dimensions.";
        }

    } catch (error) {
        console.error(error);
        signatureInfo.textContent =
            "Signature processing failed. Please try again.";
    }

    processSignatureBtn.disabled = false;

    function makeSignatureBlob(quality) {
        return new Promise(resolve => {
            signatureCanvas.toBlob(resolve, "image/jpeg", quality);
        });
    }
});

// Download signature
downloadSignatureBtn.addEventListener("click", function () {

    if (!processedSignatureBlob) {
        alert("Please resize your signature before downloading!");
        return;
    }

    const link = document.createElement("a");
    const url = URL.createObjectURL(processedSignatureBlob);

    link.href = url;
    link.download = "processed_signature.jpg";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
});


const customPresetName = document.getElementById("customPresetName");
const saveCustomPresetBtn = document.getElementById("saveCustomPresetBtn");
const loadCustomPresetBtn = document.getElementById("loadCustomPresetBtn");

// Save custom settings
saveCustomPresetBtn.addEventListener("click", function () {

    const name = customPresetName.value.trim();

    const width = Number(widthInput.value);
    const height = Number(heightInput.value);
    const size = Number(sizeInput.value);

    if (!name) {
        alert("Please enter a preset name!");
        return;
    }

    if (width <= 0 || height <= 0 || size <= 0) {
        alert("Enter valid width, height and size first!");
        return;
    }

    const customPreset = {
        name: name,
        width: width,
        height: height,
        size: size
    };

    let savedPresets = JSON.parse(
        localStorage.getItem("myCustomPresets") || "[]"
    );

    savedPresets.push(customPreset);

    localStorage.setItem(
        "myCustomPresets",
        JSON.stringify(savedPresets)
    );

    alert("Custom preset saved successfully!");
});

// Load the latest saved custom preset
loadCustomPresetBtn.addEventListener("click", function () {

    const savedPresets = JSON.parse(
        localStorage.getItem("myCustomPresets") || "[]"
    );

    if (savedPresets.length === 0) {
        alert("No custom presets saved yet!");
        return;
    }

    const preset = savedPresets[savedPresets.length - 1];

    widthInput.value = preset.width;
    heightInput.value = preset.height;
    sizeInput.value = preset.size;

    resultInfo.textContent = "Loaded custom preset: " + preset.name;
});
