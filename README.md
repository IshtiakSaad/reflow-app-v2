# Reflow — Reading Optimizer

A client-side PDF processing tool that splits two-slide layout PDFs into individual pages. All processing happens in your browser—no uploads, no servers, complete privacy.

## Features

- ✅ **Vector-based splitting** - No quality loss
- ✅ **Web Worker processing** - Non-blocking UI
- ✅ **Memory-safe chunking** - Handles large files efficiently
- ✅ **Device-aware limits** - Adapts to your device's capabilities
- ✅ **100% client-side** - Complete privacy, no data leaves your browser
- ✅ **Premium UI** - Modern design with smooth animations

## Project Structure

```
reflow-app/
├── index.html              # Main HTML entry point
├── css/
│   ├── variables.css       # CSS custom properties (design tokens)
│   ├── reset.css           # CSS reset and base styles
│   ├── animations.css      # All @keyframes animations
│   ├── layout.css          # Layout components (grid, container, header)
│   ├── components.css      # UI components (dropzone, overlays, buttons)
│   └── main.css            # Main stylesheet (imports all CSS)
├── js/
│   ├── config.js           # Configuration and constants
│   ├── ui.js               # UI state management
│   ├── worker.js           # Web Worker for PDF processing
│   ├── pdf-processor.js    # PDF processing logic
│   └── main.js             # Application entry point
└── README.md               # This file
```

## How It Works

1. **Upload** - Drag & drop or click to select a two-slide layout PDF
2. **Validate** - File size and type are checked against device limits
3. **Process** - Web Worker splits pages using PDF-Lib (vector-based)
4. **Chunk** - Large files are processed in chunks to prevent memory issues
5. **Merge** - Chunks are merged into a single output PDF
6. **Download** - Processed file is automatically downloaded

## Device Limits

The app automatically detects your device and sets appropriate file size limits:

- **Desktop (High Memory)**: 50 MB
- **Desktop (Low Memory)**: 20 MB
- **Mobile (High Memory)**: 15 MB
- **Mobile (Low Memory)**: 5 MB

## Usage

Simply open `index.html` in a modern web browser. No build step required!

For development with live reload:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve

# Using PHP
php -S localhost:8000
```

Then visit `http://localhost:8000`

## Browser Compatibility

Requires a modern browser with support for:
- ES6 Modules
- Web Workers
- File API
- ArrayBuffer

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Dependencies

- **PDF-Lib** (1.17.1) - Loaded from CDN for PDF manipulation
- No other runtime dependencies!

## Privacy

All processing happens entirely in your browser. No data is:
- Uploaded to any server
- Stored anywhere
- Sent over the network (except loading PDF-Lib from CDN)

## License

This project is provided as-is for educational and personal use.

## Technical Details

### Web Worker Architecture
The app uses a Web Worker to process PDFs in a separate thread, preventing the UI from freezing during intensive operations.

### Memory Management
Files are processed in chunks (50 pages per chunk) to prevent memory overflow on lower-end devices.

### Trim Percentage
The app trims 7% from the top and bottom of each slide to remove potential overlap. This can be adjusted in `worker.js` by changing the `TRIM_PERCENT` constant.

## Troubleshooting

**Error: "Network Error"**
- Check your internet connection (PDF-Lib loads from CDN)
- Ensure CDN is not blocked by firewall/ad-blocker

**Error: "File Too Large"**
- Your file exceeds the limit for your device
- Try on a desktop with more memory
- Or split the PDF into smaller sections first

**Error: "Worker Crashed"**
- Usually indicates out-of-memory
- Try a smaller file or restart your browser

## Future Enhancements

- [ ] Adjustable trim percentage UI
- [ ] Batch processing multiple files
- [ ] Custom split patterns (3-slide, 4-slide layouts)
- [ ] Page preview before download
- [ ] Offline PWA support
