export class MobileTabs {
    constructor() {
        this.controlPanel = document.querySelector('.control-panel');
        this.previewPanel = document.querySelector('.preview-panel');
        this.mainContent = document.querySelector('.main-content');
        this.tabButtons = null;
        this.initialized = false;
    }

    initialize() {
        if (this.initialized) return;

        this.createMobileTabs();
        this.setInitialState();
        this.setupEventListeners();
        this.setupResizeHandler();

        this.initialized = true;
    }

    createMobileTabs() {
        if (document.querySelector('.mobile-tabs')) return;

        const mobileTabsHTML = `
           <div class="mobile-tabs">
               <div class="tab-buttons">
                   <button class="tab-button active" data-panel="control">Edit</button>
                   <button class="tab-button" data-panel="preview">Preview</button>
               </div>
           </div>
       `;

        this.mainContent.insertAdjacentHTML('beforebegin', mobileTabsHTML);
        this.tabButtons = document.querySelectorAll('.tab-button');
    }

    setInitialState() {
        if (window.innerWidth <= 768) {
            this.controlPanel.classList.add('panel-active');
            this.controlPanel.classList.remove('panel-inactive');
            this.previewPanel.classList.add('panel-inactive');
            this.previewPanel.classList.remove('panel-active');

            if (this.tabButtons) {
                this.tabButtons.forEach(button => {
                    if (button.dataset.panel === 'control') {
                        button.classList.add('active');
                    } else {
                        button.classList.remove('active');
                    }
                });
            }
        } else {
            this.resetPanelsForDesktop();
        }
    }

    resetPanelsForDesktop() {
        // Remove mobile-specific classes
        this.controlPanel.classList.remove('panel-active', 'panel-inactive');
        this.previewPanel.classList.remove('panel-active', 'panel-inactive');

        // Reset display styles
        this.controlPanel.style.display = '';
        this.previewPanel.style.display = '';

        // Remove mobile tabs
        const mobileTabs = document.querySelector('.mobile-tabs');
        if (mobileTabs) {
            mobileTabs.remove();
        }

        this.initialized = false;
    }

    switchTab(targetPanel) {
        // Update button states
        this.tabButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.panel === targetPanel);
        });

        // Switch panels
        if (targetPanel === 'control') {
            this.controlPanel.classList.add('panel-active');
            this.controlPanel.classList.remove('panel-inactive');
            this.previewPanel.classList.add('panel-inactive');
            this.previewPanel.classList.remove('panel-active');
        } else {
            this.previewPanel.classList.add('panel-active');
            this.previewPanel.classList.remove('panel-inactive');
            this.controlPanel.classList.add('panel-inactive');
            this.controlPanel.classList.remove('panel-active');

            // Force render preview when switching to preview tab
            if (window.addTextToImages) {
                setTimeout(() => {
                    window.addTextToImages();
                }, 50);
            }
        }

        // Smooth scroll to top
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    setupEventListeners() {
        if (!this.tabButtons) return;

        // Tab switching
        this.tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(button.dataset.panel);
            });
        });

        // Handle Add Text button
        const addTextButton = document.querySelector('.primary-button');
        if (addTextButton) {
            addTextButton.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.innerWidth <= 768) {
                    // Switch to preview tab and trigger render
                    this.switchTab('preview');
                }
            });
        }
    }

    setupResizeHandler() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                if (window.innerWidth <= 768) {
                    if (!this.initialized) {
                        this.initialize();
                    }
                } else {
                    this.resetPanelsForDesktop();
                }
            }, 250);
        });
    }
}