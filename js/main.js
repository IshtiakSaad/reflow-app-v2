// ============================================================================
// MAIN APPLICATION ENTRY POINT
// ============================================================================

import { ErrorCode, DeviceDetection, getMemoryCeiling } from './config.js';
import { UI, resetUI, showError, initializeDeviceUI, showProcessing } from './ui.js';
import { createWorker, resetProcessor } from './pdf-processor.js';

// ============================================================================
// THEME MANAGEMENT
// ============================================================================

const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const htmlElement = document.documentElement;
const bodyElement = document.body;

// Load saved theme or default to dark
const savedTheme = localStorage.getItem('theme') || 'dark';
setTheme(savedTheme);

function setTheme(theme) {
    if (theme === 'dark') {
        htmlElement.classList.add('dark');
        bodyElement.classList.add('dark');
        themeIcon.textContent = 'light_mode';
    } else {
        htmlElement.classList.remove('dark');
        bodyElement.classList.remove('dark');
        themeIcon.textContent = 'dark_mode';
    }
    localStorage.setItem('theme', theme);
}

function toggleTheme() {
    const currentTheme = htmlElement.classList.contains('dark') ? 'dark' : 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

themeToggle.addEventListener('click', toggleTheme);

// ============================================================================
// INITIALIZATION
// ============================================================================

const memoryCeiling = getMemoryCeiling();
initializeDeviceUI(DeviceDetection.deviceClass, memoryCeiling.maxFileSizeMB);

// ============================================================================
// FILE HANDLING
// ============================================================================

/**
 * Handle file selection/drop
 * @param {File} file - The selected PDF file
 */
function handleFile(file) {
    // Validate file size
    if (file.size > memoryCeiling.maxFileSizeMB * 1024 * 1024) {
        showError(ErrorCode.FILE_TOO_LARGE);
        return;
    }

    // Validate file type
    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
        showError(ErrorCode.INVALID_PDF);
        return;
    }

    // Start processing
    showProcessing();
    resetProcessor();
    createWorker(file);
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

// Click on dropzone to browse
UI.dropzone.addEventListener('click', () => UI.fileInput.click());

// Click on Select File button
const selectFileBtn = document.getElementById('selectFileBtn');
if (selectFileBtn) {
    selectFileBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent double-triggering
        UI.fileInput.click();
    });
}

// Drag and drop
UI.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    UI.dropzone.classList.add('drag-over');
});

UI.dropzone.addEventListener('dragleave', () => {
    UI.dropzone.classList.remove('drag-over');
});

UI.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    UI.dropzone.classList.remove('drag-over');
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});

// File input change
UI.fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
});

// Retry/Process another buttons
UI.retryBtn.addEventListener('click', resetUI);
UI.processAnotherBtn.addEventListener('click', resetUI);

// ============================================================================
// READY
// ============================================================================

console.log('Reflow initialized successfully');
console.log(`Device: ${DeviceDetection.deviceClass}`);
console.log(`Max file size: ${memoryCeiling.maxFileSizeMB}MB`);
console.log(`Theme: ${savedTheme}`);
