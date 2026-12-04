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

export default function Edit({ production, fieldCrops = [], units = {} }) {
    const { data, setData, put, processing, errors } = useForm({
        field_crop_id: String(production.field_crop_id ?? ''),
        harvest_date: formatDateInput(production.harvest_date),
        quantity: production.quantity ?? '',
        unit: production.unit ?? 'quintal',
        quality: production.quality ?? '',
        notes: production.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('productions.update', production.id));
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
            <Head title="Edit Production" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Production Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record and manage crop harvest and yield entries.
                            </p>
                        </div>

                        <Link
                            href={route('productions.index')}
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
                                Edit Production
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Update the field crop, harvest date, quantity, unit, and quality grade.
                            </p>
                        </div>

                        {/* Form Body */}
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Field Crop */}
                                <div>
                                    <InputLabel
                                        htmlFor="field_crop_id"
                                        value="Field Crop"
                                    />

                                    <select
                                        id="field_crop_id"
                                        name="field_crop_id"
                                        value={data.field_crop_id}
                                        onChange={(e) =>
                                            setData('field_crop_id', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                    >
                                        <option value="">Select Field Crop</option>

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

                                {/* Harvest Date */}
                                <div>
                                    <InputLabel
                                        htmlFor="harvest_date"
                                        value="Harvest Date"
                                    />

                                    <TextInput
                                        id="harvest_date"
                                        type="date"
                                        name="harvest_date"
                                        value={data.harvest_date}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData('harvest_date', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.harvest_date}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Quantity */}
                                <div>
                                    <InputLabel htmlFor="quantity" value="Quantity" />

                                    <TextInput
                                        id="quantity"
                                        type="number"
                                        name="quantity"
                                        value={data.quantity}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. 42.500"
                                        min="0.001"
                                        max="999999999.999"
                                        step="0.001"
                                        onChange={(e) =>
                                            setData('quantity', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.quantity}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Unit */}
                                <div>
                                    <InputLabel htmlFor="unit" value="Unit" />

                                    <select
                                        id="unit"
                                        name="unit"
                                        value={data.unit}
                                        onChange={(e) => setData('unit', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                    >
                                        <option value="">Select Unit</option>
                                        {Object.entries(units).map(([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ))}
                                    </select>

                                    <InputError
                                        message={errors.unit}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Quality */}
                                <div className="md:col-span-2">
                                    <InputLabel
                                        htmlFor="quality"
                                        value="Quality (Optional)"
                                    />

                                    <TextInput
                                        id="quality"
                                        type="text"
                                        name="quality"
                                        value={data.quality}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. Grade A / FAQ / Moisture 12%"
                                        onChange={(e) =>
                                            setData('quality', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.quality}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Notes */}
                                <div className="md:col-span-2">
                                    <InputLabel
                                        htmlFor="notes"
                                        value="Notes (Optional)"
                                    />

                                    <textarea
                                        id="notes"
                                        name="notes"
                                        rows="3"
                                        value={data.notes}
                                        onChange={(e) =>
                                            setData('notes', e.target.value)
                                        }
                                        placeholder="Optional harvest, storage, or batch notes..."
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />

                                    <InputError
                                        message={errors.notes}
                                        className="mt-1"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Form Footer */}
                        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 px-6 py-4 border-t border-gray-300 bg-gray-50">
                            <Link href={route('productions.index')}>
                                <SecondaryButton type="button">
                                    <i className="fa fa-times me-1"></i>
                                    Cancel
                                </SecondaryButton>
                            </Link>

                            <PrimaryButton disabled={processing}>
                                <i className="fa fa-save me-1"></i>
                                {processing
                                    ? 'Updating...'
                                    : 'Update Production'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}