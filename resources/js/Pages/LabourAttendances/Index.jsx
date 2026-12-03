import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import DeleteButton from '@/Components/DeleteButton';
import EditButton from '@/Components/EditButton';
import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Index({ attendances, labours = [], filters = {} }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [labourId, setLabourId] = useState(filters?.labour_id || '');
    const [date, setDate] = useState(filters?.date || '');

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('labour-attendances.index'),
            {
                search: search,
                status: status,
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
        setStatus('');
        setLabourId('');
        setDate('');

        router.get(
            route('labour-attendances.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const getStatusBadge = (itemStatus) => {
        switch (itemStatus) {
            case 'present':
                return 'bg-green-600 text-white';
            case 'half_day':
                return 'bg-amber-500 text-white';
            case 'absent':
                return 'bg-red-600 text-white';
            default:
                return 'bg-gray-500 text-white';
        }
    };

    const formatStatusLabel = (itemStatus) => {
        if (!itemStatus) return '-';
        return itemStatus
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
            <Head title="Labour Attendance Management" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Labour Attendance Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record, filter, and manage daily labour attendance and wages.
                            </p>
                        </div>

                        <Link
                            href={route('labour-attendances.create')}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition"
                        >
                            <i className="fa fa-plus"></i>
                            Add Attendance
                        </Link>
                    </div>
                </div>

                {/* Attendance List Card */}
                <div className="bg-white shadow-md">
                    {/* Search & Filter Header */}
                    <div className="px-6 py-4 border-b border-gray-300">
                        <form onSubmit={handleSearch}>
                            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
                                {/* Title */}
                                <div className="xl:w-1/5">
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        📋 Attendance List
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
                                                {labour.name} - {labour.mobile}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Status Filter */}
                                <div className="flex-1">
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Status</option>
                                        <option value="present">Present</option>
                                        <option value="half_day">Half Day</option>
                                        <option value="absent">Absent</option>
                                    </select>
                                </div>

                                {/* Work Date Filter */}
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

                    {/* Attendance Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Work Date
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Labour
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Field
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Field Crop
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Wage Rate
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Total Amount
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center">
                                        Status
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
                                {attendances.data.length > 0 ? (
                                    attendances.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition"
                                        >
                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {attendances.from + index}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 whitespace-nowrap">
                                                {item.work_date
                                                    ? new Date(item.work_date).toLocaleDateString('en-GB')
                                                    : '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800">
                                                {item.labour?.name || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.field?.name || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.field_crop?.crop?.name ||
                                                    item.fieldCrop?.crop?.name ||
                                                    item.field_crop?.season ||
                                                    item.fieldCrop?.season ||
                                                    '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {formatCurrency(item.wage_rate)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right font-medium text-gray-800">
                                                {formatCurrency(item.total_amount)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-center">
                                                <span
                                                    className={`inline-block px-3 py-1 text-xs font-semibold rounded-md ${getStatusBadge(
                                                        item.status
                                                    )}`}
                                                >
                                                    {formatStatusLabel(item.status)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 max-w-xs truncate">
                                                {item.notes || '-'}
                                            </td>

                                            <td className="px-4 py-2 border border-gray-200">
                                                <div className="flex justify-center items-center gap-2">
                                                    <EditButton
                                                        href={route('labour-attendances.edit', item.id)}
                                                    />

                                                    <DeleteButton
                                                        url={route('labour-attendances.destroy', item.id)}
                                                        title="Delete Attendance?"
                                                        text="Are you sure you want to delete this attendance record? This action cannot be undone."
                                                        successText="Attendance record has been deleted successfully."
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
                                            No Attendance Records Found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={attendances.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}