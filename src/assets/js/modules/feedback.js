// ===== SISTEMA DE FEEDBACK E NOTIFICAÇÕES =====
class FeedbackSystem {
    constructor() {
        this.toastContainer = null;
        this.modalContainer = null;
    }

    init() {
        this.createToastContainer();
        this.createModalContainer();
    }

    createToastContainer() {
        this.toastContainer = document.createElement('div');
        this.toastContainer.className = 'toast-container';
        this.toastContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
        `;
        document.body.appendChild(this.toastContainer);
    }

    createModalContainer() {
        this.modalContainer = document.createElement('div');
        this.modalContainer.className = 'modal-container';
        document.body.appendChild(this.modalContainer);
    }

    showToast(feedback) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${feedback.type}`;
        toast.innerHTML = `
            <div class="toast-icon">${this.getFeedbackIcon(feedback.type)}</div>
            <div class="toast-content">
                <div class="toast-title">${feedback.title}</div>
                <div class="toast-message">${feedback.message}</div>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;

        this.toastContainer.appendChild(toast);

        // Auto-remove após 5 segundos
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 5000);
    }

    showModal(options) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>${options.title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${options.content}
                </div>
                <div class="modal-footer">
                    ${options.buttons ? options.buttons.map(btn => 
                        `<button class="btn btn-${btn.type}" onclick="${btn.onclick}">${btn.text}</button>`
                    ).join('') : ''}
                </div>
            </div>
        `;

        this.modalContainer.appendChild(modal);

        // Fechar modal
        modal.querySelector('.modal-close').addEventListener('click', () => {
            modal.remove();
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        return modal;
    }

    getFeedbackIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }
}