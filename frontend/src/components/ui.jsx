import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

export const Spinner = ({ className = 'h-64' }) => (
    <div className={`flex items-center justify-center ${className}`}>
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-200 border-t-primary-600" />
    </div>
);

export const PageHeader = ({ title, subtitle, actions }) => (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 truncate">{title}</h1>
            {subtitle && <p className="text-sm sm:text-base text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2 sm:flex-nowrap">{actions}</div>}
    </div>
);

export const StatusBadge = ({ status }) => (
    <span className={`badge badge-${(status || '').toLowerCase()}`}>{status}</span>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
    <div className="text-center py-12 px-4">
        {Icon && (
            <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <Icon className="h-6 w-6 text-gray-400" />
            </div>
        )}
        <p className="font-medium text-gray-900">{title}</p>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
        {action && <div className="mt-4">{action}</div>}
    </div>
);

const alertStyles = {
    error: { cls: 'bg-red-50 text-red-700 border-red-200', Icon: XCircle },
    success: { cls: 'bg-green-50 text-green-700 border-green-200', Icon: CheckCircle2 },
    info: { cls: 'bg-blue-50 text-blue-700 border-blue-200', Icon: Info },
};

export const Alert = ({ type = 'error', children, onClose }) => {
    if (!children) return null;
    const { cls, Icon } = alertStyles[type];
    return (
        <div className={`flex items-start gap-3 p-3 sm:p-4 rounded-lg border text-sm ${cls}`} role="alert">
            <Icon className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">{children}</div>
            {onClose && (
                <button onClick={onClose} className="opacity-60 hover:opacity-100" aria-label="Dismiss">
                    <X className="h-4 w-4" />
                </button>
            )}
        </div>
    );
};

export const Modal = ({ open, onClose, title, children, size = 'max-w-lg' }) => {
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === 'Escape' && onClose?.();
        document.addEventListener('keydown', onKey);
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm" onClick={onClose} />
            <div className={`relative w-full ${size} bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] flex flex-col`}>
                {title && (
                    <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                        <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100" aria-label="Close">
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                )}
                <div className="overflow-y-auto">{children}</div>
            </div>
        </div>
    );
};

export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', variant = 'danger', loading }) => (
    <Modal open={open} onClose={loading ? undefined : onClose} size="max-w-md">
        <div className="p-6">
            <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${variant === 'danger' ? 'bg-red-100' : 'bg-primary-100'}`}>
                    <AlertTriangle className={`h-5 w-5 ${variant === 'danger' ? 'text-red-600' : 'text-primary-600'}`} />
                </div>
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                    <div className="mt-2 text-sm text-gray-600">{message}</div>
                </div>
            </div>
            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                <button type="button" onClick={onClose} disabled={loading} className="btn btn-secondary">Cancel</button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={loading}
                    className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
                >
                    {loading ? 'Please wait…' : confirmLabel}
                </button>
            </div>
        </div>
    </Modal>
);
