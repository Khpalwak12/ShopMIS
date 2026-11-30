export default function Button({
    children,
    type = 'button',
    onClick,
    disabled = false,
    loading = false,
    variant = 'primary',
}) {
    const variants = {
        primary:
            'bg-slate-800 text-white hover:bg-slate-700',
        secondary:
            'border text-slate-700 hover:bg-slate-50',
        danger:
            'bg-red-600 text-white hover:bg-red-700',
    }

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`}
        >
            {loading ? 'Saving...' : children}
        </button>
    )
}