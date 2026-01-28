// ============================================================================
// UI STATE MANAGEMENT
// ============================================================================

import { ErrorMessages } from './config.js';

/**
 * DOM element references
 */
export const UI = {
    dropzone: document.getElementById('dropzone'),
    fileInput: document.getElementById('fileInput'),
    processingOverlay: document.getElementById('processingOverlay'),
    errorOverlay: document.getElementById('errorOverlay'),
    successOverlay: document.getElementById('successOverlay'),
    phaseText: document.getElementById('phaseText'),
    phaseDetail: document.getElementById('phaseDetail'),
    progressFill: document.getElementById('progressFill'),
    pageCounter: document.getElementById('pageCounter'),
    errorTitle: document.getElementById('errorTitle'),
    errorMessage: document.getElementById('errorMessage'),
    successMessage: document.getElementById('successMessage'),
    retryBtn: document.getElementById('retryBtn'),
    processAnotherBtn: document.getElementById('processAnotherBtn'),
    deviceClass: document.getElementById('deviceClass'),
    memoryLimit: document.getElementById('memoryLimit'),
    maxSize: document.getElementById('max-size')
};

/**
 * Reset UI to initial state
 */
export function resetUI() {
    UI.errorOverlay.classList.remove('active');
    UI.successOverlay.classList.remove('active');
    UI.processingOverlay.classList.remove('active');
    UI.dropzone.classList.remove('processing');
    UI.progressFill.style.width = '0%';
    UI.fileInput.value = '';
    UI.phaseText.textContent = 'Initializing...';
}

/**
 * Show error overlay with specific error code
 * @param {string} code - Error code from ErrorCode enum
 */
export function showError(code) {
    resetUI();
    const err = ErrorMessages[code] || ErrorMessages['INTERNAL_BUG'];
    UI.errorTitle.textContent = err.title;
    UI.errorMessage.textContent = err.message;
    UI.errorOverlay.classList.add('active');
}

/**
 * Update processing progress
 * @param {string} phase - Current phase name
 * @param {string} detail - Detailed description
 * @param {number} percent - Progress percentage (0-100)
 */
export function updateProgress(phase, detail, percent) {
    UI.phaseText.textContent = phase;
    if (detail) UI.phaseDetail.textContent = detail;
    UI.progressFill.style.width = `${percent}%`;
}

/**
 * Show success overlay
 */
export function showSuccess() {
    resetUI();
    UI.successOverlay.classList.add('active');
}

/**
 * Show processing overlay
 */
export function showProcessing() {
    UI.processingOverlay.classList.add('active');
    UI.dropzone.classList.add('processing');
}

/**
 * Initialize device-specific UI elements
 * @param {string} deviceClass - Device classification
 * @param {number} maxFileSizeMB - Maximum file size in MB
 */
export function initializeDeviceUI(deviceClass, maxFileSizeMB) {
    UI.deviceClass.textContent = deviceClass;
    UI.memoryLimit.textContent = `${maxFileSizeMB}MB`;
    if (UI.maxSize) {
        UI.maxSize.textContent = `(max ${maxFileSizeMB}MB)`;
    }
}
