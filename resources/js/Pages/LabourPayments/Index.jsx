import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import DeleteButton from '@/Components/DeleteButton';
import EditButton from '@/Components/EditButton';
import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Index({ payments, labours = [], filters = {} }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [paymentType, setPaymentType] = useState(filters?.payment_type || '');
    const [paymentMode, setPaymentMode] = useState(filters?.payment_mode || '');
    const [labourId, setLabourId] = useState(filters?.labour_id || '');
    const [date, setDate] = useState(filters?.date || '');

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('labour-payments.index'),
            {
                search: search,
                payment_type: paymentType,
                payment_mode: paymentMode,
                labour_id: labourId,
                date: date,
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
        setPaymentType('');
        setPaymentMode('');
        setLabourId('');
        setDate('');

        router.get(
            route('labour-payments.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const getTypeBadge = (type) => {
        switch (type) {
            case 'wage':
                return 'bg-green-600 text-white';
            case 'advance':
                return 'bg-amber-500 text-white';
            case 'liquor':
                return 'bg-red-600 text-white';
            case 'bonus':
                return 'bg-blue-600 text-white';
            case 'settlement':
                return 'bg-gray-800 text-white';
            default:
                return 'bg-gray-500 text-white';
        }
    };

    const formatLabel = (value) => {
        if (!value) return '-';
        return value
            .split('_')
            .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
            .join(' ');
    };

    const formatCurrency = (amount) => {
        if (amount == null || amount === '') return '-';
        return Number(amount).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Labour Payment Management" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Labour Payment Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record, filter, and manage wage payments, advances, and expenses.
                            </p>
                        </div>

                        <Link
                            href={route('labour-payments.create')}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition"
                        >
                            <i className="fa fa-plus"></i>
                            Add Payment
                        </Link>
                    </div>
                </div>

                {/* Payment List Card */}
                <div className="bg-white shadow-md">
                    {/* Search & Filter Header */}
                    <div className="px-6 py-4 border-b border-gray-300">
                        <form onSubmit={handleSearch}>
                            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
                                {/* Title */}
                                <div className="xl:w-1/5">
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        💰 Payment List
                                    </h3>
                                </div>

                                {/* Labour Filter */}
                                <div className="flex-1">
                                    <select
                                        value={labourId}
                                        onChange={(e) => setLabourId(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Labours</option>
                                        {labours.map((labour) => (
                                            <option key={labour.id} value={labour.id}>
                                                {labour.name} {labour.mobile
                                                    ? ` (${labour.mobile})`
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Payment Type Filter */}
                                <div className="flex-1">
                                    <select
                                        value={paymentType}
                                        onChange={(e) => setPaymentType(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Types</option>
                                        <option value="wage">Wage</option>
                                        <option value="advance">Advance</option>
                                        <option value="liquor">Liquor</option>
                                        <option value="bonus">Bonus</option>
                                        <option value="settlement">Settlement</option>
                                    </select>
                                </div>

                                {/* Payment Mode Filter */}
                                <div className="flex-1">
                                    <select
                                        value={paymentMode}
                                        onChange={(e) => setPaymentMode(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Modes</option>
                                        <option value="cash">Cash</option>
                                        <option value="upi">UPI</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="cheque">Cheque</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                {/* Payment Date Filter */}
                                <div className="flex-1">
                                    <input
                                        type="date"
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Buttons */}
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition text-sm"
                                    >
                                        <i className="fa fa-search"></i>
                                        Search
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-400 text-gray-600 rounded-md hover:bg-gray-100 transition text-sm"
                                    >
                                        <i className="fa fa-refresh"></i>
                                        Reset
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Payments Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Payment Date
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Labour
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center">
                                        Type
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Mode
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Reference No.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Notes
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {payments.data.length > 0 ? (
                                    payments.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition"
                                        >
                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {payments.from + index}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 whitespace-nowrap">
                                                {item.payment_date
                                                    ? new Date(item.payment_date).toLocaleDateString('en-GB')
                                                    : '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800">
                                                {item.labour?.name || '-'}
                                                {item.labour?.mobile ? ` (${item.labour.mobile})` : ''}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-center">
                                                <span
                                                    className={`inline-block px-3 py-1 text-xs font-semibold rounded-md ${getTypeBadge(
                                                        item.payment_type
                                                    )}`}
                                                >
                                                    {formatLabel(item.payment_type)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right font-medium text-gray-800">
                                                {formatCurrency(item.amount)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {formatLabel(item.payment_mode)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.reference_no || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 max-w-xs truncate">
                                                {item.notes || '-'}
                                            </td>

                                            <td className="px-4 py-2 border border-gray-200">
                                                <div className="flex justify-center items-center gap-2">
                                                    <EditButton
                                                        href={route('labour-payments.edit', item.id)}
                                                    />

                                                    <DeleteButton
                                                        url={route('labour-payments.destroy', item.id)}
                                                        title="Delete Payment?"
                                                        text="Are you sure you want to delete this payment record? This action cannot be undone."
                                                        successText="Payment record has been deleted successfully."
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="px-4 py-10 text-center text-gray-500 border border-gray-200"
                                        >
                                            No Payment Records Found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={payments.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}