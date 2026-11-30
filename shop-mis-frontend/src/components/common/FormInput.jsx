export default function FormInput({
    label,
    name,
    value,
    onChange,
    placeholder = '',
    type = 'text',
    autoFocus = false,
    required = false,
    disabled = false,
}) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}

                {required && (
                    <span className="ml-1 text-red-500">*</span>
                )}
            </label>

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoFocus={autoFocus}
                required={required}
                disabled={disabled}
                className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 disabled:bg-slate-100"
            />
        </div>
    )
}