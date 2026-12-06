<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <title>Receipt - {{ $sale->invoice_number }}</title>
    <style>
        /* 80mm width (~226pt); height auto rakhein taaki kitne bhi items ya pages hon, katega nahi */
        @page {
            size: 80mm auto;
            margin: 4mm 3mm 6mm 3mm;
        }

        * {
            box-sizing: border-box;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 9px;
            color: #111827;
            margin: 0;
            padding: 0;
            line-height: 1.35;
        }

        thead {
            display: table-header-group;
        }

        tr,
        .summary-table,
        .footer-box {
            page-break-inside: avoid;
            break-inside: avoid;
        }

        .center {
            text-align: center;
        }

        .right {
            text-align: right;
        }

        .left {
            text-align: left;
        }

        .bold {
            font-weight: bold;
        }

        .company-name {
            font-size: 12px;
            font-weight: bold;
            margin: 0 0 2px 0;
            text-align: center;
        }

        .meta-line {
            font-size: 8px;
            color: #374151;
            text-align: center;
            margin: 0 0 2px 0;
        }

        .divider {
            border-top: 1px dashed #374151;
            margin: 6px 0;
        }

        .solid-divider {
            border-top: 1px solid #111827;
            margin: 6px 0;
        }

        .info-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5px;
        }

        .info-table td {
            padding: 1.5px 0;
            vertical-align: top;
        }

        .items-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5px;
            margin-top: 4px;
        }

        .items-table th {
            border-top: 1px solid #111827;
            border-bottom: 1px solid #111827;
            padding: 4px 2px;
            font-size: 8px;
            font-weight: bold;
        }

        .items-table td {
            padding: 4px 2px;
            border-bottom: 1px dotted #9ca3af;
            vertical-align: top;
        }

        .summary-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 8.5px;
            margin-top: 6px;
        }

        .summary-table th,
        .summary-table td {
            padding: 2.5px 2px;
        }

        .summary-table th {
            text-align: left;
            font-weight: normal;
        }

        .grand-row th,
        .grand-row td {
            border-top: 1px solid #111827;
            border-bottom: 1px solid #111827;
            font-weight: bold;
            font-size: 10px;
            padding: 4px 2px;
        }

        .notes-box {
            margin-top: 6px;
            padding: 4px 5px;
            border: 1px solid #d1d5db;
            font-size: 8px;
        }

        .footer-box {
            margin-top: 12px;
            padding-top: 6px;
            border-top: 1px dashed #374151;
            text-align: center;
            font-size: 8px;
            color: #374151;
        }

        .sign-space {
            margin-top: 18px;
            font-size: 8.5px;
            font-weight: bold;
            color: #111827;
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
    $buyerName = $isCustomerSale
    ? ($sale->customer->name ?? '-')
    : ($sale->buyer_name ?? '-');
    $buyerMobile = $isCustomerSale ? ($sale->customer->mobile ?? null) : null;
    @endphp

    {{-- Company Header --}}
    <p class="company-name">{{ $company['name'] }}</p>
    <p class="meta-line">{{ $company['address'] }}</p>
    <p class="meta-line">
        Mob: {{ $company['mobile'] }}
        @if(!empty($company['email']))
        | {{ $company['email'] }}
        @endif
    </p>
    @if(!empty($company['gst']))
    <p class="meta-line bold">GSTIN: {{ $company['gst'] }}</p>
    @endif

    <div class="divider"></div>
    <div class="center bold" style="font-size: 10px; margin-bottom: 4px;">SALE RECEIPT</div>

    {{-- Invoice & Buyer Info --}}
    <table class="info-table">
        <tr>
            <td class="bold">Inv No:</td>
            <td class="right">{{ $sale->invoice_number }}</td>
        </tr>
        <tr>
            <td class="bold">Date:</td>
            <td class="right">{{ \Carbon\Carbon::parse($sale->sale_date)->format('d-m-Y') }}</td>
        </tr>
        <tr>
            <td class="bold">Type:</td>
            <td class="right">{{ ucfirst($sale->sale_type) }} Sale</td>
        </tr>
        <tr>
            <td class="bold">{{ $isCustomerSale ? 'Customer:' : 'Buyer/Mandi:' }}</td>
            <td class="right">{{ $buyerName }}</td>
        </tr>
        @if(!empty($buyerMobile))
        <tr>
            <td class="bold">Mobile:</td>
            <td class="right">{{ $buyerMobile }}</td>
        </tr>
        @endif
    </table>

    {{-- Crops / Items Table --}}
    <table class="items-table">
        <thead>
            <tr>
                <th class="left" style="width: 38%;">Crop</th>
                <th class="right" style="width: 22%;">Qty/Unit</th>
                <th class="right" style="width: 18%;">Rate</th>
                <th class="right" style="width: 22%;">Amt</th>
            </tr>
        </thead>
        <tbody>
            @foreach($sale->items as $item)
            <tr>
                <td class="left">{{ $item->crop->name ?? '-' }}</td>
                <td class="right">
                    {{ rtrim(rtrim(number_format((float) $item->quantity, 3, '.', ''), '0'), '.') }} {{ $item->unit }}
                </td>
                <td class="right">{{ number_format((float) $item->rate, 2) }}</td>
                <td class="right bold">{{ number_format((float) $item->amount, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    {{-- Totals (Payments Excluded) --}}
    <table class="summary-table">
        <tr>
            <th>Subtotal</th>
            <td class="right">₹{{ number_format((float) $sale->subtotal, 2) }}</td>
        </tr>
        <tr>
            <th>Discount</th>
            <td class="right">- ₹{{ number_format((float) $sale->discount, 2) }}</td>
        </tr>
        <tr class="grand-row">
            <th>Total Amount</th>
            <td class="right">₹{{ number_format((float) $sale->total_amount, 2) }}</td>
        </tr>
    </table>

    @if(!empty($sale->notes))
    <div class="notes-box">
        <span class="bold">Notes:</span> {{ $sale->notes }}
    </div>
    @endif

    {{-- Footer (End mein, page break ke dauran nahi katega) --}}
    <div class="footer-box">
        <div>Thank you for your business!</div>
        <div>Computer-generated receipt</div>
        <div class="sign-space">
            For {{ $company['name'] }}
        </div>
    </div>
</body>

</html>