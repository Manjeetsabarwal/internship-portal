import { AlertTriangle, Info, X } from "lucide-react";

function ConfirmModal({
    open,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    danger = false
}) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
            <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 p-6 space-y-4 relative">
                <button
                    onClick={onCancel}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors p-1"
                >
                    <X size={16} />
                </button>

                <div className="flex items-start gap-3.5">
                    <div className={`p-2.5 rounded-xl shrink-0 ${danger ? "bg-rose-50 border border-rose-100 text-rose-600" : "bg-blue-50 border border-blue-100 text-blue-600"}`}>
                        {danger ? <AlertTriangle size={20} /> : <Info size={20} />}
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                        <h2 className="text-base font-bold text-slate-900 leading-tight">
                            {title}
                        </h2>
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                            {message}
                        </p>
                    </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                    <button
                        onClick={onCancel}
                        className="btn-secondary py-2 px-4 text-xs font-semibold cursor-pointer"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`py-2 px-4 rounded-lg text-xs font-semibold text-white shadow-xs transition-all cursor-pointer ${
                            danger
                                ? "bg-rose-600 hover:bg-rose-700"
                                : "bg-blue-600 hover:bg-blue-700"
                        }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ConfirmModal;