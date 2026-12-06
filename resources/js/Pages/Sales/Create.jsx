import { useEffect, useMemo } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const createEmptyItem = () => ({
    crop_id: '',
    quantity: '',
    unit: 'kg',
    rate: '',
});

export default function Form({ sale = null, customers = [], crops = [], units = {}, nextInvoiceNumber = '' }) {
    const isEditing = Boolean(sale?.id);
    const today = new Date().toISOString().slice(0, 10);

    const initialItems = useMemo(() => {
        if (sale?.items?.length) {
            return sale.items.map((item) => ({
                crop_id: item.crop_id ? String(item.crop_id) : '',
                quantity: item.quantity ?? '',
                unit: item.unit || 'kg',
                rate: item.rate ?? '',
            }));
        }
        return [createEmptyItem()];
    }, [sale]);

    const { data, setData, post, put, processing, errors } = useForm({
        sale_type: sale?.sale_type || 'customer',
        customer_mode: 'existing', // 'existing' | 'new'
        customer_id: sale?.customer_id ? String(sale.customer_id) : '',
        new_customer_name: '',
        new_customer_mobile: '',
        new_customer_address: '',
        buyer_name: sale?.buyer_name || '',
        invoice_number: sale?.invoice_number || nextInvoiceNumber || '',
        sale_date: sale?.sale_date ? String(sale.sale_date).slice(0, 10) : today,
        discount: sale?.discount ?? 0,
        paid_amount: isEditing ? 0 : (sale?.paid_amount ?? 0),
        new_payment: 0,
        payment_mode: sale?.payment_method || '',
        payment_date: today,
        notes: sale?.notes || '',
        items: initialItems,
        items_json: JSON.stringify(initialItems),
    });

    const calculations = useMemo(() => {
        let subtotal = 0;

        const computedItems = (data.items || []).map((item) => {
            const qty = parseFloat(item.quantity) || 0;
            const rate = parseFloat(item.rate) || 0;
            const amount = Number((qty * rate).toFixed(2));
            subtotal += amount;
            return { ...item, amount };
        });

        subtotal = Number(subtotal.toFixed(2));
        const discount = Math.min(Math.max(parseFloat(data.discount) || 0, 0), subtotal);
        const totalAmount = Number(Math.max(0, subtotal - discount).toFixed(2));

        const existingPaid = isEditing ? Number(sale?.paid_amount ?? 0) : 0;
        const currentInputPaid = isEditing
            ? Math.max(parseFloat(data.new_payment) || 0, 0)
            : Math.max(parseFloat(data.paid_amount) || 0, 0);

        const totalPaid = Math.min(Number((existingPaid + currentInputPaid).toFixed(2)), totalAmount);
        const dueAmount = Number(Math.max(0, totalAmount - totalPaid).toFixed(2));

        return {
            computedItems,
            subtotal,
            discount,
            totalAmount,
            existingPaid,
            totalPaid,
            dueAmount,
        };
    }, [data.items, data.discount, data.paid_amount, data.new_payment, isEditing, sale]);

    useEffect(() => {
        const serialized = JSON.stringify(calculations.computedItems);
        if (data.items_json !== serialized) {
            setData('items_json', serialized);
        }
    }, [calculations.computedItems, data.items_json, setData]);

    const handleItemChange = (index, field, value) => {
        const updated = data.items.map((item, idx) =>
            idx === index ? { ...item, [field]: value } : item
        );
        setData('items', updated);
    };

    const handleAddItem = () => {
        setData('items', [...data.items, createEmptyItem()]);
    };

    const handleRemoveItem = (index) => {
        if (data.items.length <= 1) return;
        setData(
            'items',
            data.items.filter((_, idx) => idx !== index)
        );
    };

    const handleSaleTypeChange = (type) => {
        setData((prev) => ({
            ...prev,
            sale_type: type,
            customer_id: type === 'mandi' ? '' : prev.customer_id,
            buyer_name: type === 'customer' && prev.customer_mode === 'existing' ? '' : prev.buyer_name,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payloadItems = calculations.computedItems.map((item) => ({
            crop_id: item.crop_id,
            quantity: item.quantity,
            unit: item.unit,
            rate: item.rate,
            amount: item.amount,
        }));

        routerSubmit(payloadItems);
    };

    const routerSubmit = (payloadItems) => {
        const transformOptions = {
            transform: (formData) => ({
                ...formData,
                items: payloadItems,
                items_json: JSON.stringify(payloadItems),
            }),
            preserveScroll: true,
        };

        if (isEditing) {
            put(route('sales.update', sale.id), transformOptions);
        } else {
            post(route('sales.store'), transformOptions);
        }
    };

    const formatMoney = (val) =>
        `₹${Number(val || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    return (
        <AuthenticatedLayout>
            <Head title={isEditing ? 'Update Sale' : 'Create Sale'} />

            <div className="p-4 sm:p-6 space-y-4">
                {/* Page Header */}
                <div className="bg-white shadow-sm rounded-md">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                {isEditing ? 'Update Sale' : 'Create Sale'}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                Farm crop sale entry for customers and mandi buyers.
                            </p>
                        </div>

                        <Link
                            href={route('sales.index')}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition text-sm"
                        >
                            <i className="fa fa-arrow-left"></i>
                            Back
                        </Link>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="hidden" name="items_json" value={data.items_json} />

                    {/* Sale Information Card */}
                    <div className="bg-white shadow-md rounded-md overflow-hidden">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-6 py-3 bg-gray-50 border-b">
                            <h3 className="text-base font-semibold text-gray-800">
                                Sale Information
                            </h3>

                            <div className="inline-flex rounded-md shadow-sm" role="group">
                                <button
                                    type="button"
                                    onClick={() => handleSaleTypeChange('customer')}
                                    className={`px-3 py-1.5 text-xs font-semibold border rounded-l-md transition ${data.sale_type === 'customer'
                                        ? 'bg-[#0c0b32] text-white border-[#0c0b32]'
                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                                        }`}
                                >
                                    Customer Sale
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleSaleTypeChange('mandi')}
                                    className={`px-3 py-1.5 text-xs font-semibold border-t border-b border-r rounded-r-md transition ${data.sale_type === 'mandi'
                                        ? 'bg-[#0c0b32] text-white border-[#0c0b32]'
                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                                        }`}
                                >
                                    Mandi Sale
                                </button>
                            </div>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Invoice Number */}
                            <div>
                                <InputLabel htmlFor="invoice_number" value="Invoice Number" />
                                <TextInput
                                    id="invoice_number"
                                    type="text"
                                    name="invoice_number"
                                    value={data.invoice_number}
                                    onChange={(e) => setData('invoice_number', e.target.value)}
                                    className="mt-1.5 block w-full text-sm"
                                    placeholder="e.g. SAL-0001"
                                    required
                                />
                                <InputError message={errors.invoice_number} className="mt-1" />
                            </div>

                            {/* Sale Date */}
                            <div>
                                <InputLabel htmlFor="sale_date" value="Sale Date" />
                                <TextInput
                                    id="sale_date"
                                    type="date"
                                    name="sale_date"
                                    value={data.sale_date}
                                    onChange={(e) => setData('sale_date', e.target.value)}
                                    className="mt-1.5 block w-full text-sm"
                                    required
                                />
                                <InputError message={errors.sale_date} className="mt-1" />
                            </div>

                            {/* Customer vs Mandi */}
                            {data.sale_type === 'customer' ? (
                                <div>
                                    <div className="flex items-center justify-between">
                                        <InputLabel htmlFor="customer_id" value="Customer" />
                                        {!isEditing && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'customer_mode',
                                                        data.customer_mode === 'existing'
                                                            ? 'new'
                                                            : 'existing'
                                                    )
                                                }
                                                className="text-xs font-medium text-indigo-600 hover:underline"
                                            >
                                                {data.customer_mode === 'existing'
                                                    ? '+ New Customer'
                                                    : 'Select Existing'}
                                            </button>
                                        )}
                                    </div>

                                    {data.customer_mode === 'existing' || isEditing ? (
                                        <>
                                            <select
                                                id="customer_id"
                                                name="customer_id"
                                                value={data.customer_id}
                                                onChange={(e) =>
                                                    setData('customer_id', e.target.value)
                                                }
                                                className="mt-1.5 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                required={data.sale_type === 'customer'}
                                            >
                                                <option value="">Select Customer</option>
                                                {customers.map((customer) => (
                                                    <option key={customer.id} value={customer.id}>
                                                        {customer.name} ({customer.mobile})
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError
                                                message={errors.customer_id}
                                                className="mt-1"
                                            />
                                        </>
                                    ) : (
                                        <div className="mt-1.5 space-y-2">
                                            <TextInput
                                                type="text"
                                                placeholder="Customer Name"
                                                value={data.new_customer_name}
                                                onChange={(e) =>
                                                    setData('new_customer_name', e.target.value)
                                                }
                                                className="block w-full text-sm"
                                            />
                                            <TextInput
                                                type="text"
                                                maxLength="15"
                                                placeholder="Mobile Number"
                                                value={data.new_customer_mobile}
                                                onChange={(e) =>
                                                    setData('new_customer_mobile', e.target.value)
                                                }
                                                className="block w-full text-sm"
                                            />
                                            <TextInput
                                                type="text"
                                                placeholder="Address (Optional)"
                                                value={data.new_customer_address}
                                                onChange={(e) =>
                                                    setData('new_customer_address', e.target.value)
                                                }
                                                className="block w-full text-sm"
                                            />
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div>
                                    <InputLabel htmlFor="buyer_name" value="Mandi / Buyer Name" />
                                    <TextInput
                                        id="buyer_name"
                                        type="text"
                                        name="buyer_name"
                                        value={data.buyer_name}
                                        onChange={(e) => setData('buyer_name', e.target.value)}
                                        className="mt-1.5 block w-full text-sm"
                                        placeholder="e.g. Krishi Upaj Mandi / Trader Name"
                                    />
                                    <InputError message={errors.buyer_name} className="mt-1" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sale Items Card */}
                    <div className="bg-white shadow-md rounded-md overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-3 bg-gray-50 border-b">
                            <h3 className="text-base font-semibold text-gray-800">
                                Sale Items (Crops)
                            </h3>
                            <button
                                type="button"
                                onClick={handleAddItem}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0c0b32] text-white text-xs font-semibold rounded-md hover:bg-[#17154d] transition"
                            >
                                <i className="fa fa-plus"></i>
                                Add Item
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left border-collapse">
                                <thead className="bg-gray-100 text-gray-900">
                                    <tr>
                                        <th className="px-3 py-2.5 border border-gray-200 w-1/4">
                                            Crop
                                        </th>
                                        <th className="px-3 py-2.5 border border-gray-200 w-32">
                                            Quantity
                                        </th>
                                        <th className="px-3 py-2.5 border border-gray-200 w-32">
                                            Unit
                                        </th>
                                        <th className="px-3 py-2.5 border border-gray-200 w-36">
                                            Rate (₹)
                                        </th>
                                        <th className="px-3 py-2.5 border border-gray-200 w-40 text-right">
                                            Amount (₹)
                                        </th>
                                        <th className="px-3 py-2.5 border border-gray-200 w-16 text-center">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {calculations.computedItems.map((item, index) => (
                                        <tr key={index} className="border-b border-gray-200">
                                            <td className="px-3 py-2 border border-gray-200">
                                                <select
                                                    value={item.crop_id}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            index,
                                                            'crop_id',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                    required
                                                >
                                                    <option value="">Select Crop</option>
                                                    {crops.map((crop) => (
                                                        <option key={crop.id} value={crop.id}>
                                                            {crop.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td className="px-3 py-2 border border-gray-200">
                                                <input
                                                    type="number"
                                                    step="0.001"
                                                    min="0.001"
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            index,
                                                            'quantity',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                    required
                                                />
                                            </td>

                                            <td className="px-3 py-2 border border-gray-200">
                                                <select
                                                    value={item.unit}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            index,
                                                            'unit',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                    required
                                                >
                                                    {Object.entries(units).map(([value, label]) => (
                                                        <option key={value} value={value}>
                                                            {label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td className="px-3 py-2 border border-gray-200">
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={item.rate}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            index,
                                                            'rate',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                                    required
                                                />
                                            </td>

                                            <td className="px-3 py-2 border border-gray-200 text-right font-medium text-gray-800">
                                                {formatMoney(item.amount)}
                                            </td>

                                            <td className="px-3 py-2 border border-gray-200 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveItem(index)}
                                                    disabled={data.items.length <= 1}
                                                    className="inline-flex items-center justify-center w-8 h-8 border border-red-500 text-red-500 rounded-md hover:bg-red-500 hover:text-white disabled:opacity-40 transition"
                                                    title="Remove Row"
                                                >
                                                    <i className="fa fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {errors.items_json && (
                            <div className="px-6 py-2">
                                <InputError message={errors.items_json} />
                            </div>
                        )}
                    </div>

                    {/* Payment Details & Sale Summary Card */}
                    <div className="bg-white shadow-md rounded-md overflow-hidden">
                        <div className="px-6 py-3 bg-gray-50 border-b">
                            <h3 className="text-base font-semibold text-gray-800">
                                Payment & Sale Summary
                            </h3>
                        </div>

                        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                            {/* Left: Payment & Notes Inputs */}
                            <div className="lg:col-span-7 space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Discount */}
                                    <div>
                                        <InputLabel htmlFor="discount" value="Discount (₹)" />
                                        <TextInput
                                            id="discount"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            name="discount"
                                            value={data.discount}
                                            onChange={(e) => setData('discount', e.target.value)}
                                            className="mt-1.5 block w-full text-sm"
                                        />
                                        <InputError message={errors.discount} className="mt-1" />
                                    </div>

                                    {/* Payment Amount */}
                                    <div>
                                        <InputLabel
                                            htmlFor={isEditing ? 'new_payment' : 'paid_amount'}
                                            value={
                                                isEditing
                                                    ? `Add Payment (Paid: ${formatMoney(
                                                        calculations.existingPaid
                                                    )})`
                                                    : 'Paid Amount (₹)'
                                            }
                                        />
                                        <TextInput
                                            id={isEditing ? 'new_payment' : 'paid_amount'}
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            name={isEditing ? 'new_payment' : 'paid_amount'}
                                            value={isEditing ? data.new_payment : data.paid_amount}
                                            onChange={(e) =>
                                                setData(
                                                    isEditing ? 'new_payment' : 'paid_amount',
                                                    e.target.value
                                                )
                                            }
                                            className="mt-1.5 block w-full text-sm"
                                        />
                                        <InputError
                                            message={errors.paid_amount || errors.new_payment}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Payment Mode & Date */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <InputLabel htmlFor="payment_mode" value="Payment Mode" />
                                        <select
                                            id="payment_mode"
                                            name="payment_mode"
                                            value={data.payment_mode}
                                            onChange={(e) => setData('payment_mode', e.target.value)}
                                            className="mt-1.5 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        >
                                            <option value="">Select Payment Mode</option>
                                            <option value="cash">Cash</option>
                                            <option value="upi">UPI</option>
                                            <option value="bank_transfer">Bank Transfer</option>
                                            <option value="cheque">Cheque</option>
                                            <option value="other">Other</option>
                                        </select>
                                        <InputError message={errors.payment_mode} className="mt-1" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="payment_date" value="Payment Date" />
                                        <TextInput
                                            id="payment_date"
                                            type="date"
                                            name="payment_date"
                                            value={data.payment_date}
                                            onChange={(e) => setData('payment_date', e.target.value)}
                                            className="mt-1.5 block w-full text-sm"
                                        />
                                        <InputError message={errors.payment_date} className="mt-1" />
                                    </div>
                                </div>

                                {/* Notes */}
                                <div>
                                    <InputLabel htmlFor="notes" value="Notes (Optional)" />
                                    <textarea
                                        id="notes"
                                        name="notes"
                                        rows="2"
                                        value={data.notes}
                                        onChange={(e) => setData('notes', e.target.value)}
                                        placeholder="Vehicle number, mandi slip details, or remarks..."
                                        className="mt-1.5 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                    <InputError message={errors.notes} className="mt-1" />
                                </div>
                            </div>

                            {/* Right: Summary Table */}
                            <div className="lg:col-span-5">
                                <table className="w-full text-sm border border-gray-200 rounded-md overflow-hidden">
                                    <tbody>
                                        <tr className="border-b border-gray-200">
                                            <th className="py-2.5 px-3 text-left font-medium text-gray-700 bg-gray-50">
                                                Subtotal
                                            </th>
                                            <td className="py-2.5 px-3 text-right font-medium text-gray-900">
                                                {formatMoney(calculations.subtotal)}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-gray-200">
                                            <th className="py-2.5 px-3 text-left font-medium text-gray-700 bg-gray-50">
                                                Discount
                                            </th>
                                            <td className="py-2.5 px-3 text-right text-gray-800">
                                                {formatMoney(calculations.discount)}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-gray-200 bg-indigo-50">
                                            <th className="py-2.5 px-3 text-left font-semibold text-gray-900">
                                                Total Amount
                                            </th>
                                            <td className="py-2.5 px-3 text-right font-bold text-gray-900">
                                                {formatMoney(calculations.totalAmount)}
                                            </td>
                                        </tr>
                                        <tr className="border-b border-gray-200">
                                            <th className="py-2.5 px-3 text-left font-medium text-gray-700 bg-gray-50">
                                                Paid Amount
                                            </th>
                                            <td className="py-2.5 px-3 text-right font-medium text-green-700">
                                                {formatMoney(calculations.totalPaid)}
                                            </td>
                                        </tr>
                                        <tr className="bg-amber-50">
                                            <th className="py-2.5 px-3 text-left font-semibold text-gray-900">
                                                Due Amount
                                            </th>
                                            <td className="py-2.5 px-3 text-right font-bold text-red-600">
                                                {formatMoney(calculations.dueAmount)}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="flex justify-end gap-3 pb-4">
                        <Link href={route('sales.index')}>
                            <SecondaryButton type="button">Cancel</SecondaryButton>
                        </Link>
                        <PrimaryButton type="submit" disabled={processing}>
                            <i className="fa fa-save me-1.5"></i>
                            {processing
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Sale'
                                    : 'Save Sale'}
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}