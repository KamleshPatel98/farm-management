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

export default function Edit({ income, categories = [], fieldCrops = [] }) {
    const { data, setData, put, processing, errors } = useForm({
        income_category_id: String(income.income_category_id ?? ''),
        field_crop_id: income.field_crop_id ? String(income.field_crop_id) : '',
        income_date: formatDateInput(income.income_date),
        title: income.title ?? '',
        amount: income.amount ?? '',
        source_name: income.source_name ?? '',
        payment_mode: income.payment_mode ?? 'cash',
        reference_no: income.reference_no ?? '',
        description: income.description ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('incomes.update', income.id));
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
            <Head title="Edit Income" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Income Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record and manage farm and general income entries.
                            </p>
                        </div>

                        <Link
                            href={route('incomes.index')}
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
                                Edit Income
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Update the income details, category, optional field crop, and payment info.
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
                                        placeholder="e.g. Wheat harvest sale"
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

                                {/* Income Date */}
                                <div>
                                    <InputLabel
                                        htmlFor="income_date"
                                        value="Income Date"
                                    />

                                    <TextInput
                                        id="income_date"
                                        type="date"
                                        name="income_date"
                                        value={data.income_date}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData('income_date', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.income_date}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Income Category */}
                                <div>
                                    <InputLabel
                                        htmlFor="income_category_id"
                                        value="Income Category"
                                    />

                                    <select
                                        id="income_category_id"
                                        name="income_category_id"
                                        value={data.income_category_id}
                                        onChange={(e) =>
                                            setData(
                                                'income_category_id',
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
                                        message={errors.income_category_id}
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
                                        <option value="">None (General Income)</option>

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
                                        placeholder="e.g. 25000.00"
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

                                {/* Source Name */}
                                <div>
                                    <InputLabel
                                        htmlFor="source_name"
                                        value="Source Name"
                                    />

                                    <TextInput
                                        id="source_name"
                                        type="text"
                                        name="source_name"
                                        value={data.source_name}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. APMC Mandi / Buyer Name"
                                        onChange={(e) =>
                                            setData('source_name', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.source_name}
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
                                        placeholder="e.g. Receipt / UTR / Cheque No."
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
                            <Link href={route('incomes.index')}>
                                <SecondaryButton type="button">
                                    <i className="fa fa-times me-1"></i>
                                    Cancel
                                </SecondaryButton>
                            </Link>

                            <PrimaryButton disabled={processing}>
                                <i className="fa fa-save me-1"></i>
                                {processing
                                    ? 'Updating...'
                                    : 'Update Income'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}