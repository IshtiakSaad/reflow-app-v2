// ============================================================================
// WEB WORKER - PDF PROCESSING (Runs in separate thread)
// ============================================================================

// Import PDF-Lib from CDN
importScripts('https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js');

self.onmessage = async function (e) {
    const { type, buffer } = e.data;

    if (type === 'START') {
        try {
            self.postMessage({ type: 'PHASE', phase: 'VALIDATING', detail: 'Parsing document...' });

            // Load PDF
            const srcDoc = await PDFLib.PDFDocument.load(buffer, { ignoreEncryption: true });
            const pages = srcDoc.getPages();
            const totalPages = pages.length;

            if (totalPages === 0) throw new Error('INVALID_PDF');

            // Check Geometry
            const firstPage = pages[0];

            // Slice
            self.postMessage({ type: 'PHASE', phase: 'SLICING', detail: 'Vector engine started...' });

            const PAGES_PER_CHUNK = 50;
            let currentChunkDoc = await PDFLib.PDFDocument.create();
            let chunkCounter = 0;

            for (let i = 0; i < totalPages; i++) {
                self.postMessage({ type: 'PROGRESS', page: i + 1, total: totalPages, phase: 'SLICING' });

                const [pageTop, pageBottom] = await currentChunkDoc.copyPages(srcDoc, [i, i]);
                const { width, height } = pageTop.getSize();

                const TRIM_PERCENT = 0.07; // 7% trim (Adjustable if needed)
                const trimHeight = height * TRIM_PERCENT;
                const midPoint = height / 2;

                const newSlideHeight = midPoint - trimHeight;

                pageTop.setCropBox(0, midPoint, width, newSlideHeight);
                currentChunkDoc.addPage(pageTop);

                pageBottom.setCropBox(0, trimHeight, width, newSlideHeight);
                currentChunkDoc.addPage(pageBottom);

                chunkCounter++;

                // Flush Chunk
                if (chunkCounter >= PAGES_PER_CHUNK || i === totalPages - 1) {
                    const chunkBytes = await currentChunkDoc.save();
                    self.postMessage({ type: 'CHUNK', chunk: chunkBytes }, [chunkBytes.buffer]);
                    currentChunkDoc = await PDFLib.PDFDocument.create();
                    chunkCounter = 0;
                }
            }

            self.postMessage({ type: 'DONE' });

        } catch (err) {
            let code = 'INTERNAL_BUG';
            if (err.message === 'INVALID_PDF') code = 'INVALID_PDF';
            if (err.message === 'UNSUPPORTED_LAYOUT') code = 'UNSUPPORTED_LAYOUT';
            self.postMessage({ type: 'ERROR', code: code, message: err.message });
        }
    }
};
