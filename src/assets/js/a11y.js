// ===== SISTEMA DE ACESSIBILIDADE =====
class AccessibilitySystem {
    constructor() {
        this.isHighContrast = false;
        this.isReducedMotion = false;
        this.currentFocusIndex = 0;
        this.focusableElements = [];
    }

    init() {
        this.detectPreferences();
        this.setupAccessibilityFeatures();
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
    }

    detectPreferences() {
        // Detectar preferência de alto contraste
        const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
        this.isHighContrast = highContrastQuery.matches;
        
        // Detectar preferência de movimento reduzido
        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.isReducedMotion = reducedMotionQuery.matches;

        // Aplicar preferências detectadas
        if (this.isHighContrast) {
            this.enableHighContrast();
        }
        
        if (this.isReducedMotion) {
            this.enableReducedMotion();
        }

        // Observar mudanças nas preferências
        highContrastQuery.addEventListener('change', (e) => {
            this.isHighContrast = e.matches;
            e.matches ? this.enableHighContrast() : this.disableHighContrast();
        });

        reducedMotionQuery.addEventListener('change', (e) => {
            this.isReducedMotion = e.matches;
            e.matches ? this.enableReducedMotion() : this.disableReducedMotion();
        });
    }

    setupAccessibilityFeatures() {
        // Adicionar skip link
        this.addSkipLink();
        
        // Configurar landmarks ARIA
        this.setupAriaLandmarks();
        
        // Configurar roles e propriedades ARIA
        this.setupAriaRoles();
        
        // Configurar modo de alto contraste
        this.setupContrastToggle();
    }

    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            // Navegação por tab
            if (e.key === 'Tab') {
                this.handleTabNavigation(e);
            }
            
            // Navegação por teclas de seta em componentes específicos
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                this.handleArrowNavigation(e);
            }
            
            // Atalhos de teclado
            if (e.ctrlKey || e.metaKey) {
                this.handleKeyboardShortcuts(e);
            }
        });

        // Focar no conteúdo principal após skip link
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('skip-link')) {
                e.preventDefault();
                const mainContent = document.querySelector('main');
                if (mainContent) {
                    mainContent.setAttribute('tabindex', '-1');
                    mainContent.focus();
                }
            }
        });
    }

    setupScreenReaderSupport() {
        // Anúncios para leitores de tela
        this.setupLiveRegions();
        
        // Estados dinâmicos para componentes
        this.setupAriaStates();
        
        // Textos alternativos dinâmicos
        this.setupDynamicAltText();
    }

    // ===== IMPLEMENTAÇÕES ESPECÍFICAS =====
    addSkipLink() {
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link sr-only';
        skipLink.textContent = 'Pular para o conteúdo principal';
        document.body.insertBefore(skipLink, document.body.firstChild);
    }

    setupAriaLandmarks() {
        const main = document.querySelector('main');
        if (main && !main.getAttribute('role')) {
            main.setAttribute('role', 'main');
        }

        const nav = document.querySelector('nav');
        if (nav && !nav.getAttribute('role')) {
            nav.setAttribute('role', 'navigation');
            nav.setAttribute('aria-label', 'Navegação principal');
        }

        // Adicionar banner role ao header
        const header = document.querySelector('header');
        if (header && !header.getAttribute('role')) {
            header.setAttribute('role', 'banner');
        }

        // Adicionar contentinfo ao footer
        const footer = document.querySelector('footer');
        if (footer && !footer.getAttribute('role')) {
            footer.setAttribute('role', 'contentinfo');
        }
    }

    setupAriaRoles() {
        // Botões
        document.querySelectorAll('button').forEach(button => {
            if (!button.getAttribute('role')) {
                button.setAttribute('role', 'button');
            }
        });

        // Links que funcionam como botões
        document.querySelectorAll('a[role="button"]').forEach(link => {
            link.setAttribute('tabindex', '0');
            link.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    link.click();
                }
            });
        });

        // Alertas e notificações
        document.querySelectorAll('.toast').forEach(toast => {
            toast.setAttribute('role', 'alert');
            toast.setAttribute('aria-live', 'assertive');
        });
    }

    setupContrastToggle() {
        const contrastToggle = document.createElement('button');
        contrastToggle.className = 'contrast-toggle';
        contrastToggle.innerHTML = '🎨';
        contrastToggle.setAttribute('aria-label', 'Alternar alto contraste');
        contrastToggle.setAttribute('title', 'Alto contraste');
        
        contrastToggle.addEventListener('click', () => {
            this.toggleHighContrast();
        });

        // Adicionar ao header
        const header = document.querySelector('header');
        if (header) {
            header.appendChild(contrastToggle);
        }
    }

    handleTabNavigation(e) {
        document.body.classList.add('keyboard-nav');
        
        // Resetar após interação com mouse
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        }, { once: true });
    }

    handleArrowNavigation(e) {
        const focused = document.activeElement;
        
        // Navegação em dropdowns
        if (focused.classList.contains('dropdown-toggle')) {
            e.preventDefault();
            this.navigateDropdown(focused, e.key);
        }
        
        // Navegação em sliders/carrosséis
        if (focused.classList.contains('carousel-item')) {
            e.preventDefault();
            this.navigateCarousel(focused, e.key);
        }
    }

    handleKeyboardShortcuts(e) {
        switch(e.key) {
            case '1':
                e.preventDefault();
                this.focusMainContent();
                break;
            case '2':
                e.preventDefault();
                this.focusNavigation();
                break;
            case '3':
                e.preventDefault();
                this.focusSearch();
                break;
            case '0':
                e.preventDefault();
                this.showAccessibilityHelp();
                break;
        }
    }

    setupLiveRegions() {
        // Criar região live para anúncios dinâmicos
        const liveRegion = document.createElement('div');
        liveRegion.id = 'a11y-live-region';
        liveRegion.setAttribute('aria-live', 'polite');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        document.body.appendChild(liveRegion);
    }

    setupAriaStates() {
        // Estados para formulários
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', () => {
                this.announceToScreenReader('Formulário enviado com sucesso');
            });
        });

        // Estados para modais
        document.querySelectorAll('[data-modal]').forEach(modalTrigger => {
            modalTrigger.addEventListener('click', () => {
                const modal = document.getElementById(modalTrigger.dataset.modal);
                if (modal) {
                    modal.setAttribute('aria-hidden', 'false');
                    this.trapFocus(modal);
                }
            });
        });
    }

    setupDynamicAltText() {
        // Atualizar alt text dinamicamente baseado no contexto
        document.querySelectorAll('img[data-dynamic-alt]').forEach(img => {
            const context = img.closest('.card, .project, .hero')?.getAttribute('aria-label');
            if (context) {
                img.alt = `${img.alt} - ${context}`;
            }
        });
    }

    // ===== MÉTODOS DE CONTROLE =====
    enableHighContrast() {
        document.documentElement.classList.add('high-contrast');
        this.announceToScreenReader('Modo de alto contraste ativado');
    }

    disableHighContrast() {
        document.documentElement.classList.remove('high-contrast');
        this.announceToScreenReader('Modo de alto contraste desativado');
    }

    enableReducedMotion() {
        document.documentElement.classList.add('reduced-motion');
    }

    disableReducedMotion() {
        document.documentElement.classList.remove('reduced-motion');
    }

    toggleHighContrast() {
        this.isHighContrast = !this.isHighContrast;
        this.isHighContrast ? this.enableHighContrast() : this.disableHighContrast();
        
        // Salvar preferência
        localStorage.setItem('highContrast', this.isHighContrast);
    }

    // ===== UTILITÁRIOS =====
    announceToScreenReader(message) {
        const liveRegion = document.getElementById('a11y-live-region');
        if (liveRegion) {
            liveRegion.textContent = message;
            
            // Limpar após anunciar
            setTimeout(() => {
                liveRegion.textContent = '';
            }, 1000);
        }
    }

    trapFocus(element) {
        const focusableElements = element.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        element.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }

            if (e.key === 'Escape') {
                element.setAttribute('aria-hidden', 'true');
                element.querySelector('[data-modal-close]')?.focus();
            }
        });

        firstElement.focus();
    }

    focusMainContent() {
        const main = document.querySelector('main');
        if (main) {
            main.focus();
        }
    }

    focusNavigation() {
        const nav = document.querySelector('nav');
        if (nav) {
            const firstLink = nav.querySelector('a');
            firstLink?.focus();
        }
    }

    focusSearch() {
        const search = document.querySelector('[role="search"] input');
        search?.focus();
    }

    showAccessibilityHelp() {
        const helpModal = document.createElement('div');
        helpModal.className = 'modal';
        helpModal.innerHTML = `
            <div class="modal-content">
                <h2>Atalhos de Teclado</h2>
                <ul>
                    <li><kbd>Ctrl + 1</kbd> - Ir para conteúdo principal</li>
                    <li><kbd>Ctrl + 2</kbd> - Ir para navegação</li>
                    <li><kbd>Ctrl + 3</kbd> - Ir para busca</li>
                    <li><kbd>Ctrl + 0</kbd> - Mostrar esta ajuda</li>
                    <li><kbd>Tab</kbd> - Navegar entre elementos</li>
                    <li><kbd>Enter</kbd> - Ativar elemento</li>
                </ul>
                <button onclick="this.closest('.modal').remove()">Fechar</button>
            </div>
        `;
        document.body.appendChild(helpModal);
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    window.a11y = new AccessibilitySystem();
    window.a11y.init();
});

// ===== VALIDAÇÃO DE ACESSIBILIDADE =====
function validateAccessibility() {
    const issues = [];
    
    // Verificar contraste
    document.querySelectorAll('*').forEach(el => {
        const style = window.getComputedStyle(el);
        const color = style.color;
        const bgColor = style.backgroundColor;
        
        // Verificação simplificada de contraste
        if (this.getContrastRatio(color, bgColor) < 4.5) {
            issues.push(`Baixo contraste em: ${el.tagName}`);
        }
    });
    
    // Verificar labels em formulários
    document.querySelectorAll('input, select, textarea').forEach(input => {
        if (!input.labels || input.labels.length === 0) {
            issues.push(`Input sem label: ${input.name || input.id}`);
        }
    });
    
    // Verificar alt text em imagens
    document.querySelectorAll('img').forEach(img => {
        if (!img.alt && !img.getAttribute('aria-hidden')) {
            issues.push(`Imagem sem alt text: ${img.src}`);
        }
    });
    
    return issues;
}