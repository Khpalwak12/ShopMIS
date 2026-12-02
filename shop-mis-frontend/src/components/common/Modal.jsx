export default function Modal({
    open,
    onClose,
    title,
    description,
    children,
    footer,
    disabled = false,
    maxWidthClass = 'max-w-lg',
}) {
    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className={`max-h-[90vh] w-full ${maxWidthClass} overflow-y-auto rounded-xl bg-white shadow-xl`}>

                <div className="flex items-center justify-between border-b px-6 py-4">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800">
                            {title}
                        </h3>

                        {description && (
                            <p className="mt-1 text-xs text-slate-500">
                                {description}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={disabled}
                        className="text-2xl leading-none text-slate-400 hover:text-slate-700 disabled:opacity-50"
                    >
                        ×
                    </button>
                </div>

                {children}

                {footer && (
                    <div className="border-t px-6 py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    )
}