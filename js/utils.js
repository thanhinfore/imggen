// Generic utility functions
export const utils = {
    // Debounce utility for rate limiting function calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Convert hex color to RGBA with opacity
    getRGBAColor(hex, opacity) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity / 100})`;
    },

    // Draw a rounded rectangle on canvas context
    drawRoundedRect(ctx, rect, color) {
        const { x, y, width, height, radius } = rect;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + width, y, x + width, y + height, radius);
        ctx.arcTo(x + width, y + height, x, y + height, radius);
        ctx.arcTo(x, y + height, x, y, radius);
        ctx.arcTo(x, y, x + width, y, radius);
        ctx.closePath();
        ctx.fill();
    },

    // Calculate padding based on font size
    calculatePadding(baseFontSize) {
        return {
            vertical: baseFontSize * 0.8,
            horizontal: baseFontSize * 1.2
        };
    },

    // Calculate text metrics for positioning
    calculateTextMetrics(ctx, lines, padding, baseFontSize) {
        let maxWidth = 0;
        lines.forEach(line => {
            const width = ctx.measureText(line.trim()).width;
            maxWidth = Math.max(maxWidth, width);
        });

        return {
            maxWidth,
            totalHeight: lines.length * baseFontSize * 1.5
        };
    },

    // Word wrap text to fit within maximum width
    wrapText(ctx, text, maxWidth) {
        // Handle user-defined line breaks first
        const userLines = text.split('\n').map(line => line.trim()).filter(line => line);
        if (userLines.length > 1) return userLines;

        const words = text.trim().split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach(word => {
            const testLine = currentLine + word + ' ';
            const testWidth = ctx.measureText(testLine).width;

            if (testWidth > maxWidth && currentLine !== '') {
                lines.push(currentLine.trim());
                currentLine = word + ' ';
            } else {
                currentLine = testLine;
            }
        });

        if (currentLine.trim() !== '') {
            lines.push(currentLine.trim());
        }

        return lines;
    },

    // Generic error handler
    handleError(error, message = 'An error occurred. Please try again.') {
        console.error('Error details:', error);
        alert(message);
    },

    // Prevent default browser events
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    },

    // Validate image file type
    isValidImageFile(file) {
        return file && file.type.startsWith('image/');
    },

    // Format bytes to human readable size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    // Calculate text position based on selected position option
    calculateTextPosition(canvasHeight, textHeight, position) {
        const padding = 20;
        switch (position) {
            case 'top':
                return padding;
            case 'upper-middle':
                return canvasHeight * 0.25 - textHeight / 2;
            case 'middle':
                return canvasHeight * 0.5 - textHeight / 2;
            case 'lower-middle':
                return canvasHeight * 0.75 - textHeight / 2;
            case 'bottom':
                return canvasHeight - textHeight - padding;
            default:
                return canvasHeight - textHeight - padding;
        }
    },

    // Parse color value to ensure valid hex
    parseColor(color) {
        if (!color || typeof color !== 'string') return '#000000';
        if (color.startsWith('#') && color.length === 7) return color;
        if (color.startsWith('#') && color.length === 4) {
            return '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
        }
        return '#000000';
    },

    // Validate and sanitize text input
    sanitizeText(text) {
        if (!text) return '';
        return text.toString()
            .trim()
            .replace(/[\u0000-\u001F\u007F-\u009F]/g, ''); // Remove control characters
    },

    // Local storage helper functions
    storage: {
        save(key, data) {
            try {
                localStorage.setItem(key, JSON.stringify(data));
                return true;
            } catch (error) {
                console.error('Error saving to localStorage:', error);
                return false;
            }
        },

        load(key) {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : null;
            } catch (error) {
                console.error('Error loading from localStorage:', error);
                return null;
            }
        },

        clear(key) {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (error) {
                console.error('Error clearing localStorage:', error);
                return false;
            }
        }
    },

    // Canvas helper functions
    canvas: {
        // Create an offscreen canvas for processing
        createOffscreenCanvas(width, height) {
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            return canvas;
        },

        // Clear canvas context
        clearContext(ctx, width, height) {
            ctx.clearRect(0, 0, width, height);
        },

        // Set canvas font with fallbacks
        setFont(ctx, size, weight = 400, family = 'Arial') {
            ctx.font = `${weight} ${size}px ${family}, sans-serif`;
        }
    }
};