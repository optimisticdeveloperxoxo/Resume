
import * as pdfjsLib from
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs";

const viewer = document.getElementById("resume-viewer");
const status = document.getElementById("page-status");
const errorBox = document.getElementById("resume-error");

async function displayResume() {
  try {
    const pdf = await pdfjsLib.getDocument("./resume.pdf").promise;

    status.textContent =
      `${pdf.numPages} page${pdf.numPages === 1 ? "" : "s"}`;

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);

      const baseViewport = page.getViewport({ scale: 1 });
      const availableWidth = viewer.clientWidth;

      const scale = availableWidth / baseViewport.width;
      const viewport = page.getViewport({ scale });

      // Improve sharpness on high-density mobile screens.
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.className = "resume-page";
      canvas.setAttribute(
        "aria-label",
        `Resume page ${pageNumber} of ${pdf.numPages}`
      );

      canvas.width = Math.floor(viewport.width * pixelRatio);
      canvas.height = Math.floor(viewport.height * pixelRatio);

      canvas.style.width = "100%";
      canvas.style.height = "auto";

      viewer.appendChild(canvas);

      await page.render({
        canvasContext: context,
        viewport: viewport,
        transform: [pixelRatio, 0, 0, pixelRatio, 0, 0]
      }).promise;
    }
  } catch (error) {
    console.error("Resume loading error:", error);

    viewer.hidden = true;
    errorBox.hidden = false;
    status.textContent = "Unable to load";
  }
}

displayResume();
