import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';

import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({
    attendance,
    labours = [],
}) {
    const formatDateInput = (value) => {
        if (!value) return '';
        return String(value).split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        labour_id: String(attendance.labour_id ?? ''),
        work_date: formatDateInput(attendance.work_date),
        status: attendance.status ?? 'present',
        wage_rate: attendance.wage_rate ?? '',
        total_amount: attendance.total_amount ?? '0.00',
        notes: attendance.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('labour-attendances.update', attendance.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Labour Attendance" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Labour Attendance Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record daily attendance, field assignment, and wages for your workers.
                            </p>
                        </div>

                        <Link
                            href={route('labour-attendances.index')}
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
                                Edit Labour Attendance
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Update the worker, date, status, and field or crop details.
                            </p>
                        </div>

                        {/* Form Body */}
                        <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Labour */}
                                <div>
                                    <InputLabel htmlFor="labour_id" value="Labour" />

                                    <select
                                        id="labour_id"
                                        name="labour_id"
                                        value={data.labour_id}
                                        onChange={(e) =>
                                            setData('labour_id', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                    >
                                        <option value="">Select Labour</option>

                                        {labours.map((labour) => (
                                            <option
                                                key={labour.id}
                                                value={labour.id}
                                            >
                                                {labour.name}
                                                {labour.mobile
                                                    ? ` (${labour.mobile})`
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>

                                    <InputError
                                        message={errors.labour_id}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Work Date */}
                                <div>
                                    <InputLabel
                                        htmlFor="work_date"
                                        value="Work Date"
                                    />

                                    <TextInput
                                        id="work_date"
                                        type="date"
                                        name="work_date"
                                        value={data.work_date}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData('work_date', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.work_date}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Status */}
                                <div>
                                    <InputLabel htmlFor="status" value="Status" />

                                    <select
                                        id="status"
                                        name="status"
                                        value={data.status}
                                        onChange={(e) =>
                                            setData('status', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                    >
                                        <option value="present">Present</option>
                                        <option value="half_day">Half Day</option>
                                        <option value="absent">Absent</option>
                                    </select>

                                    <InputError
                                        message={errors.status}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Wage Rate */}
                                <div>
                                    <InputLabel
                                        htmlFor="wage_rate"
                                        value="Wage Rate"
                                    />

                                    <TextInput
                                        id="wage_rate"
                                        type="number"
                                        name="wage_rate"
                                        value={data.wage_rate}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. 500.00"
                                        min="0"
                                        step="0.01"
                                        onChange={(e) =>
                                            setData('wage_rate', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.wage_rate}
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
                                        placeholder="Task performed, overtime details, or remarks..."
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
                            <Link href={route('labour-attendances.index')}>
                                <SecondaryButton type="button">
                                    <i className="fa fa-times me-1"></i>
                                    Cancel
                                </SecondaryButton>
                            </Link>

                            <PrimaryButton disabled={processing}>
                                <i className="fa fa-save me-1"></i>
                                {processing
                                    ? 'Updating...'
                                    : 'Update Attendance'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}