import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { userDateFormat } from '@/helper';

const formatINR = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

function IncomeExpenseChart({ series = [] }) {
    const maxVal = Math.max(
        1,
        ...series.flatMap((d) => [Number(d.income || 0), Number(d.expense || 0)])
    );

    return (
        <div className="bg-white shadow-md border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-300 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                        📊 Income vs Expense Graph
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Last 6 months comparison (Incomes + Sales vs Expenses)
                    </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-medium text-gray-700">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-green-600 inline-block rounded-sm" />
                        Income
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 bg-red-500 inline-block rounded-sm" />
                        Expense
                    </span>
                </div>
            </div>

            <div className="p-6">
                {series.length === 0 ? (
                    <div className="py-12 text-center text-gray-500 text-sm">
                        No cashflow data found!
                    </div>
                ) : (
                    <div className="h-56 flex items-end justify-between gap-3 pt-4 border-b border-gray-300">
                        {series.map((row) => {
                            const incPct = Math.round((Number(row.income || 0) / maxVal) * 100);
                            const expPct = Math.round((Number(row.expense || 0) / maxVal) * 100);

                            return (
                                <div
                                    key={row.label}
                                    className="flex-1 flex flex-col items-center h-full justify-end"
                                >
                                    <div className="text-[11px] text-gray-600 mb-1 text-center leading-tight">
                                        <div className="text-green-700 font-medium">
                                            {formatINR(row.income)}
                                        </div>
                                        <div className="text-red-600">
                                            {formatINR(row.expense)}
                                        </div>
                                    </div>

                                    <div className="w-full max-w-[56px] flex items-end justify-center gap-1 h-36">
                                        <div
                                            style={{ height: `${Math.max(incPct, 4)}%` }}
                                            className="w-1/2 bg-green-600 rounded-t-sm transition-all"
                                            title={`Income: ${formatINR(row.income)}`}
                                        />
                                        <div
                                            style={{ height: `${Math.max(expPct, 4)}%` }}
                                            className="w-1/2 bg-red-500 rounded-t-sm transition-all"
                                            title={`Expense: ${formatINR(row.expense)}`}
                                        />
                                    </div>

                                    <span className="text-xs font-semibold text-gray-700 mt-2">
                                        {row.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

function ProductionChart({ productions = [] }) {
    const maxQty = Math.max(1, ...productions.map((p) => Number(p.quantity || 0)));

    return (
        <div className="bg-white shadow-md border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-300 flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                        🌾 Crop Production Graph
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Recent harvest quantities by record
                    </p>
                </div>
                <span className="px-3 py-1 text-xs font-semibold rounded-md bg-[#0c0b32] text-white">
                    {productions.length} Logs
                </span>
            </div>

            <div className="p-6 space-y-4">
                {productions.length === 0 ? (
                    <div className="py-12 text-center text-gray-500 text-sm">
                        No production records found!
                    </div>
                ) : (
                    productions.map((item) => {
                        const widthPct = Math.min(
                            100,
                            Math.round((Number(item.quantity || 0) / maxQty) * 100)
                        );

                        return (
                            <div key={item.id} className="space-y-1.5">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium text-gray-800">
                                        {item.crop_name}
                                        <span className="text-xs text-gray-500 ml-2">
                                            ({userDateFormat(item.harvest_date)})
                                        </span>
                                    </span>
                                    <span className="font-semibold text-gray-900">
                                        {Number(item.quantity).toLocaleString('en-IN')} {item.unit}
                                    </span>
                                </div>

                                <div className="w-full bg-gray-100 border border-gray-200 h-3 overflow-hidden">
                                    <div
                                        style={{ width: `${Math.max(widthPct, 5)}%` }}
                                        className="bg-[#0c0b32] h-full transition-all"
                                    />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

function SalesCollectionChart({ salesTotal = 0, salesPaid = 0, salesDue = 0 }) {
    const safeTotal = Math.max(0, Number(salesTotal || 0));
    const paidPct = safeTotal > 0 ? Math.round((Number(salesPaid || 0) / safeTotal) * 100) : 0;
    const duePct = safeTotal > 0 ? Math.max(0, 100 - paidPct) : 0;

    return (
        <div className="bg-white shadow-md border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-300">
                <h3 className="text-lg font-semibold text-gray-800">
                    💳 Sales Collection Graph
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                    Paid amount vs pending due balance
                </p>
            </div>

            <div className="p-6 space-y-5">
                <div>
                    <div className="flex justify-between text-xs font-medium text-gray-700 mb-1.5">
                        <span>Paid: {paidPct}%</span>
                        <span>Due: {duePct}%</span>
                    </div>
                    <div className="w-full h-4 bg-gray-100 border border-gray-300 flex overflow-hidden">
                        <div
                            style={{ width: `${paidPct}%` }}
                            className="bg-green-600 h-full transition-all"
                        />
                        <div
                            style={{ width: `${duePct}%` }}
                            className="bg-amber-500 h-full transition-all"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="border border-gray-200 bg-gray-50 p-3">
                        <div className="text-xs text-gray-500">Total Sales</div>
                        <div className="text-base font-bold text-gray-800 mt-1">
                            {formatINR(salesTotal)}
                        </div>
                    </div>
                    <div className="border border-gray-200 bg-gray-50 p-3">
                        <div className="text-xs text-gray-500">Pending Due</div>
                        <div className="text-base font-bold text-amber-700 mt-1">
                            {formatINR(salesDue)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function Dashboard({
    stats = {},
    cashflowSeries = [],
    productions = [],
    recentSales = [],
}) {
    const {
        totalIncome = 0,
        totalExpense = 0,
        netProfit = 0,
        labourExpense = 0,
        salesTotal = 0,
        salesPaid = 0,
        salesDue = 0,
    } = stats;

    const cards = [
        { title: 'Total Income', value: formatINR(totalIncome), icon: '💰' },
        { title: 'Total Expense', value: formatINR(totalExpense), icon: '💸' },
        { title: 'Net Profit', value: formatINR(netProfit), icon: '📈' },
        { title: 'Labour Expense', value: formatINR(labourExpense), icon: '👨‍🌾' },
    ];

    const renderPaymentBadge = (status) => {
        if (status === 'paid') {
            return (
                <span className="inline-block px-3 py-1 text-xs font-semibold rounded-md bg-green-600 text-white">
                    Paid
                </span>
            );
        }
        if (status === 'partially') {
            return (
                <span className="inline-block px-3 py-1 text-xs font-semibold rounded-md bg-amber-500 text-white">
                    Partially
                </span>
            );
        }
        return (
            <span className="inline-block px-3 py-1 text-xs font-semibold rounded-md bg-gray-500 text-white">
                Pending
            </span>
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            <div className="p-4 sm:p-6 space-y-5">
                {/* Page Header (Matches Crop Management Header) */}
                <div className="bg-white shadow-sm border border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b border-gray-300">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Farm Dashboard
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Overview of farm income, expenses, crop production, and sales.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {route().has('crops.index') && (
                                <Link
                                    href={route('crops.index')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition text-sm"
                                >
                                    <i className="fa fa-leaf"></i>
                                    Manage Crops
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {cards.map((card) => (
                        <div
                            key={card.title}
                            className="bg-white shadow-md border border-gray-200 px-6 py-5"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-500">{card.title}</p>
                                    <h3 className="text-2xl font-bold text-gray-800 mt-1.5">
                                        {card.value}
                                    </h3>
                                </div>
                                <div className="text-3xl">{card.icon}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Graphs Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
                    <div className="xl:col-span-2">
                        <IncomeExpenseChart series={cashflowSeries} />
                    </div>
                    <SalesCollectionChart
                        salesTotal={salesTotal}
                        salesPaid={salesPaid}
                        salesDue={salesDue}
                    />
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                    <ProductionChart productions={productions} />

                    {/* Recent Sales Table (Matches Bordered Table Style) */}
                    <div className="bg-white shadow-md border border-gray-200">
                        <div className="px-6 py-4 border-b border-gray-300">
                            <h3 className="text-lg font-semibold text-gray-800">
                                🧾 Recent Sales
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Latest customer and mandi invoices
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left border-collapse">
                                <thead className="bg-gray-100 text-gray-900">
                                    <tr className="border-b border-gray-300">
                                        <th className="px-4 py-3 border border-gray-300 text-right">
                                            SN.
                                        </th>
                                        <th className="px-4 py-3 border border-gray-300">
                                            Invoice / Buyer
                                        </th>
                                        <th className="px-4 py-3 border border-gray-300">
                                            Date
                                        </th>
                                        <th className="px-4 py-3 border border-gray-300 text-right">
                                            Total
                                        </th>
                                        <th className="px-4 py-3 border border-gray-300 text-center">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentSales.length > 0 ? (
                                        recentSales.map((sale, index) => (
                                            <tr
                                                key={sale.id}
                                                className="border-b border-gray-200 hover:bg-gray-50 transition"
                                            >
                                                <td className="px-4 py-3 border border-gray-200 text-right">
                                                    {index + 1}
                                                </td>
                                                <td className="px-4 py-3 border border-gray-200">
                                                    <div className="font-medium text-gray-800">
                                                        {sale.buyer_name}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {sale.invoice_number} ({sale.sale_type})
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 border border-gray-200 text-gray-700">
                                                    {userDateFormat(sale.sale_date)}
                                                </td>
                                                <td className="px-4 py-3 border border-gray-200 text-right font-semibold text-gray-800">
                                                    {formatINR(sale.total_amount)}
                                                </td>
                                                <td className="px-4 py-3 border border-gray-200 text-center">
                                                    {renderPaymentBadge(sale.payment_status)}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="px-4 py-10 text-center text-gray-500 border border-gray-200"
                                            >
                                                No Sales Records Found!
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}