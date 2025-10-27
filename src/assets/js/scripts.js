// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    initMasks();
    initValidation();
    initFormSubmission();
    initCharacterCounter();
    loadURLParams();
    setupAutoSave();
}

// ===== MÁSCARAS DE INPUT =====
function initMasks() {
    // Máscara de CPF
    const cpfInput = document.getElementById('cpf');
    if (cpfInput) {
        cpfInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length <= 11) {
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            }
            e.target.value = value;
        });
    }

    // Máscara de Telefone
    const telefoneInput = document.getElementById('telefone');
    if (telefoneInput) {
        telefoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length <= 11) {
                value = value.replace(/(\d{2})(\d)/, '($1) $2');
                value = value.replace(/(\d{5})(\d)/, '$1-$2');
            }
            e.target.value = value;
        });
    }

    // Máscara de CEP
    const cepInput = document.getElementById('cep');
    if (cepInput) {
        cepInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length <= 8) {
                value = value.replace(/(\d{5})(\d)/, '$1-$2');
            }
            e.target.value = value;

            // Buscar CEP quando completo
            if (value.replace(/\D/g, '').length === 8) {
                buscarEnderecoPorCEP(value.replace(/\D/g, ''));
            }
        });
    }
}

// ===== BUSCA DE CEP =====
async function buscarEnderecoPorCEP(cep) {
    try {
        showLoading('cep');
        
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
            preencherEndereco(data);
            showFieldSuccess('cep', 'CEP encontrado!');
        } else {
            showFieldError('cep', 'CEP não encontrado');
        }
    } catch (error) {
        showFieldError('cep', 'Erro ao buscar CEP');
    } finally {
        hideLoading('cep');
    }
}

function preencherEndereco(data) {
    const fields = {
        'endereco': data.logradouro,
        'cidade': data.localidade,
        'estado': data.uf
    };

    Object.entries(fields).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element && value) {
            element.value = value;
        }
    });
}

// ===== VALIDAÇÃO =====
function initValidation() {
    const form = document.getElementById('formCadastro');
    if (!form) return;

    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(field => {
        field.addEventListener('blur', function() {
            validateField(this);
        });

        field.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    clearFieldError(field);

    // Campo obrigatório
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'Este campo é obrigatório');
        return false;
    }

    // Validações específicas
    switch(field.type) {
        case 'email':
            if (value && !isValidEmail(value)) {
                showFieldError(field, 'E-mail inválido');
                return false;
            }
            break;
            
        case 'date':
            if (value && !isValidAge(value)) {
                showFieldError(field, 'É necessário ter pelo menos 16 anos');
                return false;
            }
            break;
    }

    switch(field.id) {
        case 'cpf':
            if (value && !isValidCPF(value.replace(/\D/g, ''))) {
                showFieldError(field, 'CPF inválido');
                return false;
            }
            break;
            
        case 'telefone':
            const phoneDigits = value.replace(/\D/g, '');
            if (value && phoneDigits.length !== 11) {
                showFieldError(field, 'Telefone inválido');
                return false;
            }
            break;
    }

    return true;
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidCPF(cpf) {
    if (cpf.length !== 11) return false;
    if (/^(\d)\1+$/.test(cpf)) return false;

    let sum = 0;
    let remainder;

    for (let i = 1; i <= 9; i++) {
        sum += parseInt(cpf.substring(i-1, i)) * (11 - i);
    }

    remainder = (sum * 10) % 11;
    if ((remainder === 10) || (remainder === 11)) remainder = 0;
    if (remainder !== parseInt(cpf.substring(9, 10))) return false;

    sum = 0;
    for (let i = 1; i <= 10; i++) {
        sum += parseInt(cpf.substring(i-1, i)) * (12 - i);
    }

    remainder = (sum * 10) % 11;
    if ((remainder === 10) || (remainder === 11)) remainder = 0;
    if (remainder !== parseInt(cpf.substring(10, 11))) return false;

    return true;
}

function isValidAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const month = today.getMonth() - birth.getMonth();
    
    if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    
    return age >= 16;
}

// ===== GERENCIAMENTO DE ERROS =====
function showFieldError(field, message) {
    const errorSpan = field.nextElementSibling;
    if (errorSpan && errorSpan.classList.contains('error-msg')) {
        errorSpan.textContent = message;
    }
    field.style.borderColor = 'var(--error)';
}

function showFieldErrorById(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (field) {
        showFieldError(field, message);
    }
}

function showFieldSuccess(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (field) {
        const formGroup = field.closest('.form-group');
        let successSpan = formGroup.querySelector('.success-msg');
        
        if (!successSpan) {
            successSpan = document.createElement('span');
            successSpan.className = 'success-msg';
            formGroup.appendChild(successSpan);
        }
        
        successSpan.textContent = message;
        successSpan.style.color = 'var(--success)';
        field.style.borderColor = 'var(--success)';
    }
}

function clearFieldError(field) {
    const errorSpan = field.nextElementSibling;
    if (errorSpan && errorSpan.classList.contains('error-msg')) {
        errorSpan.textContent = '';
    }
    field.style.borderColor = '';
}

// ===== CONTADOR DE CARACTERES =====
function initCharacterCounter() {
    const mensagemInput = document.getElementById('mensagem');
    const charCount = document.querySelector('.char-count');
    
    if (mensagemInput && charCount) {
        mensagemInput.addEventListener('input', function(e) {
            const count = e.target.value.length;
            charCount.textContent = `${count}/500 caracteres`;
            
            if (count > 500) {
                charCount.style.color = 'var(--error)';
            } else if (count > 450) {
                charCount.style.color = 'var(--accent)';
            } else {
                charCount.style.color = 'var(--text-light)';
            }
        });
    }
}

// ===== ENVIO DO FORMULÁRIO =====
function initFormSubmission() {
    const form = document.getElementById('formCadastro');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            await submitForm(this);
        }
    });

    // Confirmação para limpar formulário
    const resetButton = form.querySelector('button[type="reset"]');
    if (resetButton) {
        resetButton.addEventListener('click', function(e) {
            if (!confirm('Tem certeza que deseja limpar todos os campos?')) {
                e.preventDefault();
            } else {
                localStorage.removeItem('ongConnect_autoSave');
                showToast('Formulário limpo com sucesso!', 'success');
            }
        });
    }
}

function validateForm() {
    let isValid = true;
    
    // Validar campos obrigatórios
    const requiredFields = document.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'Este campo é obrigatório');
            isValid = false;
        }
    });
    
    // Validar checkboxes de ajuda
    const checkboxes = document.querySelectorAll('input[name="tipoAjuda"]');
    const peloMenosUmCheckbox = Array.from(checkboxes).some(cb => cb.checked);
    
    if (!peloMenosUmCheckbox) {
        showFieldErrorById('ajudaError', 'Selecione pelo menos uma forma de ajuda');
        isValid = false;
    }
    
    // Validar termos
    const termos = document.getElementById('termos');
    if (termos && !termos.checked) {
        showFieldError(termos, 'Você deve aceitar os termos');
        isValid = false;
    }
    
    return isValid;
}

async function submitForm(form) {
    const submitButton = form.querySelector('button[type="submit"]');
    const btnText = submitButton.querySelector('.btn-text');
    const spinner = submitButton.querySelector('.loading-spinner');
    
    // Mostrar loading
    btnText.textContent = 'Enviando...';
    spinner.style.display = 'block';
    submitButton.disabled = true;
    
    try {
        // Simular envio
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Sucesso
        showToast('Cadastro realizado com sucesso! Em breve entraremos em contato.', 'success');
        
        // Limpar e redirecionar
        setTimeout(() => {
            form.reset();
            localStorage.removeItem('ongConnect_autoSave');
            window.location.href = 'index.html?cadastro=sucesso';
        }, 2000);
        
    } catch (error) {
        showToast('Erro ao enviar formulário. Tente novamente.', 'error');
    } finally {
        // Restaurar botão
        btnText.textContent = 'Enviar Cadastro';
        spinner.style.display = 'none';
        submitButton.disabled = false;
    }
}

// ===== NOTIFICAÇÕES TOAST =====
function showToast(message, type = 'info') {
    // Criar container se não existir
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(container);
    }
    
    // Criar toast
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        background: ${getToastColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideInRight 0.3s ease;
        max-width: 300px;
    `;
    
    toast.textContent = message;
    container.appendChild(toast);
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 5000);
}

function getToastColor(type) {
    const colors = {
        success: '#27ae60',
        error: '#e74c3c',
        warning: '#f39c12',
        info: '#3498db'
    };
    return colors[type] || colors.info;
}

// ===== AUTO-SAVE =====
function setupAutoSave() {
    const form = document.getElementById('formCadastro');
    if (form) {
        // Carregar dados salvos
        loadSavedData();
        
        // Salvar a cada alteração
        form.addEventListener('input', debounce(function() {
            const formData = new FormData(form);
            const data = {};
            for (let [key, value] of formData.entries()) {
                data[key] = value;
            }
            localStorage.setItem('ongConnect_autoSave', JSON.stringify(data));
        }, 1000));
    }
}

function loadSavedData() {
    const saved = localStorage.getItem('ongConnect_autoSave');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            Object.keys(data).forEach(key => {
                const element = document.querySelector(`[name="${key}"]`);
                if (element && data[key]) {
                    element.value = data[key];
                    
                    // Para checkboxes
                    if (element.type === 'checkbox') {
                        element.checked = true;
                    }
                }
            });
        } catch (error) {
            console.log('Nenhum dado salvo encontrado');
        }
    }
}

// ===== PARÂMETROS DA URL =====
function loadURLParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const tipoAjuda = urlParams.get('tipo');
    
    if (tipoAjuda) {
        const checkbox = document.querySelector(`input[value="${tipoAjuda}"]`);
        if (checkbox) {
            checkbox.checked = true;
        }
    }
}

// ===== UTILITÁRIOS =====
function debounce(func, wait) {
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

function showLoading(fieldId) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.style.backgroundImage = "url('data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"%231a5276\" stroke-width=\"2\"><path d=\"M21 12a9 9 0 11-6.219-8.56\"/></svg>')";
        field.style.backgroundRepeat = 'no-repeat';
        field.style.backgroundPosition = 'right 1rem center';
        field.style.backgroundSize = '1rem';
    }
}

function hideLoading(fieldId) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.style.backgroundImage = '';
    }
}

// ===== FUNÇÕES DA PÁGINA DE PROJETOS =====
function selecionarDoacao(tipo) {
    showToast(`Redirecionando para ${tipo === 'unica' ? 'doação única' : 'doação mensal'}...`, 'info');
    
    // Simular redirecionamento
    setTimeout(() => {
        window.location.href = `cadastro.html?tipo=doador&modal=doacao-${tipo}`;
    }, 1000);
}

// ===== ANIMAÇÕES CSS DINÂMICAS =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .success-msg {
        display: block;
        margin-top: 0.5rem;
        font-size: 0.9rem;
    }
`;
document.head.appendChild(style);

console.log('🚀 ONG Connect Recife inicializada com sucesso!');
// ===== NAVEGAÇÃO MOBILE =====
class MobileNavigation {
  constructor() {
    this.menuToggle = document.querySelector('.menu-toggle');
    this.navMenu = document.querySelector('.nav-menu');
    this.dropdowns = document.querySelectorAll('.nav-item.has-dropdown');
    
    this.init();
  }
  
  init() {
    this.menuToggle.addEventListener('click', () => this.toggleMenu());
    
    this.dropdowns.forEach(dropdown => {
      dropdown.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
          e.preventDefault();
          dropdown.classList.toggle('active');
        }
      });
    });
    
    // Fechar menu ao clicar em um link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          this.closeMenu();
        }
      });
    });
  }
  
  toggleMenu() {
    this.navMenu.classList.toggle('active');
    this.menuToggle.classList.toggle('active');
  }
  
  closeMenu() {
    this.navMenu.classList.remove('active');
    this.menuToggle.classList.remove('active');
  }
}

// ===== SISTEMA DE FEEDBACK =====
class FeedbackSystem {
  static showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    const container = document.querySelector('.toast-container') || this.createToastContainer();
    container.appendChild(toast);
    
    setTimeout(() => toast.remove(), 5000);
  }
  
  static createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
  }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
  new MobileNavigation();
});