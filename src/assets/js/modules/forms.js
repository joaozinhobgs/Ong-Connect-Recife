// ===== GERENCIADOR AVANÇADO DE FORMULÁRIOS =====
class FormManager {
    constructor() {
        this.forms = new Map();
        this.validation = new ValidationSystem();
        this.currentForm = null;
    }

    init() {
        this.setupGlobalFormEvents();
        this.loadSavedForms();
    }

    setupGlobalFormEvents() {
        // Auto-save em tempo real
        document.addEventListener('input', this.debounce((e) => {
            const form = e.target.closest('form');
            if (form) {
                this.autoSaveForm(form);
            }
        }, 1000));

        // Validação em tempo real
        document.addEventListener('blur', (e) => {
            if (e.target.matches('input, select, textarea')) {
                this.validateField(e.target);
            }
        }, true);

        // Submissão de formulários
        document.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleFormSubmit(e.target);
        });
    }

    initFormValidation() {
        const form = document.getElementById('formCadastro');
        if (!form) return;

        this.currentForm = form;
        this.setupFormSpecificEvents(form);
        this.applyInputMasks(form);
    }

    setupFormSpecificEvents(form) {
        // Validação de CEP com busca automática
        const cepField = form.querySelector('#cep');
        if (cepField) {
            cepField.addEventListener('blur', () => {
                if (this.validation.validateField('cep', cepField.value, [['cep']]).isValid) {
                    this.buscarEnderecoPorCEP(cepField.value.replace(/\D/g, ''));
                }
            });
        }

        // Contador de caracteres para textarea
        const mensagemField = form.querySelector('#mensagem');
        if (mensagemField) {
            mensagemField.addEventListener('input', (e) => {
                this.updateCharacterCount(e.target);
            });
        }

        // Validação de checkboxes
        const checkboxes = form.querySelectorAll('input[type="checkbox"][name="tipoAjuda"]');
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.validateCheckboxGroup('tipoAjuda');
            });
        });
    }

    async handleFormSubmit(form) {
        const submitButton = form.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;

        // Mostrar estado de loading
        this.setButtonLoading(submitButton, true);

        try {
            // Validar formulário
            const validationResult = this.validateForm(form);
            
            if (validationResult.isValid) {
                // Preparar dados
                const formData = this.getFormData(form);
                
                // Simular envio (em produção, seria fetch para API)
                await this.submitFormData(formData);
                
                // Feedback de sucesso
                window.ONGConnect.feedback.showToast({
                    type: 'success',
                    title: 'Sucesso!',
                    message: 'Cadastro realizado com sucesso! Em breve entraremos em contato.'
                });

                // Limpar formulário e storage
                form.reset();
                this.clearFormStorage(form);
                
                // Redirecionar após delay
                setTimeout(() => {
                    window.ONGConnect.router.navigate('/');
                }, 2000);

            } else {
                // Mostrar erros de validação
                this.displayValidationErrors(validationResult.results);
                window.ONGConnect.feedback.showToast({
                    type: 'error',
                    title: 'Erro de Validação',
                    message: 'Por favor, corrija os campos destacados em vermelho.'
                });
            }

        } catch (error) {
            console.error('Erro no envio do formulário:', error);
            window.ONGConnect.feedback.showToast({
                type: 'error',
                title: 'Erro',
                message: 'Erro ao enviar formulário. Tente novamente.'
            });
        } finally {
            // Restaurar botão
            this.setButtonLoading(submitButton, false, originalText);
        }
    }

    validateForm(form) {
        const formData = this.getFormData(form);
        const schema = this.validation.getCadastroValidationSchema();
        
        return this.validation.validateForm(formData, schema);
    }

    validateField(field) {
        const fieldName = field.name;
        const schema = this.validation.getCadastroValidationSchema();
        
        if (schema[fieldName]) {
            const result = this.validation.validateField(fieldName, field.value, schema[fieldName]);
            this.displayFieldValidation(field, result);
            return result.isValid;
        }
        
        return true;
    }

    validateCheckboxGroup(groupName) {
        const checkboxes = document.querySelectorAll(`input[type="checkbox"][name="${groupName}"]`);
        const checked = Array.from(checkboxes).some(cb => cb.checked);
        const groupElement = checkboxes[0]?.closest('.form-group');
        
        if (groupElement) {
            if (!checked) {
                this.showFieldError(groupElement, 'Selecione pelo menos uma opção');
            } else {
                this.clearFieldError(groupElement);
            }
        }
        
        return checked;
    }

    displayValidationErrors(validationResults) {
        // Limpar erros anteriores
        this.clearAllValidationErrors();

        // Mostrar novos erros
        for (const [fieldName, result] of Object.entries(validationResults)) {
            if (!result.isValid) {
                const field = document.querySelector(`[name="${fieldName}"]`);
                if (field) {
                    this.displayFieldValidation(field, result);
                }
            }
        }

        // Rolar para o primeiro erro
        const firstError = document.querySelector('.error-msg:not(:empty)');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    displayFieldValidation(field, result) {
        const formGroup = field.closest('.form-group');
        const feedbackElement = formGroup?.querySelector('.field-feedback') || 
                               formGroup?.querySelector('.error-msg');

        if (feedbackElement) {
            if (result.isValid) {
                this.showFieldSuccess(field, 'Campo válido');
            } else {
                this.showFieldError(field, result.errors[0]?.message || 'Campo inválido');
            }
        }
    }

    showFieldError(field, message) {
        const formGroup = field.closest('.form-group');
        if (!formGroup) return;

        field.style.borderColor = 'var(--color-error)';
        
        let feedbackElement = formGroup.querySelector('.field-feedback');
        if (!feedbackElement) {
            feedbackElement = document.createElement('div');
            feedbackElement.className = 'field-feedback error-msg';
            formGroup.appendChild(feedbackElement);
        }
        
        feedbackElement.textContent = message;
        feedbackElement.style.display = 'block';
    }

    showFieldSuccess(field, message) {
        const formGroup = field.closest('.form-group');
        if (!formGroup) return;

        field.style.borderColor = 'var(--color-success)';
        
        let feedbackElement = formGroup.querySelector('.field-feedback');
        if (feedbackElement) {
            feedbackElement.textContent = message;
            feedbackElement.className = 'field-feedback success-msg';
            feedbackElement.style.display = 'block';
            
            // Auto-esconder mensagem de sucesso
            setTimeout(() => {
                feedbackElement.style.display = 'none';
            }, 3000);
        }
    }

    clearFieldError(field) {
        const formGroup = field.closest('.form-group');
        if (!formGroup) return;

        field.style.borderColor = '';
        
        const feedbackElement = formGroup.querySelector('.field-feedback');
        if (feedbackElement) {
            feedbackElement.style.display = 'none';
            feedbackElement.textContent = '';
        }
    }

    clearAllValidationErrors() {
        document.querySelectorAll('.field-feedback').forEach(el => {
            el.style.display = 'none';
            el.textContent = '';
        });
        
        document.querySelectorAll('input, select, textarea').forEach(field => {
            field.style.borderColor = '';
        });
    }

    // ===== MÉTODOS AUXILIARES =====
    getFormData(form) {
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (data[key]) {
                // Para checkboxes múltiplos
                if (!Array.isArray(data[key])) {
                    data[key] = [data[key]];
                }
                data[key].push(value);
            } else {
                data[key] = value;
            }
        }
        
        return data;
    }

    async submitFormData(formData) {
        // Simular envio para API
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                console.log('Dados enviados:', formData);
                
                // Salvar no histórico de envios
                this.saveFormSubmission(formData);
                
                resolve({ success: true, id: Date.now() });
            }, 2000);
        });
    }

    autoSaveForm(form) {
        const formData = this.getFormData(form);
        const formId = form.id || 'default';
        
        localStorage.setItem(`ongConnect_form_${formId}`, JSON.stringify(formData));
    }

    loadSavedForms() {
        const forms = ['formCadastro'];
        
        forms.forEach(formId => {
            const saved = localStorage.getItem(`ongConnect_form_${formId}`);
            if (saved) {
                try {
                    const data = JSON.parse(saved);
                    this.populateForm(formId, data);
                } catch (error) {
                    console.error('Erro ao carregar formulário salvo:', error);
                }
            }
        });
    }

    populateForm(formId, data) {
        const form = document.getElementById(formId);
        if (!form) return;

        for (const [key, value] of Object.entries(data)) {
            const field = form.querySelector(`[name="${key}"]`);
            if (field) {
                if (field.type === 'checkbox') {
                    field.checked = Array.isArray(value) ? value.includes(field.value) : value === field.value;
                } else {
                    field.value = value;
                }
            }
        }
    }

    clearFormStorage(form) {
        const formId = form.id || 'default';
        localStorage.removeItem(`ongConnect_form_${formId}`);
    }

    saveFormSubmission(formData) {
        const submissions = JSON.parse(localStorage.getItem('ongConnect_submissions') || '[]');
        submissions.push({
            ...formData,
            timestamp: new Date().toISOString(),
            id: Date.now()
        });
        localStorage.setItem('ongConnect_submissions', JSON.stringify(submissions));
    }

    updateCharacterCount(textarea) {
        const count = textarea.value.length;
        const counter = textarea.parentElement.querySelector('.char-count');
        
        if (counter) {
            counter.textContent = `${count}/500 caracteres`;
            
            if (count > 500) {
                counter.style.color = 'var(--color-error)';
                textarea.style.borderColor = 'var(--color-error)';
            } else if (count > 450) {
                counter.style.color = 'var(--color-warning)';
                textarea.style.borderColor = 'var(--color-warning)';
            } else {
                counter.style.color = 'var(--color-success)';
                textarea.style.borderColor = 'var(--color-success)';
            }
        }
    }

    setButtonLoading(button, isLoading, originalText = null) {
        if (isLoading) {
            button.disabled = true;
            button.innerHTML = '<div class="loading-spinner"></div> Enviando...';
        } else {
            button.disabled = false;
            button.innerHTML = originalText || 'Enviar Cadastro';
        }
    }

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
    }

    async buscarEnderecoPorCEP(cep) {
        try {
            this.showFieldLoading('cep');
            
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();
            
            if (!data.erro) {
                this.preencherEndereco(data);
                this.showFieldSuccess(document.getElementById('cep'), 'CEP encontrado!');
            } else {
                this.showFieldError(document.getElementById('cep'), 'CEP não encontrado');
            }
        } catch (error) {
            this.showFieldError(document.getElementById('cep'), 'Erro ao buscar CEP');
        } finally {
            this.hideFieldLoading('cep');
        }
    }

    preencherEndereco(data) {
        const fields = {
            'endereco': data.logradouro,
            'cidade': data.localidade,
            'estado': data.uf
        };

        Object.entries(fields).forEach(([field, value]) => {
            const element = document.getElementById(field);
            if (element && value) {
                element.value = value;
            }
        });
    }

    showFieldLoading(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.style.backgroundImage = "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"%231a5276\" stroke-width=\"2\"><path d=\"M21 12a9 9 0 11-6.219-8.56\"/></svg>')";
            field.style.backgroundRepeat = 'no-repeat';
            field.style.backgroundPosition = 'right 1rem center';
            field.style.backgroundSize = '1rem';
        }
    }

    hideFieldLoading(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.style.backgroundImage = '';
        }
    }

    applyInputMasks(form) {
        // Máscaras serão aplicadas pelos utilitários
        window.ONGConnect.utils.applyMasks();
    }
}