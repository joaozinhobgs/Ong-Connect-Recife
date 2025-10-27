// ===== SISTEMA DE SINGLE PAGE APPLICATION (SPA) =====
class Router {
    constructor() {
        this.routes = {
            '/': 'home',
            '/index.html': 'home',
            '/projetos': 'projetos',
            '/projetos.html': 'projetos',
            '/cadastro': 'cadastro',
            '/cadastro.html': 'cadastro'
        };
        
        this.currentPage = null;
        this.contentElement = document.getElementById('main-content');
    }

    init() {
        // Carregar página inicial baseada na URL atual
        this.navigate(window.location.pathname, false);
    }

    async navigate(path, pushState = true) {
        const route = this.routes[path] || 'home';
        
        // Atualizar histórico se necessário
        if (pushState) {
            history.pushState({ route }, '', path);
        }

        // Carregar e exibir a página
        await this.loadPage(route);
        
        // Atualizar navegação ativa
        this.updateActiveNavigation(path);
    }

    async loadPage(page) {
        try {
            // Mostrar loading
            this.showLoading();
            
            // Buscar template da página
            const template = await this.getPageTemplate(page);
            
            // Renderizar conteúdo
            this.renderContent(template);
            
            // Executar scripts específicos da página
            this.executePageScripts(page);
            
            // Rolar para o topo
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
        } catch (error) {
            console.error('Erro ao carregar página:', error);
            this.showErrorPage();
        }
    }

    async getPageTemplate(page) {
        // Em uma aplicação real, isso buscaria de um servidor
        // Por enquanto, usamos templates embutidos
        const templates = {
            home: this.getHomeTemplate(),
            projetos: this.getProjectsTemplate(),
            cadastro: this.getCadastroTemplate()
        };
        
        return templates[page] || this.getHomeTemplate();
    }

    renderContent(template) {
        if (this.contentElement) {
            this.contentElement.innerHTML = template;
        } else {
            // Fallback para não-SPA
            document.body.innerHTML = template;
        }
    }

    executePageScripts(page) {
        switch(page) {
            case 'cadastro':
                window.ONGConnect.forms.initFormValidation();
                break;
            case 'projetos':
                window.ONGConnect.projects.loadProjects();
                break;
        }
    }

    handlePopState() {
        this.navigate(window.location.pathname, false);
    }

    updateActiveNavigation(path) {
        // Remover classe active de todos os links
        document.querySelectorAll('[data-spa-link]').forEach(link => {
            link.classList.remove('active');
        });
        
        // Adicionar classe active ao link correspondente
        const activeLink = document.querySelector(`[data-spa-link][href="${path}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }
    }

    showLoading() {
        // Implementar overlay de loading
        const loadingEl = document.createElement('div');
        loadingEl.className = 'page-loading';
        loadingEl.innerHTML = `
            <div class="loading-spinner"></div>
            <p>Carregando...</p>
        `;
        document.body.appendChild(loadingEl);
        
        setTimeout(() => {
            loadingEl.remove();
        }, 500);
    }

    showErrorPage() {
        const errorTemplate = `
            <div class="error-page">
                <h1>😕 Página não encontrada</h1>
                <p>A página que você está tentando acessar não existe.</p>
                <button onclick="window.ONGConnect.router.navigate('/')" class="btn btn-primary">
                    Voltar para Home
                </button>
            </div>
        `;
        this.renderContent(errorTemplate);
    }

    // ===== TEMPLATES EMBUTIDOS =====
    getHomeTemplate() {
        return `
            <section class="hero">
                <div class="container">
                    <div class="hero-content">
                        <h1>Transformando Vidas no Coração do Recife</h1>
                        <p>Junte-se a nós para criar um impacto real na comunidade. Sua ajuda faz a diferença!</p>
                        <div class="hero-buttons">
                            <a href="/cadastro" data-spa-link class="btn btn-primary">Quero Ajudar</a>
                            <a href="/projetos" data-spa-link class="btn btn-secondary">Ver Projetos</a>
                        </div>
                    </div>
                    <div class="hero-image">
                        <img src="assets/images/hero.jpg" alt="Comunidade do Recife unida">
                    </div>
                </div>
            </section>

            <section class="sobre">
                <div class="container">
                    <h2>Sobre a ONG Connect Recife</h2>
                    <div class="sobre-grid">
                        <div class="sobre-card">
                            <h3>📍 Nossa Atuação</h3>
                            <p>Atuamos nas comunidades do Coque, Brasília Teimosa, Santo Amaro e outras regiões carentes do Recife.</p>
                        </div>
                        <div class="sobre-card">
                            <h3>🎯 Nossa Missão</h3>
                            <p>Conectar pessoas dispostas a ajudar com projetos que transformam realidades sociais.</p>
                        </div>
                        <div class="sobre-card">
                            <h3>🤝 Transparência</h3>
                            <p>100% dos recursos são aplicados diretamente nos projetos. Prestamos contas mensalmente.</p>
                        </div>
                    </div>
                </div>
            </section>
        `;
    }

    getProjectsTemplate() {
        return `
            <section class="page-header">
                <div class="container">
                    <h1>Nossos Projetos no Recife</h1>
                    <p>Conheça nossas iniciativas e descubra como você pode fazer a diferença</p>
                </div>
            </section>

            <section class="projetos">
                <div class="container">
                    <div id="projects-container">
                        <!-- Projetos serão carregados dinamicamente -->
                        <div class="loading-projects">Carregando projetos...</div>
                    </div>
                </div>
            </section>

            <section class="doacoes">
                <div class="container">
                    <h2>💝 Faça uma Doação</h2>
                    <div class="doacao-opcoes">
                        <!-- Conteúdo de doações -->
                    </div>
                </div>
            </section>
        `;
    }

    getCadastroTemplate() {
        return `
            <section class="cadastro-header">
                <div class="container">
                    <h1>Junte-se à Nossa Causa</h1>
                    <p>Preencha o formulário abaixo para se cadastrar como voluntário ou doador</p>
                </div>
            </section>

            <section class="cadastro-form">
                <div class="container">
                    <form id="formCadastro" class="form" novalidate>
                        <!-- Formulário será carregado dinamicamente -->
                        <div class="loading-form">Carregando formulário...</div>
                    </form>
                </div>
            </section>
        `;
    }
}