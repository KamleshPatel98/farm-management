import { Fragment, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Index({ sales, customers = [], filters = {}, company = null }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [saleType, setSaleType] = useState(filters?.sale_type || '');
    const [paymentStatus, setPaymentStatus] = useState(
        filters?.payment_status || ''
    );
    const [customerId, setCustomerId] = useState(filters?.customer_id || '');
    const [fromDate, setFromDate] = useState(filters?.from_date || '');
    const [toDate, setToDate] = useState(filters?.to_date || '');
    const [expandedRows, setExpandedRows] = useState({});

    const toggleRow = (id) => {
        setExpandedRows((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('sales.index'),
            {
                search,
                sale_type: saleType,
                payment_status: paymentStatus,
                from_date: fromDate,
                to_date: toDate,
                customer_id: customerId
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
        setSaleType('');
        setPaymentStatus('');
        setCustomerId('');
        setFromDate('');
        setToDate('');

        router.get(
            route('sales.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const handleDelete = (id) => {
        if (!confirm('Are you sure you want to delete this sale?')) {
            return;
        }

        router.delete(route('sales.destroy', id), {
            preserveScroll: true,
        });
    };

    const formatCurrency = (value) => {
        const num = Number(value ?? 0);
        return `₹${num.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const formatDate = (dateValue) => {
        if (!dateValue) return '-';
        return String(dateValue).slice(0, 10);
    };

    const renderStatusBadge = (status) => {
        if (status === 'paid') {
            return (
                <span className="inline-block px-3 py-1 text-xs font-semibold rounded-md bg-green-600 text-white">
                    Paid
                </span>
            );
        }

        if (status === 'partially') {
            return (
                <span className="inline-block px-3 py-1 text-xs font-semibold rounded-md bg-yellow-500 text-white">
                    Partial
                </span>
            );
        }

        return (
            <span className="inline-block px-3 py-1 text-xs font-semibold rounded-md bg-red-600 text-white">
                Pending
            </span>
        );
    };

    const getWhatsAppDueUrl = (row) => {
        const due = Number(row.due_amount || 0);
        if (due <= 0) return null;

        const partyName =
            row.sale_type === 'mandi'
                ? row.buyer_name || 'Mandi Buyer'
                : row.customer?.name || row.buyer_name || 'Customer';

        const message = [
            `Namaste ${partyName},`,
            company?.company_name ? `From: ${company.company_name}` : null,
            company?.company_mobile ? `Mobile: ${company.company_mobile}` : null,
            company?.company_address ? `Address: ${company.company_address}` : null,
            `Invoice No: ${row.invoice_number}`,
            `Sale Date: ${formatDate(row.sale_date)}`,
            `Total Amount: ${formatCurrency(row.total_amount)}`,
            `Paid Amount: ${formatCurrency(row.paid_amount)}`,
            `Pending Due Amount: ${formatCurrency(due)}`,
            `Please arrange payment at your earliest convenience. Thank you.`,
        ]
            .filter(Boolean)
            .join('\n');

        const rawPhone = row.sale_type === 'customer' ? row.customer?.mobile || '' : '';
        const digitsOnly = String(rawPhone).replace(/\D/g, '');

        let phoneParam = '';
        if (digitsOnly.length === 10) {
            phoneParam = `91${digitsOnly}`;
        } else if (digitsOnly.length > 10) {
            phoneParam = digitsOnly;
        }

        const encodedText = encodeURIComponent(message);
        return phoneParam
            ? `https://wa.me/${phoneParam}?text=${encodedText}`
            : `https://wa.me/?text=${encodedText}`;
    };

    return (
        <AuthenticatedLayout>
            <Head title="Sale Management" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Sale Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Manage farm crop sales for customers and mandi buyers.
                            </p>
                        </div>

                        <Link
                            href={route('sales.create')}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition"
                        >
                            <i className="fa fa-plus"></i>
                            Add Sale
                        </Link>
                    </div>
                </div>

                {/* Sales List Card */}
                <div className="bg-white shadow-md">
                    {/* Search & Filter Header */}
                    <div className="px-6 py-4 bg-white border-b border-gray-200">
                        <form onSubmit={handleSearch} className="space-y-3">
                            {/* Top Row: Heading, Search Box & Primary Actions */}
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        🌾 Crop Sales
                                    </h3>
                                </div>

                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-3xl lg:justify-end">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder="Search invoice no, customer, mobile, or mandi..."
                                            className="w-full h-10 border border-gray-300 rounded-md px-3.5 text-sm text-gray-800 placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="submit"
                                            className="h-10 inline-flex items-center justify-center gap-2 px-4 bg-[#0c0b32] text-white font-medium rounded-md hover:bg-[#17154d] transition text-sm cursor-pointer"
                                        >
                                            <i className="fa fa-search"></i>
                                            Search
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleReset}
                                            className="h-10 inline-flex items-center justify-center gap-2 px-3.5 border border-gray-300 bg-white text-gray-700 font-medium rounded-md hover:bg-gray-50 transition text-sm cursor-pointer"
                                        >
                                            <i className="fa fa-refresh"></i>
                                            Reset
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Row: Filters (Sale Type, Customer, Status, Date Range) */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-gray-100">
                                {/* Sale Type */}
                                <div>
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Sale Type
                                    </label>
                                    <select
                                        value={saleType}
                                        onChange={(e) => setSaleType(e.target.value)}
                                        className="w-full h-9 border border-gray-300 rounded-md px-2.5 text-sm text-gray-700 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition"
                                    >
                                        <option value="">All Sale Types</option>
                                        <option value="customer">Customer</option>
                                        <option value="mandi">Mandi</option>
                                    </select>
                                </div>

                                {/* Customer */}
                                <div>
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Customer
                                    </label>
                                    <select
                                        value={customerId}
                                        onChange={(e) => setCustomerId(e.target.value)}
                                        className="w-full h-9 border border-gray-300 rounded-md px-2.5 text-sm text-gray-700 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition"
                                    >
                                        <option value="">All Customers</option>
                                        {customers.map((customer) => (
                                            <option key={customer.id} value={customer.id}>
                                                {customer.name}
                                                {customer.mobile ? ` (${customer.mobile})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Payment Status */}
                                <div>
                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                                        Payment Status
                                    </label>
                                    <select
                                        value={paymentStatus}
                                        onChange={(e) => setPaymentStatus(e.target.value)}
                                        className="w-full h-9 border border-gray-300 rounded-md px-2.5 text-sm text-gray-700 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition"
                                    >
                                        <option value="">All Status</option>
                                        <option value="pending">Pending</option>
                                        <option value="partially">Partially</option>
                                        <option value="paid">Paid</option>
                                    </select>
                                </div>

                                {/* From Date */}
                                <div>
                                    <label
                                        htmlFor="from_date"
                                        className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1"
                                    >
                                        From Date
                                    </label>
                                    <input
                                        id="from_date"
                                        type="date"
                                        value={fromDate}
                                        max={toDate || undefined}
                                        onChange={(e) => setFromDate(e.target.value)}
                                        className="w-full h-9 border border-gray-300 rounded-md px-2.5 text-sm text-gray-700 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition"
                                    />
                                </div>

                                {/* To Date */}
                                <div>
                                    <label
                                        htmlFor="to_date"
                                        className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1"
                                    >
                                        To Date
                                    </label>
                                    <input
                                        id="to_date"
                                        type="date"
                                        value={toDate}
                                        min={fromDate || undefined}
                                        onChange={(e) => setToDate(e.target.value)}
                                        className="w-full h-9 border border-gray-300 rounded-md px-2.5 text-sm text-gray-700 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none transition"
                                    />
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Sales Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right w-14">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Invoice
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center">
                                        Type
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Customer / Mandi
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Total
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Paid
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Due
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center w-28">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center w-36">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {sales.data.length > 0 ? (
                                    sales.data.map((row, index) => {
                                        const isExpanded = Boolean(expandedRows[row.id]);
                                        const items = row.items || [];
                                        const payments = row.payments || [];

                                        return (
                                            <Fragment key={row.id}>
                                                <tr className="border-b border-gray-200 hover:bg-gray-50 transition">
                                                    <td className="px-4 py-3 border border-gray-200 text-right">
                                                        {(sales.from || 1) + index}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800 whitespace-nowrap">
                                                        {row.invoice_number}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-gray-700 whitespace-nowrap">
                                                        {formatDate(row.sale_date)}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-center">
                                                        {row.sale_type === 'mandi' ? (
                                                            <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded bg-blue-100 text-blue-800">
                                                                Mandi
                                                            </span>
                                                        ) : (
                                                            <span className="inline-block px-2.5 py-0.5 text-xs font-semibold rounded bg-gray-200 text-gray-800">
                                                                Customer
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-gray-800">
                                                        {row.sale_type === 'mandi' ? (
                                                            row.buyer_name || 'Mandi Sale'
                                                        ) : (
                                                            <>
                                                                {row.customer?.name ||
                                                                    row.buyer_name ||
                                                                    '-'}
                                                                {row.customer?.mobile && (
                                                                    <span className="text-gray-500 text-xs ml-1">
                                                                        ({row.customer.mobile})
                                                                    </span>
                                                                )}
                                                            </>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-right font-medium text-gray-800 whitespace-nowrap">
                                                        {formatCurrency(row.total_amount)}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-right text-green-700 whitespace-nowrap">
                                                        {formatCurrency(row.paid_amount)}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-right text-red-600 whitespace-nowrap">
                                                        {formatCurrency(row.due_amount)}
                                                    </td>

                                                    <td className="px-4 py-3 border border-gray-200 text-center">
                                                        {renderStatusBadge(
                                                            row.payment_status
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-2 border border-gray-200 text-center">
                                                        <div className="inline-flex items-center justify-center gap-1.5">

                                                            {Number(row.due_amount) > 0 && row.sale_type === 'customer' && (
                                                                <a
                                                                    href={getWhatsAppDueUrl(row)}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title="Share Due Reminder on WhatsApp"
                                                                    className="inline-flex items-center justify-center w-8 h-8 border border-emerald-600 text-emerald-600 rounded-md hover:bg-emerald-600 hover:text-white transition"
                                                                >
                                                                    <i className="fa fa-whatsapp"></i>
                                                                </a>
                                                            )}

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleRow(row.id)
                                                                }
                                                                title="View Items & Payments"
                                                                className="inline-flex items-center justify-center w-8 h-8 border border-blue-500 text-blue-500 rounded-md hover:bg-blue-500 hover:text-white transition"
                                                            >
                                                                <i
                                                                    className={`fa ${isExpanded
                                                                        ? 'fa-eye-slash'
                                                                        : 'fa-eye'
                                                                        }`}
                                                                ></i>
                                                            </button>

                                                            <Link
                                                                href={route(
                                                                    'sales.edit',
                                                                    row.id
                                                                )}
                                                                title="Edit Sale"
                                                                className="inline-flex items-center justify-center w-8 h-8 border border-yellow-500 text-yellow-500 rounded-md hover:bg-yellow-500 hover:text-white transition"
                                                            >
                                                                <i className="fa fa-edit"></i>
                                                            </Link>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDelete(row.id)
                                                                }
                                                                title="Delete Sale"
                                                                className="inline-flex items-center justify-center w-8 h-8 border border-red-500 text-red-500 rounded-md hover:bg-red-500 hover:text-white transition"
                                                            >
                                                                <i className="fa fa-trash"></i>
                                                            </button>

                                                            {/* A4 Invoice Link */}
                                                            <a
                                                                href={route('sales.invoice', row.id)}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center justify-center w-8 h-8 border border-indigo-500 text-indigo-500 rounded-md hover:bg-indigo-500 hover:text-white transition"
                                                                title="Print A4 Invoice"
                                                            >
                                                                <i className="fa fa-file-pdf-o"></i>
                                                            </a>

                                                            {/* Thermal Receipt Link */}
                                                            <a
                                                                href={route('sales.receipt', row.id)}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center justify-center w-8 h-8 border border-gray-500 text-gray-600 rounded-md hover:bg-gray-600 hover:text-white transition"
                                                                title="Print Thermal Receipt"
                                                            >
                                                                <i className="fa fa-print"></i>
                                                            </a>
                                                        </div>
                                                    </td>
                                                </tr>

                                                {/* Expandable Row: Summary, Sale Items & Sale Payments */}
                                                {isExpanded && (
                                                    <tr className="bg-gray-50 border-b border-gray-300">
                                                        <td
                                                            colSpan="10"
                                                            className="px-6 py-4 border border-gray-200"
                                                        >
                                                            {/* Summary Strip */}
                                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-md border border-gray-200 text-xs sm:text-sm">
                                                                <div>
                                                                    <span className="font-semibold text-gray-700">
                                                                        Subtotal:{' '}
                                                                    </span>
                                                                    <span>
                                                                        {formatCurrency(
                                                                            row.subtotal
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="font-semibold text-gray-700">
                                                                        Discount:{' '}
                                                                    </span>
                                                                    <span>
                                                                        {formatCurrency(
                                                                            row.discount
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <span className="font-semibold text-gray-700">
                                                                        Total Amount:{' '}
                                                                    </span>
                                                                    <span className="font-semibold">
                                                                        {formatCurrency(
                                                                            row.total_amount
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <div className="sm:col-span-3 text-gray-600">
                                                                    <span className="font-semibold text-gray-700">
                                                                        Notes:{' '}
                                                                    </span>
                                                                    {row.notes || '-'}
                                                                </div>
                                                            </div>

                                                            {/* Sale Items Table */}
                                                            <div className="mt-4">
                                                                <h4 className="text-sm font-semibold text-gray-800 mb-2">
                                                                    Sale Items
                                                                </h4>
                                                                <div className="overflow-x-auto bg-white rounded-md border border-gray-200">
                                                                    <table className="w-full text-xs sm:text-sm border-collapse">
                                                                        <thead className="bg-gray-100 text-gray-800">
                                                                            <tr>
                                                                                <th className="px-3 py-2 border border-gray-200 text-right w-12">
                                                                                    #
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200">
                                                                                    Crop
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200 text-right">
                                                                                    Quantity
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200">
                                                                                    Unit
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200 text-right">
                                                                                    Rate
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200 text-right">
                                                                                    Amount
                                                                                </th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {items.length > 0 ? (
                                                                                items.map(
                                                                                    (
                                                                                        item,
                                                                                        idx
                                                                                    ) => (
                                                                                        <tr
                                                                                            key={
                                                                                                item.id
                                                                                            }
                                                                                        >
                                                                                            <td className="px-3 py-2 border border-gray-200 text-right">
                                                                                                {idx +
                                                                                                    1}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200 font-medium">
                                                                                                {item
                                                                                                    .crop
                                                                                                    ?.name ||
                                                                                                    '-'}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200 text-right">
                                                                                                {Number(
                                                                                                    item.quantity
                                                                                                ).toFixed(
                                                                                                    3
                                                                                                )}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200">
                                                                                                {
                                                                                                    item.unit
                                                                                                }
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200 text-right">
                                                                                                {formatCurrency(
                                                                                                    item.rate
                                                                                                )}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200 text-right font-semibold">
                                                                                                {formatCurrency(
                                                                                                    item.amount
                                                                                                )}
                                                                                            </td>
                                                                                        </tr>
                                                                                    )
                                                                                )
                                                                            ) : (
                                                                                <tr>
                                                                                    <td
                                                                                        colSpan="6"
                                                                                        className="px-3 py-3 text-center text-gray-500"
                                                                                    >
                                                                                        No items
                                                                                        found.
                                                                                    </td>
                                                                                </tr>
                                                                            )}
                                                                        </tbody>
                                                                    </table>
                                                                </div>
                                                            </div>

                                                            {/* Sale Payments Table */}
                                                            <div className="mt-4">
                                                                <h4 className="text-sm font-semibold text-gray-800 mb-2">
                                                                    Sale Payments
                                                                </h4>
                                                                <div className="overflow-x-auto bg-white rounded-md border border-gray-200">
                                                                    <table className="w-full text-xs sm:text-sm border-collapse">
                                                                        <thead className="bg-gray-100 text-gray-800">
                                                                            <tr>
                                                                                <th className="px-3 py-2 border border-gray-200 text-right w-12">
                                                                                    #
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200">
                                                                                    Date
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200">
                                                                                    Payment Mode
                                                                                </th>
                                                                                <th className="px-3 py-2 border border-gray-200 text-right">
                                                                                    Amount
                                                                                </th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {payments.length >
                                                                                0 ? (
                                                                                payments.map(
                                                                                    (
                                                                                        payment,
                                                                                        idx
                                                                                    ) => (
                                                                                        <tr
                                                                                            key={
                                                                                                payment.id
                                                                                            }
                                                                                        >
                                                                                            <td className="px-3 py-2 border border-gray-200 text-right">
                                                                                                {idx +
                                                                                                    1}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200">
                                                                                                {formatDate(
                                                                                                    payment.date
                                                                                                )}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200 uppercase">
                                                                                                {payment.payment_mode ||
                                                                                                    '-'}
                                                                                            </td>
                                                                                            <td className="px-3 py-2 border border-gray-200 text-right font-medium">
                                                                                                {formatCurrency(
                                                                                                    payment.amount
                                                                                                )}
                                                                                            </td>
                                                                                        </tr>
                                                                                    )
                                                                                )
                                                                            ) : (
                                                                                <tr>
                                                                                    <td
                                                                                        colSpan="4"
                                                                                        className="px-3 py-3 text-center text-gray-500"
                                                                                    >
                                                                                        No
                                                                                        payment
                                                                                        records
                                                                                        found.
                                                                                    </td>
                                                                                </tr>
                                                                            )}
                                                                        </tbody>
                                                                    </table>
                                                                </div>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </Fragment>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="10"
                                            className="px-4 py-10 text-center text-gray-500 border border-gray-200"
                                        >
                                            No sale records found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={sales.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}