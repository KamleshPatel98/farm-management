<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <title>Sale Invoice - {{ $sale->invoice_number }}</title>
    <style>
        /* Top, Right, Bottom (footer ke liye reserved space), Left */
        @page {
            margin: 24px 24px 95px 24px;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #1f2937;
            margin: 0;
            padding: 0;
            line-height: 1.45;
        }

        thead {
            display: table-header-group;
        }

        tr,
        .summary-row {
            page-break-inside: avoid;
            break-inside: avoid;
        }

        .header-table {
            width: 100%;
            border-collapse: collapse;
            border-bottom: 2px solid #0c0b32;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }

        .company-name {
            font-size: 17px;
            font-weight: bold;
            color: #0c0b32;
            margin: 0 0 4px 0;
        }

        .company-meta {
            font-size: 10.5px;
            color: #4b5563;
            margin: 0;
        }

        .invoice-title {
            font-size: 19px;
            font-weight: bold;
            color: #0c0b32;
            text-align: right;
            margin: 0 0 5px 0;
        }

        .invoice-meta {
            font-size: 10.5px;
            text-align: right;
            color: #374151;
        }

        .info-grid {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }

        .info-box {
            width: 50%;
            vertical-align: top;
            border: 1px solid #e5e7eb;
            background: #f9fafb;
            padding: 8px 10px;
        }

        .box-label {
            font-size: 9.5px;
            font-weight: bold;
            text-transform: uppercase;
            color: #6b7280;
            margin-bottom: 4px;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }

        .items-table th {
            background: #0c0b32;
            color: #ffffff;
            font-weight: bold;
            padding: 7px 8px;
            border: 1px solid #0c0b32;
            font-size: 10.5px;
        }

        .items-table td {
            padding: 7px 8px;
            border: 1px solid #d1d5db;
            font-size: 10.5px;
        }

        .items-table tbody tr:nth-child(even) {
            background: #f9fafb;
        }

        .text-left {
            text-align: left;
        }

        .text-center {
            text-align: center;
        }

        .text-right {
            text-align: right;
        }

        .summary-row {
            width: 100%;
            border-collapse: collapse;
            margin-top: 6px;
        }

        .notes-cell {
            width: 56%;
            vertical-align: top;
            padding-right: 14px;
        }

        .notes-box {
            border: 1px solid #e5e7eb;
            background: #f9fafb;
            padding: 8px 10px;
            min-height: 68px;
            font-size: 10.5px;
        }

        .summary-cell {
            width: 44%;
            vertical-align: top;
        }

        .summary-table {
            width: 100%;
            border-collapse: collapse;
        }

        .summary-table th,
        .summary-table td {
            border: 1px solid #d1d5db;
            padding: 6px 9px;
            font-size: 11px;
        }

        .summary-table th {
            background: #f3f4f6;
            text-align: left;
            color: #374151;
        }

        .grand-total th,
        .grand-total td {
            background: #eef2ff;
            color: #0c0b32;
            font-weight: bold;
            font-size: 12px;
        }

        /* Page ke bilkul bottom margin area mein fix */
        .footer-block {
            position: fixed;
            left: 0;
            right: 0;
            bottom: -72px;
            height: 62px;
            padding-top: 8px;
            border-top: 1px solid #d1d5db;
        }

        .sign-table {
            width: 100%;
            border-collapse: collapse;
        }

        .sign-line {
            border-top: 1px solid #374151;
            width: 210px;
            margin-left: auto;
            padding-top: 4px;
            text-align: center;
            font-size: 10.5px;
            color: #374151;
        }

        .footer-note {
            font-size: 10px;
            color: #6b7280;
        }
    </style>
</head>

<body>
    @php
    $company = [
    'name' => $sale->user->company_name ?? config('constant.app_name'),
    'mobile' => $sale->user->company_mobile ?? '-',
    'email' => $sale->user->company_email ?? null,
    'address' => $sale->user->company_address ?? '-',
    'gst' => $sale->user->gst_number ?? null,
    ];

    $isCustomerSale = $sale->sale_type === 'customer';
    $buyerTitle = $isCustomerSale ? 'Customer Details' : 'Mandi / Buyer Details';
    $buyerName = $isCustomerSale
    ? ($sale->customer->name ?? '-')
    : ($sale->buyer_name ?? '-');
    $buyerMobile = $isCustomerSale ? ($sale->customer->mobile ?? null) : null;
    @endphp

    {{-- Fixed Bottom Footer (1 page aur 3-4 pages dono par bottom mein rahega) --}}
    <div class="footer-block">
        <table class="sign-table">
            <tr>
                <td style="width: 55%; vertical-align: bottom;">
                    <div class="footer-note">
                        This is a computer-generated invoice.<br>
                        Thank you for your business.
                    </div>
                </td>
                <td style="width: 45%; vertical-align: bottom;">
                    <div class="sign-line">
                        For {{ $company['name'] }}<br>
                        Authorized Signatory
                    </div>
                </td>
            </tr>
        </table>
    </div>

    {{-- Company & Invoice Header --}}
    <table class="header-table">
        <tr>
            <td style="width: 62%; vertical-align: top;">
                <p class="company-name">{{ $company['name'] }}</p>
                <p class="company-meta">
                    <strong>Address:</strong> {{ $company['address'] }}<br>
                    <strong>Mobile:</strong> {{ $company['mobile'] }}
                    @if(!empty($company['email']))
                    | <strong>Email:</strong> {{ $company['email'] }}
                    @endif
                    @if(!empty($company['gst']))
                    <br><strong>GSTIN:</strong> {{ $company['gst'] }}
                    @endif
                </p>
            </td>
            <td style="width: 38%; vertical-align: top;">
                <p class="invoice-title">SALE INVOICE</p>
                <div class="invoice-meta">
                    <strong>Invoice No:</strong> {{ $sale->invoice_number }}<br>
                    <strong>Sale Date:</strong> {{ \Carbon\Carbon::parse($sale->sale_date)->format('d-m-Y') }}<br>
                    <strong>Sale Type:</strong> {{ ucfirst($sale->sale_type) }} Sale
                </div>
            </td>
        </tr>
    </table>

    {{-- Buyer / Sale Info --}}
    <table class="info-grid">
        <tr>
            <td class="info-box">
                <div class="box-label">{{ $buyerTitle }}</div>
                <div><strong>Name:</strong> {{ $buyerName }}</div>
                @if(!empty($buyerMobile))
                <div><strong>Mobile:</strong> {{ $buyerMobile }}</div>
                @endif
            </td>
            <td class="info-box">
                <div class="box-label">Invoice Summary Info</div>
                <div><strong>Invoice Number:</strong> {{ $sale->invoice_number }}</div>
                <div><strong>Invoice Date:</strong> {{ \Carbon\Carbon::parse($sale->sale_date)->format('d M Y') }}</div>
                <div><strong>Total Items:</strong> {{ $sale->items->count() }}</div>
            </td>
        </tr>
    </table>

    {{-- Crops / Sale Items Table --}}
    <table class="items-table">
        <thead>
            <tr>
                <th class="text-center" style="width: 6%;">#</th>
                <th class="text-left" style="width: 34%;">Product</th>
                <th class="text-right" style="width: 15%;">Quantity</th>
                <th class="text-center" style="width: 12%;">Unit</th>
                <th class="text-right" style="width: 15%;">Rate (₹)</th>
                <th class="text-right" style="width: 18%;">Amount (₹)</th>
            </tr>
        </thead>
        <tbody>
            @foreach($sale->items as $index => $item)
            <tr>
                <td class="text-center">{{ $index + 1 }}</td>
                <td>{{ $item->crop->name ?? '-' }}</td>
                <td class="text-right">{{ number_format((float) $item->quantity, 3) }}</td>
                <td class="text-center">{{ $item->unit }}</td>
                <td class="text-right">₹{{ number_format((float) $item->rate, 2) }}</td>
                <td class="text-right">₹{{ number_format((float) $item->amount, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    {{-- Notes & Totals (Payments Excluded) --}}
    <table class="summary-row">
        <tr>
            <td class="notes-cell">
                <div class="notes-box">
                    <div class="box-label">Remarks / Notes</div>
                    {{ $sale->notes ?: 'No additional remarks.' }}
                </div>
            </td>
            <td class="summary-cell">
                <table class="summary-table">
                    <tr>
                        <th>Subtotal</th>
                        <td class="text-right">₹{{ number_format((float) $sale->subtotal, 2) }}</td>
                    </tr>
                    <tr>
                        <th>Discount</th>
                        <td class="text-right">- ₹{{ number_format((float) $sale->discount, 2) }}</td>
                    </tr>
                    <tr class="grand-total">
                        <th>Total Amount</th>
                        <td class="text-right">₹{{ number_format((float) $sale->total_amount, 2) }}</td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>

</html>