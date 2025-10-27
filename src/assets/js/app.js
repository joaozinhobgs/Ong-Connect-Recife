// ===== APLICAÇÃO PRINCIPAL - ONG CONNECT RECIFE =====
class ONGConnectApp {
    constructor() {
        this.router = new Router();
        this.storage = new StorageManager();
        this.templates = new TemplateEngine();
        this.forms = new FormManager();
        this.feedback = new FeedbackSystem();
        this.projects = new ProjectManager();
        
        this.init();
    }

    init() {
        // Inicializar módulos
        this.router.init();
        this.forms.init();
        this.feedback.init();
        this.projects.init();
        
        // Configurar eventos globais
        this.setupGlobalEvents();
        
        console.log('🚀 ONG Connect Recife inicializada!');
    }

    setupGlobalEvents() {
        // Evento para links SPA
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-spa-link]');
            if (link) {
                e.preventDefault();
                this.router.navigate(link.getAttribute('href'));
            }
        });

        // Evento para voltar/avançar no navegador
        window.addEventListener('popstate', () => {
            this.router.handlePopState();
        });
    }
}

// ===== INICIALIZAÇÃO DA APLICAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    window.ONGConnect = new ONGConnectApp();
});