import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';

import { Head, Link, useForm } from '@inertiajs/react';

export default function Edit({ payment, labours = [] }) {
    const formatDateInput = (value) => {
        if (!value) return '';
        return String(value).split('T')[0];
    };

    const { data, setData, put, processing, errors } = useForm({
        labour_id: String(payment.labour_id ?? ''),
        payment_date: formatDateInput(payment.payment_date),
        payment_type: payment.payment_type ?? 'wage',
        amount: payment.amount ?? '',
        payment_mode: payment.payment_mode ?? 'cash',
        reference_no: payment.reference_no ?? '',
        notes: payment.notes ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('labour-payments.update', payment.id));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Edit Labour Payment" />

            <div className="p-4 sm:p-6">
                {/* Page Header */}
                <div className="bg-white shadow-sm mb-2">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 px-6 py-4 border-b">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                Labour Payment Management
                            </h2>

                            <p className="text-sm text-gray-500 mt-1">
                                Record wage payments, advances, liquor expenses, bonuses, or settlements.
                            </p>
                        </div>

                        <Link
                            href={route('labour-payments.index')}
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
                                Edit Labour Payment
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                Update the worker, date, payment type, amount, or payment mode.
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

                                        {labours.map((labour) => {
                                            const baseDue = Number(labour.due_amount ?? 0);
                                            const isCurrentPaymentLabour =
                                                String(labour.id) === String(payment?.labour_id);
                                            const effectiveDue = isCurrentPaymentLabour
                                                ? baseDue + Number(payment?.amount ?? 0)
                                                : baseDue;

                                            const dueText =
                                                effectiveDue > 0
                                                    ? `Due: ₹${effectiveDue.toFixed(2)}`
                                                    : effectiveDue < 0
                                                        ? `Advance: ₹${Math.abs(effectiveDue).toFixed(2)}`
                                                        : 'Settled: ₹0.00';

                                            return (
                                                <option key={labour.id} value={labour.id}>
                                                    {labour.name}
                                                    {labour.mobile ? ` (${labour.mobile})` : ''} — {dueText}
                                                </option>
                                            );
                                        })}
                                    </select>

                                    <InputError
                                        message={errors.labour_id}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Payment Date */}
                                <div>
                                    <InputLabel
                                        htmlFor="payment_date"
                                        value="Payment Date"
                                    />

                                    <TextInput
                                        id="payment_date"
                                        type="date"
                                        name="payment_date"
                                        value={data.payment_date}
                                        className="mt-1 block w-full"
                                        onChange={(e) =>
                                            setData('payment_date', e.target.value)
                                        }
                                        required
                                    />

                                    <InputError
                                        message={errors.payment_date}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Payment Type */}
                                <div>
                                    <InputLabel
                                        htmlFor="payment_type"
                                        value="Payment Type"
                                    />

                                    <select
                                        id="payment_type"
                                        name="payment_type"
                                        value={data.payment_type}
                                        onChange={(e) =>
                                            setData('payment_type', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required
                                    >
                                        <option value="wage">Wage</option>
                                        <option value="advance">Advance</option>
                                        <option value="liquor">Liquor</option>
                                        <option value="bonus">Bonus</option>
                                        <option value="settlement">Settlement</option>
                                    </select>

                                    <InputError
                                        message={errors.payment_type}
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
                                        placeholder="e.g. 500.00"
                                        min="0.01"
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
                                        required
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="upi">UPI</option>
                                        <option value="bank_transfer">Bank Transfer</option>
                                        <option value="cheque">Cheque</option>
                                        <option value="other">Other</option>
                                    </select>

                                    <InputError
                                        message={errors.payment_mode}
                                        className="mt-1"
                                    />
                                </div>

                                {/* Reference No. */}
                                <div>
                                    <InputLabel
                                        htmlFor="reference_no"
                                        value="Reference No. (Optional)"
                                    />

                                    <TextInput
                                        id="reference_no"
                                        type="text"
                                        name="reference_no"
                                        value={data.reference_no}
                                        className="mt-1 block w-full"
                                        placeholder="e.g. UPI UTR or Cheque No."
                                        onChange={(e) =>
                                            setData('reference_no', e.target.value)
                                        }
                                    />

                                    <InputError
                                        message={errors.reference_no}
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
                                        placeholder="Payment remarks or details..."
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
                            <Link href={route('labour-payments.index')}>
                                <SecondaryButton type="button">
                                    <i className="fa fa-times me-1"></i>
                                    Cancel
                                </SecondaryButton>
                            </Link>

                            <PrimaryButton disabled={processing}>
                                <i className="fa fa-save me-1"></i>
                                {processing ? 'Updating...' : 'Update Payment'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}