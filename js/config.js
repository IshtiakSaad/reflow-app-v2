// ============================================================================
// CONFIGURATION & CONSTANTS
// ============================================================================

/**
 * Error codes for different failure scenarios
 */
export const ErrorCode = {
    UNSUPPORTED_LAYOUT: 'UNSUPPORTED_LAYOUT',
    FILE_TOO_LARGE: 'FILE_TOO_LARGE',
    INVALID_PDF: 'INVALID_PDF',
    INTERNAL_BUG: 'INTERNAL_BUG',
    BROWSER_UNSUPPORTED: 'BROWSER_UNSUPPORTED',
    WORKER_CRASH: 'WORKER_CRASH',
    NETWORK_ERROR: 'NETWORK_ERROR'
};

/**
 * User-friendly error messages
 */
export const ErrorMessages = {
    [ErrorCode.UNSUPPORTED_LAYOUT]: {
        title: 'Unsupported Layout',
        message: 'This PDF does not match the supported two-slide layout (aspect ratio mismatch).'
    },
    [ErrorCode.FILE_TOO_LARGE]: {
        title: 'File Too Large',
        message: 'This file exceeds the memory safety limit for your device.'
    },
    [ErrorCode.INVALID_PDF]: {
        title: 'Invalid PDF',
        message: 'This file is not a valid PDF document.'
    },
    [ErrorCode.INTERNAL_BUG]: {
        title: 'Internal Error',
        message: 'An internal error occurred. Please try again.'
    },
    [ErrorCode.WORKER_CRASH]: {
        title: 'Processor Crashed',
        message: 'The worker thread crashed. This usually means the script failed to load or memory ran out.'
    },
    [ErrorCode.NETWORK_ERROR]: {
        title: 'Network Error',
        message: 'Could not load the PDF engine. Please check your internet connection (CDN required).'
    }
};

/**
 * Device detection and classification
 */
export const DeviceDetection = {
    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry/i.test(navigator.userAgent),
    memory: navigator.deviceMemory || 4,

    get deviceClass() {
        const { isMobile, memory } = this;
        if (!isMobile && memory >= 8) return 'DESKTOP_HIGH';
        if (!isMobile) return 'DESKTOP_LOW';
        return memory >= 4 ? 'MOBILE_HIGH' : 'MOBILE_LOW';
    }
};

/**
 * Memory ceilings based on device class
 */
export const MemoryCeilings = {
    'DESKTOP_HIGH': { maxFileSizeMB: 50 },
    'DESKTOP_LOW': { maxFileSizeMB: 20 },
    'MOBILE_HIGH': { maxFileSizeMB: 15 },
    'MOBILE_LOW': { maxFileSizeMB: 5 }
};

/**
 * Get the memory ceiling for the current device
 */
export function getMemoryCeiling() {
    return MemoryCeilings[DeviceDetection.deviceClass];
}
