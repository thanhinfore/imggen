import { utils } from './utils.js';

export class ControlPanel {
    constructor(DOM, state) {
        this.DOM = DOM;
        this.state = state;
        this.sections = {
            textContent: document.getElementById('textContentSection'),
            upload: document.getElementById('uploadSection'),
            style: document.getElementById('styleSection'),
            credit: document.getElementById('creditSection')
        };
        this.initialize();
    }

    initialize() {
        this.setupEventListeners();
        this.setupDragAndDrop();
        this.setupPanelActivation();
        this.loadSavedSettings();
        this.setupInsertTextButton();
    }

    saveSettings() {
        const settings = {
            // Style settings
            mainColor: this.DOM.colorPicker.value,
            subColor: this.DOM.subColorPicker.value,
            bgColor: this.DOM.bgColorPicker.value,
            bgOpacity: this.DOM.bgOpacity.value,
            position: this.DOM.positionPicker.value,
            subtitleBgEnabled: this.DOM.subtitleBgCheckbox.checked,
            repeatBackground: this.DOM.repeatBackgroundCheckbox.checked,

            // Credit settings
            credit: this.DOM.creditInput?.value || '',

            // UI state
            activeSections: {
                textContent: this.sections.textContent?.classList.contains('active'),
                upload: this.sections.upload?.classList.contains('active'),
                style: this.sections.style?.classList.contains('active'),
                credit: this.sections.credit?.classList.contains('active')
            },

            // Metadata
            lastSaved: new Date().toISOString(),
            version: '1.0'
        };

        try {
            localStorage.setItem('imageTextAppSettings', JSON.stringify(settings));
            console.log('Settings saved successfully:', settings);
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    }

    loadSavedSettings() {
        try {
            const savedSettings = localStorage.getItem('imageTextAppSettings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);

                // Apply style settings
                this.DOM.colorPicker.value = settings.mainColor || '#FFFFFF';
                this.DOM.subColorPicker.value = settings.subColor || '#FFFFFF';
                this.DOM.bgColorPicker.value = settings.bgColor || '#000000';
                this.DOM.bgOpacity.value = settings.bgOpacity || '28';
                this.DOM.positionPicker.value = settings.position || 'bottom';
                this.DOM.subtitleBgCheckbox.checked = settings.subtitleBgEnabled || false;
                this.DOM.repeatBackgroundCheckbox.checked = settings.repeatBackground || false;

                // Apply credit settings
                if (this.DOM.creditInput && settings.credit) {
                    this.DOM.creditInput.value = settings.credit;
                }

                // Apply UI state
                if (settings.activeSections) {
                    Object.entries(settings.activeSections).forEach(([section, isActive]) => {
                        if (this.sections[section]) {
                            if (isActive) {
                                this.sections[section].classList.add('active');
                            } else {
                                this.sections[section].classList.remove('active');
                            }
                        }
                    });
                }

                // Update UI based on loaded settings
                this.handleSubtitleBgChange();
                this.handleStyleChange();

                console.log('Settings loaded successfully');
            } else {
                console.log('No saved settings found, using defaults');
                this.setDefaultValues();
            }
        } catch (error) {
            console.error('Error loading saved settings:', error);
            this.setDefaultValues();
        }
    }

    setDefaultValues() {
        // Style defaults
        this.DOM.colorPicker.value = '#FFFFFF';
        this.DOM.subColorPicker.value = '#FFFFFF';
        this.DOM.bgColorPicker.value = '#000000';
        this.DOM.bgOpacity.value = '28';
        this.DOM.subtitleBgCheckbox.checked = false;
        this.DOM.repeatBackgroundCheckbox.checked = false;
        this.DOM.positionPicker.value = 'bottom';

        // Clear credit
        if (this.DOM.creditInput) {
            this.DOM.creditInput.value = '';
        }

        // Set initial state of background controls
        const bgColorControls = document.querySelector('.bg-color-controls');
        if (bgColorControls) {
            bgColorControls.style.display = 'none';
        }

        // Update UI
        this.handleStyleChange();
    }

    setupEventListeners() {
        // Text input events
        this.DOM.textInput.addEventListener('input', () => this.handleTextInput());

        // Image upload events
        this.DOM.imageLoader.addEventListener('change', (e) => this.handleImageUpload(e));

        // Style control events with debounced saving
        const debouncedSaveSettings = utils.debounce(() => this.saveSettings(), 500);

        const styleControls = [
            { element: this.DOM.bgColorPicker, events: ['input', 'change'] },
            { element: this.DOM.bgOpacity, events: ['input', 'change'] },
            { element: this.DOM.subtitleBgCheckbox, events: ['change'] },
            { element: this.DOM.repeatBackgroundCheckbox, events: ['change'] },
            { element: this.DOM.colorPicker, events: ['input', 'change'] },
            { element: this.DOM.subColorPicker, events: ['input', 'change'] },
            { element: this.DOM.positionPicker, events: ['change'] }
        ];

        styleControls.forEach(control => {
            control.events.forEach(event => {
                control.element.addEventListener(event, () => {
                    this.handleStyleChange();
                    debouncedSaveSettings();
                });
            });
        });

        // Special handling for subtitle background
        this.DOM.subtitleBgCheckbox.addEventListener('change', () => {
            this.handleSubtitleBgChange();
            debouncedSaveSettings();
        });

        // Credit input events
        if (this.DOM.creditInput) {
            this.DOM.creditInput.addEventListener('input', () => {
                this.handleStyleChange();
                debouncedSaveSettings();
            });
        }

        // Add Text button events
        if (this.DOM.addTextButton) {
            this.DOM.addTextButton.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.handleAddText()) {
                    this.saveSettings();
                }
            });
        }
    }

    handleTextInput() {
        const text = this.DOM.textInput.value.trim();
        this.updateSectionsVisibility(text);
        this.validateAndUpdateButton();
    }

    setupInsertTextButton() {
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'button-group';

        const footTextButton = document.createElement('button');
        footTextButton.id = 'insertTextButton';
        footTextButton.className = 'action-button action-button-primary';
        footTextButton.textContent = 'Add foot text';

        const softBreakButton = document.createElement('button');
        softBreakButton.id = 'softBreakButton';
        softBreakButton.className = 'action-button action-button-secondary';
        softBreakButton.textContent = 'Xuống dòng mềm';

        // Add click handler for foot text button
        footTextButton.addEventListener('click', () => {
            const currentText = this.DOM.textInput.value;
            const newText = currentText + (currentText ? '\n' : '') + '🍀\\nMỗi ảnh là một prompt: Nếu bạn muốn tìm hiểu sâu hơn về kiến thức trong bất kỳ tấm ảnh nào bên trên, hãy sao chép ảnh và thả vào ChatGPT để hỏi đáp trực tiếp. Đây chính là phương pháp học AI miễn phí hàng ngày mà chương trình Luyện AI xin dành tặng bạn!';
            this.DOM.textInput.value = newText;
            this.DOM.textInput.dispatchEvent(new Event('input'));
        });

        // Add click handler for soft break button
        softBreakButton.addEventListener('click', () => {
            const textArea = this.DOM.textInput;
            const start = textArea.selectionStart;
            const end = textArea.selectionEnd;
            const text = textArea.value;

            // Insert \n at cursor position
            const newText = text.substring(0, start) + '\\n' + text.substring(end);
            textArea.value = newText;

            // Move cursor after the inserted \n
            textArea.selectionStart = start + 2;
            textArea.selectionEnd = start + 2;

            // Focus back on textarea and trigger input event
            textArea.focus();
            textArea.dispatchEvent(new Event('input'));
        });

        // Add buttons to container
        buttonContainer.appendChild(footTextButton);
        buttonContainer.appendChild(softBreakButton);

        // Insert container after the text input
        this.DOM.textInput.parentNode.insertBefore(buttonContainer, this.DOM.textInput.nextSibling);
    }

    updateSectionsVisibility(text) {
        if (text) {
            this.sections.upload?.classList.add('active');
            if (this.state.images.length > 0) {
                this.sections.style?.classList.add('active');
                this.sections.credit?.classList.add('active');
            }
        } else {
            this.sections.upload?.classList.remove('active');
            this.sections.style?.classList.remove('active');
            this.sections.credit?.classList.remove('active');
        }
    }

    validateAndUpdateButton() {
        if (this.DOM.addTextButton) {
            const hasText = this.DOM.textInput.value.trim() !== '';
            const hasImages = this.state.images.length > 0;
            this.DOM.addTextButton.disabled = !(hasText && hasImages);
        }
    }

    handleImageUpload(event) {
        this.state.imageFiles = Array.from(event.target.files);
        this.processImages();
    }

    handleDrop(e) {
        const droppedFiles = Array.from(e.dataTransfer.files).filter(file =>
            file.type.startsWith('image/')
        );

        if (droppedFiles.length === 0) {
            alert('Please drop image files only.');
            return;
        }

        this.state.imageFiles = droppedFiles;
        this.processImages();
    }

    async processImages() {
        try {
            this.showLoadingState(true);
            this.state.minWidth = Infinity;
            this.state.images = [];

            const promises = this.state.imageFiles.map(file => this.loadSingleImage(file));
            const loadedImages = await Promise.all(promises);

            this.state.images = loadedImages;
            this.handleStyleChange();
            this.updateSectionsAfterImageLoad();
        } catch (error) {
            utils.handleError(error, 'Error processing images. Please try again.');
        } finally {
            this.showLoadingState(false);
        }
    }

    showLoadingState(isLoading) {
        const uploadArea = document.querySelector('.upload-area');
        if (uploadArea) {
            uploadArea.classList.toggle('loading', isLoading);
        }
    }

    loadSingleImage(file) {
        return new Promise((resolve, reject) => {
            if (!file.type.startsWith('image/')) {
                reject(new Error('Invalid file type. Please upload images only.'));
                return;
            }

            const reader = new FileReader();
            reader.onload = e => {
                const img = new Image();
                img.onload = () => {
                    this.state.minWidth = Math.min(this.state.minWidth, img.width);
                    resolve({ img, file });
                };
                img.onerror = () => reject(new Error(`Failed to load image: ${file.name}`));
                img.src = e.target.result;
            };
            reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`));
            reader.readAsDataURL(file);
        });
    }

    updateSectionsAfterImageLoad() {
        const hasText = this.DOM.textInput.value.trim() !== '';
        if (hasText) {
            this.sections.style?.classList.add('active');
            this.sections.credit?.classList.add('active');
            if (this.DOM.addTextButton) {
                this.DOM.addTextButton.disabled = false;
            }
        }
    }

    handleStyleChange() {
        window.addTextToImages?.();
    }

    handleSubtitleBgChange() {
        const bgColorControls = document.querySelector('.bg-color-controls');
        if (bgColorControls) {
            bgColorControls.style.display = this.DOM.subtitleBgCheckbox.checked ? 'grid' : 'none';
        }
        this.handleStyleChange();
    }

    handleAddText() {
        if (!this.validateInputs()) return false;
        this.handleStyleChange();
        return true;
    }

    validateInputs() {
        if (!this.DOM.textInput.value.trim()) {
            alert('Please enter some text to add to the images.');
            return false;
        }

        if (this.state.images.length === 0) {
            alert('Please upload at least one image.');
            return false;
        }

        return true;
    }

    setupDragAndDrop() {
        if (!this.DOM.uploadArea) return;

        const events = ['dragenter', 'dragover', 'dragleave', 'drop'];
        events.forEach(event => {
            this.DOM.uploadArea.addEventListener(event, utils.preventDefaults);
        });

        ['dragenter', 'dragover'].forEach(event => {
            this.DOM.uploadArea.addEventListener(event, () => {
                this.DOM.uploadArea.classList.add('drag-over');
            });
        });

        ['dragleave', 'drop'].forEach(event => {
            this.DOM.uploadArea.addEventListener(event, () => {
                this.DOM.uploadArea.classList.remove('drag-over');
            });
        });

        this.DOM.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
    }

    setupPanelActivation() {
        this.sections.textContent?.classList.add('active');

        const hasText = this.DOM.textInput.value.trim() !== '';
        if (hasText) {
            this.sections.upload?.classList.add('active');
            if (this.state.images.length > 0) {
                this.sections.style?.classList.add('active');
                this.sections.credit?.classList.add('active');
                if (this.DOM.addTextButton) {
                    this.DOM.addTextButton.disabled = false;
                }
            }
        }

        this.setupSectionObservers();
    }

    setupSectionObservers() {
        const uploadObserver = new MutationObserver(() => {
            if (this.state.images.length > 0) {
                const hasText = this.DOM.textInput.value.trim() !== '';
                if (hasText) {
                    this.sections.style?.classList.add('active');
                    this.sections.credit?.classList.add('active');
                    if (this.DOM.addTextButton) {
                        this.DOM.addTextButton.disabled = false;
                    }
                }
            }
        });

        if (this.sections.upload) {
            uploadObserver.observe(this.sections.upload, {
                childList: true,
                subtree: true
            });
        }
    }
}