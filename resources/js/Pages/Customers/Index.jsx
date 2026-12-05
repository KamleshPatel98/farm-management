import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';

import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Pagination from '@/Components/Pagination';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Index({ customers, filters = {} }) {
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            mobile: '',
            address: '',
            is_active: true,
        });

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            route('customers.index'),
            {
                search: search,
                status: status,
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

        router.get(
            route('customers.index'),
            {},
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const openCreateModal = () => {
        setEditingCustomer(null);
        clearErrors();
        setData({
            name: '',
            mobile: '',
            address: '',
            is_active: true,
        });
        setIsModalOpen(true);
    };

    const openEditModal = (customer) => {
        setEditingCustomer(customer);
        clearErrors();
        setData({
            name: customer.name ?? '',
            mobile: customer.mobile ?? '',
            address: customer.address ?? '',
            is_active: Boolean(customer.is_active),
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCustomer(null);
        clearErrors();
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (editingCustomer) {
            put(route('customers.update', editingCustomer.id), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('customers.store'), {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Customers" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Customer Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Manage customer records, contact numbers, and addresses.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0c0b32] text-white rounded-md hover:bg-[#17154d] transition"
                        >
                            <i className="fa fa-plus"></i>
                            Add Customer
                        </button>
                    </div>
                </div>

                {/* Customer List Card */}
                <div className="bg-white shadow-md">
                    {/* Search Header */}
                    <div className="px-6 py-4 border-b border-gray-300">
                        <form onSubmit={handleSearch}>
                            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
                                {/* Title */}
                                <div className="xl:w-1/4">
                                    <h3 className="text-xl font-semibold text-gray-800 whitespace-nowrap">
                                        👥 Customers
                                    </h3>
                                </div>

                                {/* Search */}
                                <div className="flex-1">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search name, mobile, or address..."
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    />
                                </div>

                                {/* Status Filter */}
                                <div className="flex-1">
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    >
                                        <option value="">All Status</option>
                                        <option value="1">Active</option>
                                        <option value="0">Inactive</option>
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
                                        Reset
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Customers Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse">
                            <thead className="bg-gray-100 text-gray-900">
                                <tr className="border-b border-gray-300">
                                    <th className="px-4 py-3 border border-gray-300 text-right w-16">
                                        SN.
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Customer Name
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Mobile
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300">
                                        Address
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center w-32">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 border border-gray-300 text-center w-28">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {customers.data.length > 0 ? (
                                    customers.data.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-gray-200 hover:bg-gray-50 transition"
                                        >
                                            <td className="px-4 py-3 border border-gray-200 text-right">
                                                {customers.from + index}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 font-medium text-gray-800">
                                                {item.name}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-gray-700 whitespace-nowrap">
                                                {item.mobile}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-gray-600 max-w-md">
                                                {item.address || '-'}
                                            </td>

                                            <td className="px-4 py-3 border border-gray-200 text-center">
                                                <span
                                                    className={`inline-block px-3 py-1 text-xs font-semibold rounded-md ${item.is_active
                                                        ? 'bg-green-600 text-white'
                                                        : 'bg-red-600 text-white'
                                                        }`}
                                                >
                                                    {item.is_active
                                                        ? 'Active'
                                                        : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="px-4 py-2 border border-gray-200 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditModal(item)
                                                    }
                                                    title="Edit Customer"
                                                    className="inline-flex items-center justify-center
                                                        w-8 h-8
                                                        border border-yellow-500
                                                        text-yellow-500
                                                        rounded-md
                                                        hover:bg-yellow-500 hover:text-white
                                                        focus:outline-none focus:ring-2
                                                        focus:ring-yellow-400
                                                        transition"
                                                >
                                                    <i className="fa fa-edit"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="px-4 py-10 text-center text-gray-500 border border-gray-200"
                                        >
                                            No Customers Found!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-4 py-3">
                        <Pagination links={customers.links} />
                    </div>
                </div>
            </div>

            {/* Add / Edit Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
                    style={{ padding: '16px' }}
                    onClick={closeModal}
                >
                    <div
                        style={{ maxWidth: '450px' }}
                        className="w-full overflow-hidden rounded-lg bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div
                            className="flex items-center justify-between border-b border-gray-200"
                            style={{ padding: '16px 24px' }}
                        >
                            <h3 className="text-lg font-semibold text-gray-800">
                                {editingCustomer
                                    ? 'Edit Customer'
                                    : 'Add Customer'}
                            </h3>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-md text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
                                style={{ padding: '4px 8px' }}
                            >
                                <i className="fa fa-times"></i>
                            </button>
                        </div>

                        {/* Modal Form */}
                        <form onSubmit={handleSubmit}>
                            <div style={{ padding: '20px 24px' }}>
                                {/* Name */}
                                <div style={{ marginBottom: '16px' }}>
                                    <InputLabel htmlFor="name" value="Customer Name" />

                                    <TextInput
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={data.name}
                                        className="mt-1.5 block w-full text-sm"
                                        style={{ padding: '9px 12px' }}
                                        placeholder="e.g. Ramesh Kumar"
                                        onChange={(e) => setData('name', e.target.value)}
                                        isFocused
                                        required
                                    />

                                    <InputError message={errors.name} className="mt-1" />
                                </div>

                                {/* Mobile */}
                                <div style={{ marginBottom: '16px' }}>
                                    <InputLabel htmlFor="mobile" value="Mobile Number" />

                                    <TextInput
                                        id="mobile"
                                        type="text"
                                        name="mobile"
                                        maxLength="15"
                                        value={data.mobile}
                                        className="mt-1.5 block w-full text-sm"
                                        style={{ padding: '9px 12px' }}
                                        placeholder="e.g. 9876543210"
                                        onChange={(e) => setData('mobile', e.target.value)}
                                        required
                                    />

                                    <InputError message={errors.mobile} className="mt-1" />
                                </div>

                                {/* Address */}
                                <div style={{ marginBottom: '16px' }}>
                                    <InputLabel
                                        htmlFor="address"
                                        value="Address (Optional)"
                                    />

                                    <textarea
                                        id="address"
                                        name="address"
                                        rows="3"
                                        value={data.address}
                                        onChange={(e) =>
                                            setData('address', e.target.value)
                                        }
                                        style={{ padding: '9px 12px' }}
                                        placeholder="Village, post, district, or street address..."
                                        className="mt-1.5 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />

                                    <InputError
                                        message={errors.address}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Status */}
                                <div className="flex items-center gap-2">
                                    <input
                                        id="is_active"
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) =>
                                            setData('is_active', e.target.checked)
                                        }
                                        className="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                    />

                                    <label
                                        htmlFor="is_active"
                                        className="text-sm font-medium text-gray-700"
                                    >
                                        Active
                                    </label>
                                </div>

                                <InputError message={errors.is_active} className="mt-1" />
                            </div>

                            {/* Modal Footer */}
                            <div
                                className="flex justify-end gap-3 border-t border-gray-200 bg-gray-50"
                                style={{ padding: '14px 24px' }}
                            >
                                <SecondaryButton type="button" onClick={closeModal}>
                                    Cancel
                                </SecondaryButton>

                                <PrimaryButton disabled={processing}>
                                    <i className="fa fa-save me-1.5"></i>
                                    {processing
                                        ? 'Saving...'
                                        : editingCustomer
                                            ? 'Update Customer'
                                            : 'Save Customer'}
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}