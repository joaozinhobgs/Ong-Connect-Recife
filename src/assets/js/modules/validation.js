// ===== SISTEMA AVANÇADO DE VALIDAÇÃO =====
class ValidationSystem {
    constructor() {
        this.rules = new Map();
        this.messages = new Map();
        this.setupDefaultRules();
    }

    setupDefaultRules() {
        // Regras de validação padrão
        this.addRule('required', (value) => {
            return value !== null && value !== undefined && value.toString().trim() !== '';
        }, 'Este campo é obrigatório');

        this.addRule('email', (value) => {
            if (!value) return true;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value);
        }, 'E-mail inválido');

        this.addRule('minLength', (value, min) => {
            if (!value) return true;
            return value.toString().length >= min;
        }, (min) => `Mínimo de ${min} caracteres`);

        this.addRule('maxLength', (value, max) => {
            if (!value) return true;
            return value.toString().length <= max;
        }, (max) => `Máximo de ${max} caracteres`);

        this.addRule('cpf', (value) => {
            if (!value) return true;
            const cleanCPF = value.replace(/\D/g, '');
            return this.validateCPF(cleanCPF);
        }, 'CPF inválido');

        this.addRule('phone', (value) => {
            if (!value) return true;
            const cleanPhone = value.replace(/\D/g, '');
            return cleanPhone.length === 11;
        }, 'Telefone inválido');

        this.addRule('cep', (value) => {
            if (!value) return true;
            const cleanCEP = value.replace(/\D/g, '');
            return cleanCEP.length === 8;
        }, 'CEP inválido');

        this.addRule('age', (value, minAge = 16) => {
            if (!value) return true;
            const birthDate = new Date(value);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const month = today.getMonth() - birthDate.getMonth();
            
            if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            
            return age >= minAge;
        }, (minAge) => `É necessário ter pelo menos ${minAge} anos`);
    }

    addRule(name, validator, message) {
        this.rules.set(name, validator);
        this.messages.set(name, message);
    }

    validateField(field, value, rules) {
        const errors = [];
        
        for (const rule of rules) {
            const [ruleName, ...params] = Array.isArray(rule) ? rule : [rule];
            const validator = this.rules.get(ruleName);
            
            if (validator && !validator(value, ...params)) {
                const message = this.messages.get(ruleName);
                errors.push({
                    rule: ruleName,
                    message: typeof message === 'function' ? message(...params) : message
                });
            }
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    validateForm(formData, validationSchema) {
        const results = {};
        let isValid = true;

        for (const [fieldName, rules] of Object.entries(validationSchema)) {
            const value = formData[fieldName];
            const fieldResult = this.validateField(fieldName, value, rules);
            
            results[fieldName] = fieldResult;
            
            if (!fieldResult.isValid) {
                isValid = false;
            }
        }

        return {
            isValid,
            results
        };
    }

    // Validação específica de CPF
    validateCPF(cpf) {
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

    // Schema de validação para o formulário de cadastro
    getCadastroValidationSchema() {
        return {
            nomeCompleto: [['required'], ['minLength', 3], ['maxLength', 100]],
            email: [['required'], ['email']],
            cpf: [['required'], ['cpf']],
            telefone: [['required'], ['phone']],
            nascimento: [['required'], ['age', 16]],
            cep: [['required'], ['cep']],
            endereco: [['required'], ['minLength', 5]],
            cidade: [['required']],
            estado: [['required']],
            tipoAjuda: [['required']],
            termos: [['required']]
        };
    }
}