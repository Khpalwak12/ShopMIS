import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Printer, X } from 'lucide-react'

export default function SaleInvoice({
    sale,
    autoPrint = false,
    onClose,
}) {
    const hasPrinted = useRef(false)

    useEffect(() => {
        if (!autoPrint || hasPrinted.current) {
            return
        }

        hasPrinted.current = true

        const timer = window.setTimeout(() => {
            window.print()
        }, 350)

        return () => window.clearTimeout(timer)
    }, [autoPrint])

    const formatNumber = (value) =>
        Number(value || 0).toLocaleString()

    const formatDate = (date) =>
        date ? String(date).slice(0, 10) : '-'

    const getColorText = (item) =>
        (item.colors || [])
            .map((color) => {
                const name =
                    color.color?.name || 'Color'

                return `${name} (${color.quantity})`
            })
            .join(', ')

    const paidInFull =
        Number(sale.due_amount || 0) <= 0

    return createPortal(
        <div className="invoice-print-portal fixed inset-0 z-[60] flex flex-col bg-slate-700/60">

            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 12mm;
                    }

                    body > *:not(.invoice-print-portal) {
                        display: none !important;
                    }

                    .invoice-print-portal {
                        position: static !important;
                        display: block !important;
                        background: #ffffff !important;
                    }

                    .invoice-toolbar {
                        display: none !important;
                    }

                    .invoice-scroll {
                        overflow: visible !important;
                        height: auto !important;
                        padding: 0 !important;
                    }

                    .invoice-paper {
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                    }
                }
            `}</style>


            {/* Screen toolbar */}

            <div className="invoice-toolbar flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">

                <div className="flex items-center gap-3">

                    <Printer
                        size={20}
                        className="text-slate-500"
                    />

                    <div>
                        <div className="text-sm font-semibold text-slate-800">
                            Bill Preview
                        </div>

                        <div className="text-xs text-slate-500">
                            {sale.invoice_number}
                        </div>
                    </div>

                </div>


                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                    >
                        <Printer size={16} />

                        Print
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        title="Close"
                    >
                        <X size={20} />
                    </button>

                </div>

            </div>


            {/* Invoice paper */}

            <div className="invoice-scroll flex-1 overflow-y-auto p-4">

                <div className="invoice-paper mx-auto w-full max-w-[794px] bg-white px-10 py-9 text-slate-900 shadow-xl print:shadow-none">

                    {/* Header */}

                    <div className="border-t-4 border-slate-900 pb-6">

                        <div className="flex items-start justify-between border-b border-slate-200 pb-6 pt-5">

                            <div>
                                <div className="text-3xl font-extrabold tracking-tight text-slate-900">
                                    Shop MIS
                                </div>

                                <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">
                                    Wholesale Management
                                </div>
                            </div>


                            <div className="text-right">

                                <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                                    Bill Number
                                </div>

                                <div className="mt-1 text-xl font-bold text-slate-900">
                                    {sale.invoice_number}
                                </div>

                            </div>

                        </div>


                        {/* Customer & date */}

                        <div className="grid grid-cols-2 gap-8 py-6">

                            <div>
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Bill To
                                </div>

                                <div className="mt-1 text-base font-bold text-slate-800">
                                    {sale.customer?.name ||
                                        'General Customer'}
                                </div>

                                <div className="mt-1 text-sm text-slate-600">
                                    {sale.customer?.address || '-'}
                                </div>
                            </div>


                            <div className="text-right">

                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Date
                                </div>

                                <div className="mt-1 text-sm font-medium text-slate-800">
                                    {formatDate(sale.sale_date)}
                                </div>

                                <div className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                    Status
                                </div>

                                <div
                                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold ${
                                        paidInFull
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-red-50 text-red-700'
                                    }`}
                                >
                                    {paidInFull
                                        ? 'Paid in Full'
                                        : 'Partial Payment'}
                                </div>

                            </div>

                        </div>

                    </div>


                    {/* Items */}

                    <table className="w-full border-collapse text-sm">

                        <thead>

                            <tr className="border-y border-slate-300 bg-slate-100 text-left text-[11px] uppercase tracking-wider text-slate-600">

                                <th className="px-3 py-3 text-center">
                                    #
                                </th>

                                <th className="px-3 py-3">
                                    Design
                                </th>

                                <th className="px-3 py-3">
                                    Color
                                </th>

                                <th className="px-3 py-3 text-right">
                                    Qty
                                </th>

                                <th className="px-3 py-3 text-right">
                                    Price
                                </th>

                                <th className="px-3 py-3 text-right">
                                    Amount
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            {(sale.items || []).map(
                                (item, index) => (

                                    <tr
                                        key={item.id || index}
                                        className="border-b border-slate-200"
                                    >

                                        <td className="px-3 py-3 text-center text-slate-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-3 py-3">

                                            <div className="font-semibold text-slate-800">
                                                {item.design_item?.name ||
                                                    '-'}
                                            </div>

                                            <div className="text-xs text-slate-500">
                                                {item.design_item
                                                    ?.design_type
                                                    ?.name || ''}
                                            </div>

                                        </td>

                                        <td className="px-3 py-3 text-slate-600">
                                            {getColorText(item) || '-'}
                                        </td>

                                        <td className="px-3 py-3 text-right font-medium">
                                            {item.quantity}
                                        </td>

                                        <td className="px-3 py-3 text-right">
                                            {formatNumber(
                                                item.selling_price
                                            )}
                                        </td>

                                        <td className="px-3 py-3 text-right font-semibold">
                                            {formatNumber(
                                                item.total_amount
                                            )}
                                        </td>

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>


                    {/* Totals */}

                    <div className="mt-6 flex justify-end">

                        <div className="w-full max-w-sm">

                            <div className="flex items-center justify-between border-b border-slate-200 py-2 text-sm">

                                <span className="text-slate-500">
                                    Subtotal
                                </span>

                                <span className="font-semibold">
                                    {formatNumber(
                                        sale.total_amount
                                    )}{' '}
                                    AFN
                                </span>

                            </div>


                            <div className="flex items-center justify-between border-b border-slate-200 py-2 text-sm">

                                <span className="text-slate-500">
                                    Paid
                                </span>

                                <span className="font-semibold text-emerald-700">
                                    {formatNumber(
                                        sale.paid_amount
                                    )}{' '}
                                    AFN
                                </span>

                            </div>


                            <div className="flex items-center justify-between border-t-2 border-slate-900 py-3">

                                <span className="text-sm font-bold uppercase tracking-wide">
                                    Due
                                </span>

                                <span className="text-xl font-extrabold text-red-600">
                                    {formatNumber(
                                        sale.due_amount
                                    )}{' '}
                                    AFN
                                </span>

                            </div>

                        </div>

                    </div>


                    {/* Notes */}

                    {sale.notes && (
                        <div className="mt-6 border-t border-slate-200 pt-4">

                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Notes
                            </div>

                            <p className="mt-1 text-sm text-slate-600">
                                {sale.notes}
                            </p>

                        </div>
                    )}


                    {/* Footer */}

                    <div className="mt-10 flex items-end justify-between border-t border-slate-200 pt-6">

                        <div>
                            <div className="text-sm font-semibold text-slate-700">
                                Thank you for your business!
                            </div>

                            <div className="mt-1 text-xs text-slate-500">
                                Please keep this bill for your records.
                            </div>
                        </div>


                        <div className="text-center">

                            <div className="h-10 w-40 border-b border-slate-400" />

                            <div className="mt-1 text-[11px] text-slate-500">
                                Authorized Signature
                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </div>,
        document.body
    )
}
