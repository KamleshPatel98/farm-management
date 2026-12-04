import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';

import { Head, Link, useForm } from '@inertiajs/react';

const formatDateInput = (value) => {
    if (!value) return '';
    return String(value).slice(0, 10);
};

export default function Edit({ expense, categories = [], fieldCrops = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        expense_category_id: String(expense.expense_category_id ?? ''),
        field_crop_id: expense.field_crop_id ? String(expense.field_crop_id) : '',
        expense_date: formatDateInput(expense.expense_date),
        title: expense.title ?? '',
        amount: expense.amount ?? '',
        vendor_name: expense.vendor_name ?? '',
        payment_mode: expense.payment_mode ?? 'cash',
        reference_no: expense.reference_no ?? '',
        description: expense.description ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('expenses.update', expense.id));
    };

    const formatFieldCropLabel = (fieldCrop) => {
        const cropName = fieldCrop.crop?.name;
        const fieldName = fieldCrop.field?.name;
        const farmName = fieldCrop.field?.farm?.name;

        const location = [fieldName, farmName].filter(Boolean).join(' - ');

        if (cropName && location) return `${cropName} (${location})`;
        return cropName || location || `Field Crop #${fieldCrop.id}`;
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Expense" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Expense Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record and manage farm and general expense entries.
                            </p>
                        </div>

                        <Link
                            href={route('expenses.index')}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-gray-400 text-gray-600 rounded-md hover:bg-gray-100 transition text-sm"
                        >
                            <i className="fa fa-arrow-left"></i>
                            Back to List
                        </Link>
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white shadow-md">
                    <form onSubmit={submit}>
                        {/* Form Header */}
                        <div className="px-6 py-4 border-b border-gray-300">
                            <h3 className="text-lg font-semibold text-gray-800">
                                Edit Expense
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Update the expense details, category, optional field crop, and payment info.
                            </p>
                        </div>

                        {/* Form Body */}
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Title */}
                                <div>
                                    <InputLabel htmlFor="title" value="Title" />

                                    <TextInput
                                        id="title"
                                        type="text"
                                        name="title"
                                        value={data.title}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. DAP fertilizer purchase"
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.title}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Expense Date */}
                                <div>
                                    <InputLabel
                                        htmlFor="expense_date"
                                        value="Expense Date"
                                    />

                                    <TextInput
                                        id="expense_date"
                                        type="date"
                                        name="expense_date"
                                        value={data.expense_date}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData('expense_date', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.expense_date}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Expense Category */}
                                <div>
                                    <InputLabel
                                        htmlFor="expense_category_id"
                                        value="Expense Category"
                                    />

                                    <select
                                        id="expense_category_id"
                                        name="expense_category_id"
                                        value={data.expense_category_id}
                                        onChange={(e) =>
                                            setData(
                                                'expense_category_id',
                                                e.target.value
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                    >
                                        <option value="">Select Category</option>

                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>

                                    <InputError
                                        message={errors.expense_category_id}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Field Crop (Optional) */}
                                <div>
                                    <InputLabel
                                        htmlFor="field_crop_id"
                                        value="Field Crop (Optional)"
                                    />

                                    <select
                                        id="field_crop_id"
                                        name="field_crop_id"
                                        value={data.field_crop_id}
                                        onChange={(e) =>
                                            setData('field_crop_id', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="">None (General Expense)</option>

                                        {fieldCrops.map((fieldCrop) => (
                                            <option
                                                key={fieldCrop.id}
                                                value={fieldCrop.id}
                                            >
                                                {formatFieldCropLabel(fieldCrop)}
                                            </option>
                                        ))}
                                    </select>

                                    <InputError
                                        message={errors.field_crop_id}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Amount */}
                                <div>
                                    <InputLabel htmlFor="amount" value="Amount" />

                                    <TextInput
                                        id="amount"
                                        type="number"
                                        name="amount"
                                        value={data.amount}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. 4500.00"
                                        min="0.01"
                                        max="9999999999.99"
                                        step="0.01"
                                        onChange={(e) =>
                                            setData('amount', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.amount}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Payment Mode */}
                                <div>
                                    <InputLabel
                                        htmlFor="payment_mode"
                                        value="Payment Mode"
                                    />

                                    <select
                                        id="payment_mode"
                                        name="payment_mode"
                                        value={data.payment_mode}
                                        onChange={(e) =>
                                            setData('payment_mode', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="upi">UPI</option>
                                        <option value="cheque">Cheque</option>
                                        <option value="card">Card</option>
                                        <option value="other">Other</option>
                                    </select>

                                    <InputError
                                        message={errors.payment_mode}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Vendor Name */}
                                <div>
                                    <InputLabel
                                        htmlFor="vendor_name"
                                        value="Vendor Name"
                                    />

                                    <TextInput
                                        id="vendor_name"
                                        type="text"
                                        name="vendor_name"
                                        value={data.vendor_name}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. Krishi Seva Kendra / Supplier Name"
                                        onChange={(e) =>
                                            setData('vendor_name', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.vendor_name}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Reference No */}
                                <div>
                                    <InputLabel
                                        htmlFor="reference_no"
                                        value="Reference No."
                                    />

                                    <TextInput
                                        id="reference_no"
                                        type="text"
                                        name="reference_no"
                                        value={data.reference_no}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. Bill / Invoice / UTR / Cheque No."
                                        onChange={(e) =>
                                            setData('reference_no', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.reference_no}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Description */}
                                <div className="md:col-span-2">
                                    <InputLabel
                                        htmlFor="description"
                                        value="Description"
                                    />

                                    <textarea
                                        id="description"
                                        name="description"
                                        rows="3"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData('description', e.target.value)
                                        }
                                        placeholder="Optional notes or transaction details..."
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />

                                    <InputError
                                        message={errors.description}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Form Footer */}
                        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-6 py-4 border-t border-gray-300 bg-gray-50">
                            <Link href={route('expenses.index')}>
                                <SecondaryButton type="button">
                                    <i className="fa fa-times me-1"></i>
                                    Cancel
                                </SecondaryButton>
                            </Link>

                            <PrimaryButton disabled={processing}>
                                <i className="fa fa-save me-1"></i>
                                {processing
                                    ? 'Updating...'
                                    : 'Update Expense'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}