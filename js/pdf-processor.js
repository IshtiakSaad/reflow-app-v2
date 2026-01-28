// ============================================================================
// PDF PROCESSING LOGIC
// ============================================================================

import { ErrorCode } from './config.js';
import { showError, updateProgress, showSuccess } from './ui.js';

// Import PDF-Lib for merging chunks
const PDFLib = window['pdf-lib'];

let currentWorker = null;
let downloadedChunks = [];

/**
 * Create and initialize a Web Worker for PDF processing
 * @param {File} file - The PDF file to process
 */
export function createWorker(file) {
    if (currentWorker) currentWorker.terminate();

    // Create Worker from external file
    currentWorker = new Worker('js/worker.js');

    // Set Safety Timeout (If worker doesn't start in 10s, likely network error)
    const startupTimeout = setTimeout(() => {
        if (document.getElementById('phaseText').textContent === 'Initializing...') {
            currentWorker.terminate();
            showError(ErrorCode.NETWORK_ERROR);
        }
    }, 10000);

    currentWorker.onerror = (e) => {
        clearTimeout(startupTimeout);
        console.error("Worker Error:", e);
        showError(ErrorCode.WORKER_CRASH);
    };

    currentWorker.onmessage = async (e) => {
        clearTimeout(startupTimeout);
        const { type, phase, detail, page, total, chunk, code } = e.data;

        if (type === 'PHASE') updateProgress(phase, detail, 10);
        if (type === 'PROGRESS') updateProgress('Slicing Pages', `Processing ${page}/${total}`, (page / total) * 90);

        if (type === 'CHUNK') {
            downloadedChunks.push(chunk);
        }

        if (type === 'DONE') {
            updateProgress('Finalizing', 'Merging chunks...', 100);
            await mergeAndDownload(file.name);
        }

        if (type === 'ERROR') {
            showError(code);
        }
    };

    // Start Processing
    file.arrayBuffer().then(buffer => {
        currentWorker.postMessage({ type: 'START', buffer }, [buffer]);
    });
}

/**
 * Merge PDF chunks and trigger download
 * @param {string} filename - Original filename
 */
async function mergeAndDownload(filename) {
    try {
        if (downloadedChunks.length === 0) return;

        let finalBytes;
        if (downloadedChunks.length === 1) {
            finalBytes = downloadedChunks[0];
        } else {
            // RAM Spike (Unavoidable in single-file mode without FileSystem API)
            const mergedDoc = await PDFLib.PDFDocument.create();
            for (const chunk of downloadedChunks) {
                const chunkDoc = await PDFLib.PDFDocument.load(chunk);
                const indices = chunkDoc.getPageIndices();
                const pages = await mergedDoc.copyPages(chunkDoc, indices);
                pages.forEach(p => mergedDoc.addPage(p));
            }
            finalBytes = await mergedDoc.save();
        }

        // Download
        const blob = new Blob([finalBytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Reflow_${filename}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showSuccess();
    } catch (err) {
        console.error(err);
        showError(ErrorCode.INTERNAL_BUG);
    }
}

/**
 * Reset the processor state
 */
export function resetProcessor() {
    downloadedChunks = [];
    if (currentWorker) {
        currentWorker.terminate();
        currentWorker = null;
    }
}
