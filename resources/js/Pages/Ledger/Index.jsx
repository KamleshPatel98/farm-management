import { useState } from 'react';
import { Head, router } from '@inertiajs/react';

import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { userDateFormat } from '@/helper';

const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
    }).format(Number(val || 0));

export default function Index({ entries, summary = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || '');
    const [source, setSource] = useState(filters.source || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('ledger.index'),
            {
                search,
                type,
                source,
                start_date: startDate,
                end_date: endDate,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const handleReset = () => {
        setSearch('');
        setType('');
        setSource('');
        setStartDate('');
        setEndDate('');

        router.get(
            route('ledger.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const sourceBadge = (src, label) => {
        const map = {
            income: 'bg-green-600 text-white',
            sale: 'bg-emerald-700 text-white',
            expense: 'bg-red-600 text-white',
            labour: 'bg-amber-600 text-white',
        };
        return (
            <span
                className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-md ${map[src] || 'bg-gray-600 text-white'
                    }`}>
                {label}
            </span>
        );
    };

    return (
        <AuthenticatedLayout>

            <Head title="Farm Ledger" />

            <div className="p-4 sm:p-6 space-y-4">
                {/* Page Header */}
                <div className="bg-white shadow-sm border border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Farm Financial Ledger (Khata)
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Combined statement of all incomes, sales, expenses, and labour payments.
                            </p>
                        </div>

                        <a
                            href={route('ledger.pdf', {
                                search,
                                type,
                                source,
                                start_date: startDate,
                                end_date: endDate,
                            })}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition text-sm"
                            target="_blank"
                        >
                            <i className="fa fa-file-pdf-o"></i>
                            Download PDF
                        </a>
                    </div>
                </div>

                {/* Summary Strip */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white shadow-sm border border-gray-200 px-6 py-4">
                        <div className="text-xs font-medium text-gray-500 uppercase">
                            Total Credit (Jama / In)
                        </div>
                        <div className="text-xl font-bold text-green-700 mt-1">
                            {formatINR(summary.totalCredit)}
                        </div>
                    </div>

                    <div className="bg-white shadow-sm border border-gray-200 px-6 py-4">
                        <div className="text-xs font-medium text-gray-500 uppercase">
                            Total Debit (Kharch / Out)
                        </div>
                        <div className="text-xl font-bold text-red-600 mt-1">
                            {formatINR(summary.totalDebit)}
                        </div>
                    </div>

                    <div className="bg-white shadow-sm border border-gray-200 px-6 py-4">
                        <div className="text-xs font-medium text-gray-500 uppercase">
                            Net Ledger Balance
                        </div>
                        <div
                            className={`text-xl font-bold mt-1 ${Number(summary.netBalance) >= 0 ? 'text-gray-900' : 'text-red-700'
                                }`}
                        >
                            {formatINR(summary.netBalance)}
                        </div>
                    </div>
                </div>

                {/* Ledger Table Card */}
                <div className="bg-white shadow-md">
                    {/* Filter Header */}
                    <div className="px-6 py-4 border-b border-gray-300">
                        <form onSubmit={handleSearch} className="space-y-3">
                            {/* Line 1: 4 Parts */}
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-center">
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        📒 Ledger Entries
                                    </h3>
                                </div>

                                <div>
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search title, buyer, vendor, invoice..."
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <select
                                        value={type}
                                        onChange={(e) => setType(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Types</option>
                                        <option value="credit">Credit (In)</option>
                                        <option value="debit">Debit (Out)</option>
                                    </select>
                                </div>

                                <div>
                                    <select
                                        value={source}
                                        onChange={(e) => setSource(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Modules</option>
                                        <option value="income">Income</option>
                                        <option value="sale">Sales</option>
                                        <option value="expense">Expense</option>
                                        <option value="labour">Labour</option>
                                    </select>
                                </div>
                            </div>

                            {/* Line 2: 4 Parts (First part blank space) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 items-center">
                                <div className="hidden xl:block" aria-hidden="true"></div>

                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-500 shrink-0">From:</span>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-500 shrink-0">To:</span>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                <div className="flex gap-2 xl:justify-end">
                                    <button
                                        type="submit"
                                        className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition text-sm"
                                    >
                                        <i className="fa fa-search"></i>
                                        Filter
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-gray-400 text-gray-600 rounded-md hover:bg-gray-100 transition text-sm"
                                    >
                                        <i className="fa fa-refresh"></i>
                                        Reset
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Bordered Ledger Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 whitespace-nowrap">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Module
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Particulars / Description
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Party / Category
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Mode / Ref
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right text-green-800">
                                        Credit (+)
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right text-red-700">
                                        Debit (-)
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Balance
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {entries.data.length > 0 ? (
                                    entries.data.map((row, index) => (
                                        <tr
                                            key={row.uid}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition">
                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {(entries.from || 1) + index}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 whitespace-nowrap text-gray-700">
                                                {userDateFormat(row.date)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {sourceBadge(row.source, row.source_label)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800">
                                                {row.title}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-gray-700">
                                                {row.party}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-xs text-gray-600 uppercase">
                                                {row.payment_mode}
                                                {row.reference && row.reference !== '-' ? (
                                                    <span className="block text-gray-400 normal-case">
                                                        Ref: {row.reference}
                                                    </span>
                                                ) : null}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right font-semibold text-green-700 whitespace-nowrap">
                                                {row.credit > 0 ? formatINR(row.credit) : '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right font-semibold text-red-600 whitespace-nowrap">
                                                {row.debit > 0 ? formatINR(row.debit) : '-'}
                                            </td>

                                            <td
                                                className={`px-4 py-3 border border-gray-200 text-right font-bold whitespace-nowrap ${row.balance >= 0 ? 'text-gray-900' : 'text-red-700'
                                                    }`}
                                            >
                                                {formatINR(row.balance)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="px-4 py-10 text-center text-gray-500 border border-gray-200">
                                            No Ledger Transactions Found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={entries.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}