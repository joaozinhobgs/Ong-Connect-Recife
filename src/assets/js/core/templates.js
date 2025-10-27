// ===== SISTEMA DE TEMPLATES DINÂMICOS =====
class TemplateEngine {
    constructor() {
        this.templates = new Map();
        this.cache = new Map();
    }

    // Registrar um template
    register(name, templateFn) {
        this.templates.set(name, templateFn);
    }

    // Renderizar um template
    render(templateName, data = {}) {
        const templateFn = this.templates.get(templateName);
        
        if (!templateFn) {
            console.error(`Template "${templateName}" não encontrado`);
            return '';
        }

        try {
            return templateFn(data);
        } catch (error) {
            console.error(`Erro ao renderizar template "${templateName}":`, error);
            return '';
        }
    }

    // Renderizar lista de itens
    renderList(templateName, items = []) {
        return items.map(item => this.render(templateName, item)).join('');
    }

    // Carregar template de arquivo externo (simulação)
    async loadExternalTemplate(url) {
        if (this.cache.has(url)) {
            return this.cache.get(url);
        }

        try {
            // Em uma aplicação real, isso faria fetch para o servidor
            const response = await fetch(url);
            const template = await response.text();
            this.cache.set(url, template);
            return template;
        } catch (error) {
            console.error('Erro ao carregar template externo:', error);
            return '';
        }
    }
}

// ===== TEMPLATES REGISTRADOS =====
function registerTemplates() {
    const templates = window.ONGConnect.templates;

    // Template de Projeto
    templates.register('project-card', (project) => `
        <div class="projeto-card" data-project-id="${project.id}">
            <div class="projeto-imagem">
                <img src="${project.image}" alt="${project.title}" loading="lazy">
            </div>
            <div class="projeto-conteudo">
                <h3>${project.title}</h3>
                <p>${project.description}</p>
                <ul class="projeto-info">
                    <li>📍 <strong>Local:</strong> ${project.location}</li>
                    <li>📅 <strong>Quando:</strong> ${project.schedule}</li>
                    <li>👥 <strong>Vagas:</strong> ${project.vacancies} voluntários</li>
                    <li>🎯 <strong>Impacto:</strong> ${project.impact}</li>
                </ul>
                <div class="tags">
                    ${project.tags.map(tag => `<span class="tag tag-${tag.type}">${tag.name}</span>`).join('')}
                </div>
                <button class="btn btn-primary" onclick="window.ONGConnect.projects.selectProject(${project.id})">
                    Quero Participar
                </button>
            </div>
        </div>
    `);

    // Template de Campo de Formulário
    templates.register('form-field', (field) => `
        <div class="form-group" data-field="${field.name}">
            <label for="${field.name}">
                ${field.label}
                ${field.required ? '<span class="required">*</span>' : ''}
            </label>
            ${this.renderFieldInput(field)}
            <div class="field-feedback" data-feedback="${field.name}"></div>
        </div>
    `);

    // Template de Feedback
    templates.register('feedback-toast', (feedback) => `
        <div class="toast toast-${feedback.type}">
            <div class="toast-icon">${this.getFeedbackIcon(feedback.type)}</div>
            <div class="toast-content">
                <div class="toast-title">${feedback.title}</div>
                <div class="toast-message">${feedback.message}</div>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        </div>
    `);
}

// Funções auxiliares para templates
TemplateEngine.prototype.renderFieldInput = function(field) {
    switch(field.type) {
        case 'select':
            return `
                <select id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>
                    <option value="">Selecione...</option>
                    ${field.options.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('')}
                </select>
            `;
        
        case 'textarea':
            return `
                <textarea id="${field.name}" name="${field.name}" 
                    placeholder="${field.placeholder || ''}"
                    ${field.required ? 'required' : ''}
                    rows="${field.rows || 4}">${field.value || ''}</textarea>
            `;
        
        case 'checkbox-group':
            return field.options.map(opt => `
                <label class="checkbox-label">
                    <input type="checkbox" name="${field.name}" value="${opt.value}">
                    <span class="checkmark"></span>
                    ${opt.label}
                </label>
            `).join('');
        
        default:
            return `
                <input type="${field.type}" 
                       id="${field.name}" 
                       name="${field.name}"
                       placeholder="${field.placeholder || ''}"
                       value="${field.value || ''}"
                       ${field.required ? 'required' : ''}>
            `;
    }
};

TemplateEngine.prototype.getFeedbackIcon = function(type) {
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️'
    };
    return icons[type] || icons.info;
};