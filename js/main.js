import { ControlPanel } from './controlPanel.js';
import { PreviewPanel } from './previewPanel.js';
import { MobileTabs } from './mobile.js';
import { utils } from './utils.js';

export class ImageTextApp {
    constructor() {
        this.state = {
            imageFiles: [],
            images: [],
            minWidth: Infinity
        };

        this.DOM = {
            init: () => {
                this.DOM.imageLoader = document.getElementById('imageLoader');
                this.DOM.canvasContainer = document.getElementById('canvasContainer');
                this.DOM.colorPicker = document.getElementById('colorPicker');
                this.DOM.subColorPicker = document.getElementById('subColorPicker');
                this.DOM.positionPicker = document.getElementById('positionPicker');
                this.DOM.subtitleBgCheckbox = document.getElementById('subtitleBgCheckbox');
                this.DOM.bgColorPicker = document.getElementById('bgColorPicker');
                this.DOM.bgOpacity = document.getElementById('bgOpacity');
                this.DOM.repeatBackgroundCheckbox = document.getElementById('repeatBackgroundCheckbox');
                this.DOM.uploadArea = document.getElementById('uploadArea');
                this.DOM.textInput = document.getElementById('textInput');
                this.DOM.creditInput = document.getElementById('creditInput');
                this.DOM.addTextButton = document.getElementById('addTextButton');

                const missingElements = Object.entries(this.DOM)
                    .filter(([key, value]) => !value && key !== 'init');
                if (missingElements.length > 0) {
                    console.error('Missing DOM elements:', missingElements.map(([key]) => key));
                    throw new Error('Some DOM elements could not be found');
                }
            }
        };
    }

    async initialize() {
        try {
            this.DOM.init();

            // Initialize components
            this.controlPanel = new ControlPanel(this.DOM, this.state);
            this.previewPanel = new PreviewPanel(this.DOM, this.state);
            this.mobileTabs = new MobileTabs();

            // Set default values
            this.setDefaultValues();

            // Initialize mobile support if needed
            if (window.innerWidth <= 768) {
                this.mobileTabs.initialize();
            }

            // Setup global resize handler
            this.setupResizeHandler();

            // Make renderImages globally available
            window.addTextToImages = () => this.previewPanel.renderImages();

        } catch (error) {
            utils.handleError(error, 'Error initializing application');
        }
    }

    setDefaultValues() {
        this.DOM.colorPicker.value = '#FFFFFF';
        this.DOM.subColorPicker.value = '#FFFFFF';
        this.DOM.bgColorPicker.value = '#000000';
        this.DOM.bgOpacity.value = '28';
    }

    setupResizeHandler() {
        window.addEventListener('resize', () => {
            try {
                if (window.innerWidth <= 768) {
                    if (!document.querySelector('.mobile-tabs')) {
                        this.mobileTabs.initialize();
                    }
                }
            } catch (error) {
                utils.handleError(error, 'Error during resize');
            }
        });
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new ImageTextApp();
    app.initialize();
});