<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <title>Farm Financial Ledger</title>
    <style>
        * {
            font-family: DejaVu Sans, sans-serif;
            box-sizing: border-box;
        }

        body {
            font-size: 11px;
            color: #1f2937;
            margin: 18px;
        }

        .header {
            border-bottom: 2px solid #0c0b32;
            padding-bottom: 10px;
            margin-bottom: 14px;
        }

        .header-title {
            font-size: 18px;
            font-weight: bold;
            color: #0c0b32;
            margin: 0;
        }

        .header-meta {
            font-size: 10px;
            color: #6b7280;
            margin-top: 4px;
        }

        .filters-box {
            background: #f9fafb;
            border: 1px solid #d1d5db;
            padding: 8px 12px;
            margin-bottom: 14px;
            font-size: 10px;
        }

        .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 14px;
        }

        .summary-table td {
            border: 1px solid #d1d5db;
            padding: 8px 12px;
            width: 33.33%;
        }

        .summary-label {
            font-size: 9px;
            text-transform: uppercase;
            color: #6b7280;
        }

        .summary-value {
            font-size: 13px;
            font-weight: bold;
            margin-top: 3px;
        }

        .ledger-table {
            width: 100%;
            border-collapse: collapse;
        }

        .ledger-table th {
            background: #0c0b32;
            color: #ffffff;
            border: 1px solid #0c0b32;
            padding: 7px 8px;
            text-align: left;
            font-size: 10px;
        }

        .ledger-table td {
            border: 1px solid #d1d5db;
            padding: 6px 8px;
            vertical-align: top;
        }

        .ledger-table tr:nth-child(even) td {
            background: #f9fafb;
        }

        .text-right {
            text-align: right !important;
        }

        .text-center {
            text-align: center !important;
        }

        .credit {
            color: #15803d;
            font-weight: bold;
        }

        .debit {
            color: #dc2626;
            font-weight: bold;
        }

        .footer {
            margin-top: 12px;
            font-size: 9px;
            color: #6b7280;
            text-align: right;
        }
    </style>
</head>

<body>
    <div class="header">
        <div class="header-title">Farm Financial Ledger (Khata Statement)</div>
        <div class="header-meta">
            Account: {{ $user->name }} ({{ $user->email }}) &nbsp;|&nbsp; Generated: {{ $generatedAt }}
        </div>
    </div>

    <div class="filters-box">
        <strong>Applied Filters:</strong>
        Search: {{ $filters['search'] ?: 'All' }} |
        Type: {{ $filters['type'] ? strtoupper($filters['type']) : 'All' }} |
        Module: {{ $filters['source'] ? ucfirst($filters['source']) : 'All' }} |
        Period: {{ $filters['start_date'] ?: 'Start' }} to {{ $filters['end_date'] ?: 'Present' }}
    </div>

    <table class="summary-table">
        <tr>
            <td>
                <div class="summary-label">Total Credit (Jama / In)</div>
                <div class="summary-value credit">₹{{ number_format($summary['totalCredit'], 2) }}</div>
            </td>
            <td>
                <div class="summary-label">Total Debit (Kharch / Out)</div>
                <div class="summary-value debit">₹{{ number_format($summary['totalDebit'], 2) }}</div>
            </td>
            <td>
                <div class="summary-label">Net Balance</div>
                <div class="summary-value">₹{{ number_format($summary['netBalance'], 2) }}</div>
            </td>
        </tr>
    </table>

    <table class="ledger-table">
        <thead>
            <tr>
                <th class="text-right" style="width: 4%;">SN.</th>
                <th style="width: 10%;">Date</th>
                <th style="width: 13%;">Module</th>
                <th style="width: 26%;">Particulars</th>
                <th style="width: 16%;">Party / Category</th>
                <th style="width: 11%;">Mode / Ref</th>
                <th class="text-right" style="width: 10%;">Credit (+)</th>
                <th class="text-right" style="width: 10%;">Debit (-)</th>
                <th class="text-right" style="width: 10%;">Balance</th>
            </tr>
        </thead>
        <tbody>
            @forelse($entries as $index => $row)
            <tr>
                <td class="text-right">{{ $index + 1 }}</td>
                <td>{{ $row['date'] }}</td>
                <td>{{ $row['source_label'] }}</td>
                <td>{{ $row['title'] }}</td>
                <td>{{ $row['party'] }}</td>
                <td>
                    {{ strtoupper($row['payment_mode']) }}
                    @if($row['reference'] && $row['reference'] !== '-')
                    <br><small>{{ $row['reference'] }}</small>
                    @endif
                </td>
                <td class="text-right credit">
                    {{ $row['credit'] > 0 ? '₹' . number_format($row['credit'], 2) : '-' }}
                </td>
                <td class="text-right debit">
                    {{ $row['debit'] > 0 ? '₹' . number_format($row['debit'], 2) : '-' }}
                </td>
                <td class="text-right" style="font-weight: bold;">
                    ₹{{ number_format($row['balance'], 2) }}
                </td>
            </tr>
            @empty
            <tr>
                <td colspan="9" class="text-center" style="padding: 18px; color: #6b7280;">
                    No ledger records found for the selected filters.
                </td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Page generated by Farm Management System
    </div>
</body>

</html>