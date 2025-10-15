import { utils } from './utils.js';

export class PreviewPanel {
    constructor(DOM, state) {
        this.DOM = DOM;
        this.state = state;
        this.fonts = [
            // Most popular and versatile sans-serif
            { name: 'Roboto', value: '"Roboto", sans-serif' },

            // Clean and highly readable
            { name: 'Open Sans', value: '"Open Sans", sans-serif' },

            // Professional and versatile
            { name: 'Source Sans Pro', value: '"Source Sans Pro", sans-serif' },

            // Google's universal font
            { name: 'Noto Sans', value: '"Noto Sans", sans-serif' },

            // Modern geometric
            { name: 'Montserrat', value: '"Montserrat", sans-serif' },

            // Technical and modern
            { name: 'Fira Sans', value: '"Fira Sans", sans-serif' },

            // Geometric with personality
            { name: 'Poppins', value: '"Poppins", sans-serif' },

            // Friendly and modern
            { name: 'Nunito Sans', value: '"Nunito Sans", sans-serif' },

            // Humanist and readable
            { name: 'Cabin', value: '"Cabin", sans-serif' },

            // Rounded and friendly
            { name: 'Quicksand', value: '"Quicksand", sans-serif' }
        ];
        this.initializeFontSelector();
    }

    initializeFontSelector() {
        // Create font selection container
        const fontGroup = document.createElement('div');
        fontGroup.className = 'style-group';

        // Add title
        const titleDiv = document.createElement('div');
        titleDiv.className = 'style-group-title';
        titleDiv.textContent = 'Font Family';
        fontGroup.appendChild(titleDiv);

        // Create select element with improved styling
        const fontSelect = document.createElement('select');
        fontSelect.className = 'font-select';
        fontSelect.id = 'fontSelect';

        // Add font options with visual preview
        this.fonts.forEach(font => {
            const option = document.createElement('option');
            option.value = font.value;
            option.textContent = font.name;
            option.style.fontFamily = font.value;
            option.style.fontSize = '16px';  // Ensure readable size in dropdown
            fontSelect.appendChild(option);
        });

        // Add change event listener
        fontSelect.addEventListener('change', () => {
            this.renderImages();
        });

        fontGroup.appendChild(fontSelect);

        // Find the style section content
        const styleSection = document.querySelector('#styleSection .section-content');
        if (styleSection) {
            // Insert font selector at the beginning of the style section
            const firstChild = styleSection.firstChild;
            if (firstChild) {
                styleSection.insertBefore(fontGroup, firstChild);
            } else {
                styleSection.appendChild(fontGroup);
            }
        }

        // Store reference to font selector
        this.DOM.fontSelect = fontSelect;
    }

    renderImages() {
        const textLines = this.getTextLines();
        if (!textLines.length) {
            alert("Please enter some text to add to the images.");
            return;
        }

        const repeatBackground = this.DOM.repeatBackgroundCheckbox.checked;
        const totalImages = repeatBackground ? textLines.length : this.state.images.length;

        this.DOM.canvasContainer.innerHTML = '';

        for (let i = 0; i < totalImages; i++) {
            const imageIndex = i % this.state.images.length;
            const container = this.createSingleImageContainer(imageIndex, i + 1, textLines);
            this.DOM.canvasContainer.appendChild(container);
        }

        this.addDownloadAllButton();
    }

    getTextLines() {
        const text = this.DOM.textInput.value;
        return text ? text.split('\n').filter(line => line.trim()) : [];
    }
    createPositionSelect(imageIndex) {
        const select = document.createElement('select');
        select.className = 'position-select';
        select.innerHTML = `
            <option value="top">Top</option>
            <option value="upper-middle">Upper Middle</option>
            <option value="middle">Middle</option>
            <option value="lower-middle">Lower Middle</option>
            <option value="bottom">Bottom</option>
        `;
        select.value = this.DOM.positionPicker.value;
        select.addEventListener('change', (e) => {
            const container = select.closest('.image-container');
            const canvas = container.querySelector('canvas');
            const textNumber = parseInt(container.querySelector('.image-label').textContent.split('Text ')[1]) - 1;
            this.renderSingleImage(
                canvas,
                imageIndex,
                this.getTextLines()[textNumber],
                e.target.value
            );
        });
        return select;
    }
    
    createSingleImageContainer(imageIndex, number, textLines) {
        const { img, file } = this.state.images[imageIndex];
        const { canvas, ctx } = this.createCanvas(img);
        const container = document.createElement('div');
        container.className = 'image-container';

        // Tạo div chứa label với style mới
        const label = document.createElement('div');
        label.className = 'image-label';
        label.style.overflow = 'hidden';
        label.style.textOverflow = 'ellipsis';
        label.style.whiteSpace = 'nowrap';
        label.style.marginBottom = '0.5rem';
        label.textContent = `${file.name} - Text ${number}`;

        // Tạo div riêng cho position select
        const positionControl = document.createElement('div');
        positionControl.style.marginBottom = '0.75rem';
        const positionSelect = this.createPositionSelect(imageIndex);
        positionControl.appendChild(positionSelect);

        this.renderSingleImage(canvas, imageIndex, textLines[number - 1], positionSelect.value);
        const downloadBtn = this.createDownloadButton(canvas, file.name);

        container.appendChild(label);
        container.appendChild(positionControl);
        container.appendChild(canvas);
        container.appendChild(downloadBtn);

        return container;
    }


    createCanvas(img) {
        const scaleFactor = this.state.minWidth / img.width;
        const canvas = document.createElement('canvas');
        canvas.width = this.state.minWidth;
        canvas.height = img.height * scaleFactor;
        return { canvas, ctx: canvas.getContext('2d') };
    }

    renderSingleImage(canvas, imageIndex, text, position) {
        const ctx = canvas.getContext('2d');
        if (!text?.trim()) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(this.state.images[imageIndex].img, 0, 0, canvas.width, canvas.height);

        const textConfig = this.createTextConfig(canvas, text, position);
        this.renderTextLayers(ctx, textConfig);
        this.renderCredit(ctx, canvas);
    }

    createTextConfig(canvas, line, position) {
        const colonIndex = line.indexOf(':');
        let mainText, subtitle;

        if (colonIndex !== -1) {
            mainText = line.substring(0, colonIndex).trim();
            subtitle = line.substring(colonIndex + 1).trim();
        } else {
            mainText = line.trim();
            subtitle = '';
        }

        const baseFontSize = Math.min(canvas.width, canvas.height) * 0.05;
        const textPosition = position || this.DOM.positionPicker.value;
        let y;

        switch (textPosition) {
            case 'top': y = baseFontSize * 2; break;
            case 'upper-middle': y = canvas.height / 4; break;
            case 'middle': y = canvas.height / 2 - (baseFontSize); break;
            case 'lower-middle': y = (canvas.height * 3) / 4; break;
            case 'bottom': y = canvas.height - (baseFontSize * 3); break;
        }

        return {
            mainText,
            subtitle,
            baseFontSize,
            x: canvas.width / 2,
            y,
            canvas
        };
    }

    renderTextLayers(ctx, config) {
        const { mainText, subtitle, x, y: initialY } = config;
        let y = initialY;

        if (mainText) {
            y = this.renderMainText(ctx, mainText.trim(), x, y, config);
        }

        if (subtitle) {
            y = this.renderSubtitleText(ctx, subtitle.trim(), x, y, config);
        }
    }

    // Update renderMainText method to use selected font
    renderMainText(ctx, text, x, y, config) {
        const { baseFontSize, canvas } = config;
        const selectedFont = this.DOM.fontSelect.value;
        ctx.font = `bold ${baseFontSize * 1.5}px ${selectedFont}`;
        const lineHeight = baseFontSize * 2;
        y += lineHeight;

        const userLines = text.split('\\n').map(line => line.trim()).filter(line => line);

        ctx.fillStyle = this.DOM.colorPicker.value;
        ctx.lineWidth = baseFontSize * 0.2;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.96)';
        ctx.textAlign = 'center';

        userLines.forEach(line => {
            const maxWidth = canvas.width * 0.9;
            const words = line.split(' ');
            let currentLine = '';

            words.forEach(word => {
                const testLine = currentLine + word + ' ';
                const metrics = ctx.measureText(testLine);

                if (metrics.width > maxWidth && currentLine !== '') {
                    ctx.strokeText(currentLine.trim(), x, y);
                    ctx.fillText(currentLine.trim(), x, y);
                    y += lineHeight * 1.2;
                    currentLine = word + ' ';
                } else {
                    currentLine = testLine;
                }
            });

            if (currentLine.trim() !== '') {
                ctx.strokeText(currentLine.trim(), x, y);
                ctx.fillText(currentLine.trim(), x, y);
                y += lineHeight * 1.2;
            }
        });

        return y + baseFontSize * 1.5;
    }

    // Update renderSubtitleText method to use selected font
    renderSubtitleText(ctx, text, x, y, config) {
        const { baseFontSize, canvas } = config;
        const selectedFont = this.DOM.fontSelect.value;
        ctx.font = `bold ${baseFontSize}px ${selectedFont}`;

        const userLines = text.split('\\n').map(line => line.trim()).filter(line => line);
        const allWrappedLines = [];

        userLines.forEach(line => {
            const wrappedLines = utils.wrapText(ctx, line, canvas.width * 0.85);
            allWrappedLines.push(...wrappedLines);
        });

        if (this.DOM.subtitleBgCheckbox.checked) {
            const metrics = utils.calculateTextMetrics(ctx, allWrappedLines, utils.calculatePadding(baseFontSize), baseFontSize);
            const padding = utils.calculatePadding(baseFontSize);
            const bgColor = utils.getRGBAColor(this.DOM.bgColorPicker.value, this.DOM.bgOpacity.value);

            utils.drawRoundedRect(ctx, {
                x: x - (metrics.maxWidth / 2) - padding.horizontal,
                y: y - baseFontSize - (padding.vertical / 2),
                width: metrics.maxWidth + (padding.horizontal * 2),
                height: metrics.totalHeight + padding.vertical * 2,
                radius: baseFontSize * 0.3
            }, bgColor);
        }

        ctx.fillStyle = this.DOM.subColorPicker.value;
        ctx.lineWidth = baseFontSize * 0.1;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.96)';
        ctx.textAlign = 'center';

        allWrappedLines.forEach(line => {
            ctx.strokeText(line.trim(), x, y);
            ctx.fillText(line.trim(), x, y);
            y += baseFontSize * 1.5;
        });

        return y;
    }

    renderCredit(ctx, canvas) {
        if (!this.DOM.creditInput) return;
        const credit = this.DOM.creditInput.value;
        if (!credit) return;

        const creditFontSize = Math.min(canvas.width, canvas.height) * 0.04;
        ctx.font = `bold ${creditFontSize}px "Segoe UI Historic", "Segoe UI", Helvetica, Arial, sans-serif`;
        ctx.fillStyle = this.DOM.subColorPicker.value;
        ctx.textAlign = 'right';
        ctx.lineWidth = creditFontSize * 0.1;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.96)';

        const padding = creditFontSize;
        ctx.strokeText(credit, canvas.width - padding, canvas.height - padding);
        ctx.fillText(credit, canvas.width - padding, canvas.height - padding);
    }

    createDownloadButton(canvas, fileName) {
        const btn = document.createElement('button');
        btn.textContent = 'Download';
        btn.className = 'download-button';
        btn.addEventListener('click', () => this.downloadImage(canvas, fileName));
        return btn;
    }

    downloadImage(canvas, fileName) {
        try {
            canvas.toBlob(blob => {
                if (!blob) {
                    throw new Error('Failed to generate image blob');
                }
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `edited_${fileName}`;
                link.click();
                URL.revokeObjectURL(link.href);
            }, 'image/png');
        } catch (error) {
            utils.handleError(error, 'Error downloading image');
        }
    }

    addDownloadAllButton() {
        if (this.state.images.length > 0) {
            const btn = document.createElement('button');
            btn.textContent = 'Download All Images';
            btn.className = 'download-all-button';
            btn.addEventListener('click', () => this.downloadAllImagesZip());
            this.DOM.canvasContainer.appendChild(btn);
        }
    }

    // Optimized downloadAllImagesZip function maintaining PNG format
    async downloadAllImagesZip() {
        const downloadButton = document.querySelector('.download-all-button');
        if (!downloadButton) {
            utils.handleError(new Error('Download button not found'));
            return;
        }
        if (downloadButton.classList.contains('loading')) return;

        try {
            downloadButton.classList.add('loading');
            this.updateDownloadButtonToLoading(downloadButton);

            const zip = new JSZip();
            const canvases = this.DOM.canvasContainer.getElementsByTagName('canvas');
            const totalImages = canvases.length;

            // Process images sequentially in chunks to avoid memory overload
            const chunkSize = 3; // Process 3 images at a time

            for (let i = 0; i < totalImages; i += chunkSize) {
                const chunk = Array.from(canvases).slice(i, Math.min(i + chunkSize, totalImages));

                // Process chunk with controlled concurrency
                await this.processImageChunk(chunk, zip, i);

                // Update progress
                const progress = Math.min(100, ((i + chunkSize) / totalImages) * 100);
                this.updateDownloadProgress(downloadButton, progress);

                // Small delay to allow browser to handle other tasks
                await new Promise(resolve => setTimeout(resolve, 10));
            }

            // Generate zip with optimized settings
            const content = await zip.generateAsync({
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: {
                    level: 9 // Maximum compression for PNG files
                },
                streamFiles: true // Stream files to reduce memory usage
            });

            this.downloadZipFile(content);
        } catch (error) {
            utils.handleError(error, 'Error creating zip file');
        } finally {
            this.updateDownloadButtonToNormal(downloadButton);
        }
    }

    // Process a chunk of images
    async processImageChunk(canvases, zip, startIndex) {
        const promises = canvases.map((canvas, index) => {
            return new Promise((resolve, reject) => {
                // Use requestAnimationFrame to avoid blocking UI
                requestAnimationFrame(() => {
                    try {
                        canvas.toBlob(blob => {
                            if (blob) {
                                const imageIndex = startIndex + index;
                                zip.file(`edited_image_${imageIndex + 1}.png`, blob, {
                                    binary: true,
                                    compression: 'STORE' // Store without compression in zip
                                });
                                resolve();
                            } else {
                                reject(new Error('Failed to create blob'));
                            }
                        }, 'image/png');
                    } catch (error) {
                        reject(error);
                    }
                });
            });
        });

        return Promise.all(promises);
    }

    // Enhanced progress update with better UI feedback
    updateDownloadProgress(button, progress) {
        const progressBar = `
        <div class="download-progress">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10" stroke-opacity="0.3"/>
                <circle cx="12" cy="12" r="10" 
                        stroke-dasharray="${2 * Math.PI * 10}" 
                        stroke-dashoffset="${2 * Math.PI * 10 * (1 - progress / 100)}"
                        transform="rotate(-90 12 12)"/>
            </svg>
            <span>Processing... ${Math.round(progress)}%</span>
        </div>
    `;
        button.innerHTML = progressBar;
    }

    // Alternative implementation using Web Workers for heavy processing
    async downloadAllImagesZipWithWorker() {
        const downloadButton = document.querySelector('.download-all-button');
        if (!downloadButton) {
            utils.handleError(new Error('Download button not found'));
            return;
        }
        if (downloadButton.classList.contains('loading')) return;

        try {
            downloadButton.classList.add('loading');
            this.updateDownloadButtonToLoading(downloadButton);

            const canvases = this.DOM.canvasContainer.getElementsByTagName('canvas');
            const zip = new JSZip();

            // Create offscreen canvases for better performance
            const offscreenCanvases = await Promise.all(
                Array.from(canvases).map(async (canvas) => {
                    if (canvas.transferControlToOffscreen) {
                        // Use OffscreenCanvas if available (Chrome 69+)
                        const offscreen = canvas.transferControlToOffscreen();
                        return offscreen;
                    } else {
                        // Fallback to regular canvas
                        return canvas;
                    }
                })
            );

            // Process with optimal batching
            const batchSize = navigator.hardwareConcurrency || 4; // Use CPU cores

            for (let i = 0; i < offscreenCanvases.length; i += batchSize) {
                const batch = offscreenCanvases.slice(i, i + batchSize);

                await Promise.all(batch.map((canvas, index) =>
                    this.convertCanvasToPNG(canvas, zip, i + index)
                ));

                // Update progress
                const progress = ((i + batchSize) / offscreenCanvases.length) * 100;
                this.updateDownloadProgress(downloadButton, Math.min(100, progress));
            }

            const content = await zip.generateAsync({
                type: 'blob',
                compression: 'DEFLATE',
                compressionOptions: { level: 9 }
            });

            this.downloadZipFile(content);
        } catch (error) {
            utils.handleError(error, 'Error creating zip file');
        } finally {
            this.updateDownloadButtonToNormal(downloadButton);
        }
    }

    // Optimized canvas to PNG conversion
    convertCanvasToPNG(canvas, zip, index) {
        return new Promise((resolve, reject) => {
            // Use createImageBitmap for better performance if available
            if (typeof createImageBitmap !== 'undefined' && canvas.getContext) {
                const ctx = canvas.getContext('2d');
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                createImageBitmap(imageData).then(bitmap => {
                    // Create temporary canvas for bitmap
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = canvas.width;
                    tempCanvas.height = canvas.height;
                    const tempCtx = tempCanvas.getContext('2d');
                    tempCtx.drawImage(bitmap, 0, 0);

                    tempCanvas.toBlob(blob => {
                        zip.file(`edited_image_${index + 1}.png`, blob);
                        bitmap.close(); // Clean up
                        resolve();
                    }, 'image/png');
                }).catch(reject);
            } else {
                // Fallback to regular toBlob
                canvas.toBlob(blob => {
                    zip.file(`edited_image_${index + 1}.png`, blob);
                    resolve();
                }, 'image/png');
            }
        });
    }

    // CSS for progress indicator should be added to preview.css file

    updateDownloadButtonToLoading(button) {
        button.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83"/>
            </svg>
            <span>Processing...</span>
        `;
    }

    updateDownloadButtonToNormal(button) {
        button.classList.remove('loading');
        button.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/>
                <path d="M12 12v9"/>
                <path d="m8 17 4 4 4-4"/>
            </svg>
            Download All Images
        `;
    }

    downloadZipFile(content) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = 'all_edited_images.zip';
        link.click();
        URL.revokeObjectURL(link.href);
    }
}