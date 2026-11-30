export default function FormTextarea({
    label,
    name,
    value,
    onChange,
    placeholder = '',
    rows = 3,
    disabled = false,
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </label>

            <textarea
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                rows={rows}
                disabled={disabled}
                className="w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 disabled:bg-slate-100"
            />
        </div>
    )
}