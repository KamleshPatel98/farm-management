import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';

import DeleteButton from '@/Components/DeleteButton';
import EditButton from '@/Components/EditButton';
import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Index({ productions, units = {}, fieldCrops = [], filters = {} }) {
    const [from, setFrom] = useState(filters?.from || '');
    const [to, setTo] = useState(filters?.to || '');
    const [search, setSearch] = useState(filters?.search || '');
    const [fieldCropId, setFieldCropId] = useState(filters?.field_crop_id || '');
    const [unit, setUnit] = useState(filters?.unit || '');

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('productions.index'),
            {
                search,
                field_crop_id: fieldCropId,
                unit,
                from,
                to,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const handleReset = () => {
        setFrom('');
        setTo('');
        setSearch('');
        setFieldCropId('');
        setUnit('');

        router.get(
            route('productions.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const formatUnit = (value) => {
        if (!value) return '-';

        return units[value] || value.charAt(0).toUpperCase() + value.slice(1);
    };

    const formatQuantity = (quantity) => {
        const numeric = Number(quantity);

        if (Number.isNaN(numeric)) return '-';

        return numeric.toLocaleString('en-IN', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 3,
        });
    };

    const formatFieldCrop = (fieldCrop) => {
        if (!fieldCrop) return '-';

        const cropName = fieldCrop.crop?.name;
        const fieldName = fieldCrop.field?.name;
        const farmName = fieldCrop.field?.farm?.name;

        const location = [fieldName, farmName].filter(Boolean).join(' - ');

        if (cropName && location) return `${cropName} (${location})`;
        return cropName || location || `Field Crop #${fieldCrop.id}`;
    };

    return (
        <AuthenticatedLayout>
            <Head title="Production Management" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Production Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Track, filter, and manage crop harvest and yield records.
                            </p>
                        </div>

                        <Link
                            href={route('productions.create')}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition"
                        >
                            <i className="fa fa-plus"></i>
                            Add Production
                        </Link>
                    </div>
                </div>

                {/* Production List Card */}
                <div className="bg-white shadow-md">
                    {/* Search Header */}
                    <div className="px-6 py-4 border-b border-gray-300">
                        <form onSubmit={handleSearch}>
                            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
                                {/* Title */}
                                <div className="flex-1">
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        🌾 Production List
                                    </h3>
                                </div>

                                {/* From Date */}
                                <div className="flex-1">
                                    <input
                                        type="date"
                                        value={from}
                                        onChange={(e) => setFrom(e.target.value)}
                                        aria-label="From Harvest Date"
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* To Date */}
                                <div className="flex-1">
                                    <input
                                        type="date"
                                        value={to}
                                        onChange={(e) => setTo(e.target.value)}
                                        aria-label="To Harvest Date"
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Search */}
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search by crop, field, farm, quality, or notes..."
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Field Crop Filter */}
                                <div className="flex-1">
                                    <select
                                        value={fieldCropId}
                                        onChange={(e) => setFieldCropId(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Field Crops</option>
                                        {fieldCrops.map((fieldCrop) => (
                                            <option key={fieldCrop.id} value={fieldCrop.id}>
                                                {formatFieldCrop(fieldCrop)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Unit Filter */}
                                <div className="flex-1">
                                    <select
                                        value={unit}
                                        onChange={(e) => setUnit(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Units</option>
                                        {Object.entries(units).map(([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ))}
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

                    {/* Productions Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Harvest Date
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Field Crop
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-right">
                                        Quantity
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Unit
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Quality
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
                                {productions.data.length > 0 ? (
                                    productions.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition"
                                        >
                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {productions.from + index}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 whitespace-nowrap">
                                                {item.harvest_date
                                                    ? new Date(item.harvest_date).toLocaleDateString('en-GB')
                                                    : '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800">
                                                {formatFieldCrop(item.field_crop)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-right font-semibold text-gray-900 whitespace-nowrap">
                                                {formatQuantity(item.quantity)}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-800">
                                                    {formatUnit(item.unit)}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200">
                                                {item.quality || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 max-w-xs truncate">
                                                {item.notes || '-'}
                                            </td>

                                            <td className="px-4 py-2 border border-gray-200">
                                                <div className="flex justify-center items-center gap-2">
                                                    <EditButton
                                                        href={route('productions.edit', item.id)}
                                                    />

                                                    <DeleteButton
                                                        url={route('productions.destroy', item.id)}
                                                        title="Delete Production?"
                                                        text="Are you sure you want to delete this production record? This action cannot be undone."
                                                        successText="Production record has been deleted successfully."
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="px-4 py-10 text-center text-gray-500 border border-gray-200"
                                        >
                                            No Productions Found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={productions.links} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}