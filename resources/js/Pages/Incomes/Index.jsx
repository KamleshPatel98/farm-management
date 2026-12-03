import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import DeleteButton from '@/Components/DeleteButton';
import EditButton from '@/Components/EditButton';
import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Index({ incomes, categories = [], filters = {} }) {
    const [from, setFrom] = useState(filters?.from || '');
    const [to, setTo] = useState(filters?.to || '');
    const [search, setSearch] = useState(filters?.search || '');
    const [incomeCategoryId, setIncomeCategoryId] = useState(
        filters?.income_category_id || ''
    );
    const [paymentMode, setPaymentMode] = useState(filters?.payment_mode || '');

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('incomes.index'),
            {
                search,
                income_category_id: incomeCategoryId,
                payment_mode: paymentMode,
                from: from,
                to: to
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
        setIncomeCategoryId('');
        setPaymentMode('');

        router.get(
            route('incomes.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const formatPaymentMode = (mode) => {
        if (!mode) return '-';

        return mode
            .split('_')
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const formatAmount = (amount) => {
        const numeric = Number(amount);

        if (Number.isNaN(numeric)) return '-';

        return numeric.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const formatFieldCrop = (fieldCrop) => {
        if (!fieldCrop) return '-';

        const cropName = fieldCrop.crop?.name;
        const fieldName = fieldCrop.field?.name;
        const farmName = fieldCrop.field?.farm?.name;

        const location = [fieldName, farmName].filter(Boolean).join(' - ');

        if (cropName && location) return `${cropName} (${location})`;
        return cropName || location || '-';
    };

    return (
        <AuthenticatedLayout>
            <Head title="Income Management" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Income Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Track, filter, and manage farm and general income records.
                            </p>
                        </div>

                        <Link
                            href={route('incomes.create')}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition"
                        >
                            <i className="fa fa-plus"></i>
                            Add Income
                        </Link>
                    </div>
                </div>

                {/* Income List Card */}
                <div className="bg-white shadow-md">
                    {/* Search Header */}
                    <div className="px-6 py-4 border-b border-gray-300">
                        <form onSubmit={handleSearch}>
                            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
                                {/* Title */}
                                <div className="flex-1">
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        💰 Income List
                                    </h3>
                                </div>

                                {/* Search */}
                                <div className="flex-1">
                                    <input
                                        type="date"
                                        value={from}
                                        onChange={(e) => setFrom(e.target.value)}
                                        placeholder="Search by title, source, reference, category, or crop..."
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Search */}
                                <div className="flex-1">
                                    <input
                                        type="date"
                                        value={to}
                                        onChange={(e) => setTo(e.target.value)}
                                        placeholder="Search by title, source, reference, category, or crop..."
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Search */}
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search by title, source, reference, category, or crop..."
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Category Filter */}
                                <div className="flex-1">
                                    <select
                                        value={incomeCategoryId}
                                        onChange={(e) => setIncomeCategoryId(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Categories</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Payment Mode Filter */}
                                <div className="flex-1">
                                    <select
                                        value={paymentMode}
                                        onChange={(e) => setPaymentMode(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Payment Modes</option>
                                        <option value="cash">Cash</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="upi">UPI</option>
                                        <option value="cheque">Cheque</option>
                                        <option value="card">Card</option>
                                        <option value="other">Other</option>
                                    </select>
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

                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Incomes Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Title
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Category
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Field Crop
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Source
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Payment Mode
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Reference No.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Amount
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {incomes.data.length > 0 ? (
                                    incomes.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition"
                                        >
                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {incomes.from + index}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 whitespace-nowrap">
                                                {item.income_date
                                                    ? new Date(item.income_date).toLocaleDateString('en-GB')
                                                    : '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800">
                                                {item.title || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.income_category?.name || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {formatFieldCrop(item.field_crop)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.source_name || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-800">
                                                    {formatPaymentMode(item.payment_mode)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.reference_no || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right font-semibold text-gray-900 whitespace-nowrap">
                                                {formatAmount(item.amount)}
                                            </td>

                                            <td className="px-4 py-2 border border-gray-200">
                                                <div className="flex justify-center items-center gap-2">
                                                    <EditButton
                                                        href={route('incomes.edit', item.id)}
                                                    />

                                                    <DeleteButton
                                                        url={route('incomes.destroy', item.id)}
                                                        title="Delete Income?"
                                                        text="Are you sure you want to delete this income record? This action cannot be undone."
                                                        successText="Income has been deleted successfully."
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="10"
                                            className="px-4 py-10 text-center text-gray-500 border border-gray-200"
                                        >
                                            No Incomes Found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={incomes.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}