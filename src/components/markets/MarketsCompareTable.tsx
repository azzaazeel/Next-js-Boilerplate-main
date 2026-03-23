'use client';

import type { MarketListItem } from '@/features/markets/types';
import { useState } from 'react';
import { Link } from '@/libs/I18nNavigation';

type SortKey = 'name' | 'fee' | 'trust' | 'safety' | 'inventory' | 'type';

type MarketsCompareTableProps = {
  items: MarketListItem[];
  resolveType: (marketType: string) => string;
  labels: {
    market: string;
    fee: string;
    trust: string;
    safety: string;
    crypto: string;
    instant: string;
    type: string;
    inventory: string;
    yes: string;
    no: string;
  };
};

type Row = MarketListItem;

const sortRows = (rows: Row[], key: SortKey, dir: 'asc' | 'desc') => {
  const mul = dir === 'asc' ? 1 : -1;
  const next = [...rows];

  next.sort((a, b) => {
    const cmpNum = (x: number | null, y: number | null) => {
      const nx = x ?? (dir === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
      const ny = y ?? (dir === 'asc' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY);
      if (nx === ny) {
        return 0;
      }
      return nx < ny ? -mul : mul;
    };

    switch (key) {
      case 'name':
        return mul * a.name.localeCompare(b.name);
      case 'fee': {
        const fx = a.feePercent ? Number(a.feePercent) : null;
        const fy = b.feePercent ? Number(b.feePercent) : null;
        return cmpNum(fx, fy);
      }
      case 'trust':
        return cmpNum(a.trustScore, b.trustScore);
      case 'safety':
        return cmpNum(a.safetyScore, b.safetyScore);
      case 'inventory':
        return cmpNum(a.inventorySize, b.inventorySize);
      case 'type':
        return mul * a.marketType.localeCompare(b.marketType);
      default:
        return 0;
    }
  });

  return next;
};

/**
 * Sortable comparison grid for `/markets?view=compare` (P13 / R13).
 * @param props
 */
export function MarketsCompareTable(props: MarketsCompareTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('trust');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const onHeader = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir(key === 'name' || key === 'type' ? 'asc' : 'desc');
    }
  };

  const sorted = sortRows(props.items, sortKey, sortDir);

  const headerBtn = (key: SortKey, label: string) => (
    <button
      type="button"
      onClick={() => onHeader(key)}
      className="flex w-full items-center justify-end gap-1 text-left font-semibold text-gray-800 hover:text-gray-950"
    >
      {label}
      {sortKey === key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </button>
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-xs tracking-wide text-gray-500 uppercase">
            <th className="px-4 py-3">{props.labels.market}</th>
            <th className="px-4 py-3 text-right">{headerBtn('fee', props.labels.fee)}</th>
            <th className="px-4 py-3 text-right">{headerBtn('trust', props.labels.trust)}</th>
            <th className="px-4 py-3 text-right">{headerBtn('safety', props.labels.safety)}</th>
            <th className="px-4 py-3 text-center">{props.labels.crypto}</th>
            <th className="px-4 py-3 text-center">{props.labels.instant}</th>
            <th className="px-4 py-3">{headerBtn('type', props.labels.type)}</th>
            <th className="px-4 py-3 text-right">{headerBtn('inventory', props.labels.inventory)}</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(item => (
            <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50/80">
              <td className="px-4 py-3 font-medium text-gray-900">
                <Link href={`/markets/${item.slug}`} className="hover:underline">
                  {item.name}
                </Link>
              </td>
              <td className="px-4 py-3 text-right text-gray-800 tabular-nums">
                {item.feePercent ? `${item.feePercent}%` : '—'}
              </td>
              <td className="px-4 py-3 text-right text-gray-800 tabular-nums">
                {item.trustScore ?? '—'}
              </td>
              <td className="px-4 py-3 text-right text-gray-800 tabular-nums">
                {item.safetyScore ?? '—'}
              </td>
              <td className="px-4 py-3 text-center text-gray-700">
                {item.supportsCrypto ? props.labels.yes : props.labels.no}
              </td>
              <td className="px-4 py-3 text-center text-gray-700">
                {item.instantSell ? props.labels.yes : props.labels.no}
              </td>
              <td className="px-4 py-3 text-gray-700">{props.resolveType(item.marketType)}</td>
              <td className="px-4 py-3 text-right text-gray-700 tabular-nums">
                {item.inventorySize != null ? item.inventorySize.toLocaleString() : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
