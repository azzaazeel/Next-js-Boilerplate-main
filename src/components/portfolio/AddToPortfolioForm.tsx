'use client';

import { SignedIn, SignedOut } from '@clerk/nextjs';
import { useState } from 'react';
import { Link } from '@/libs/I18nNavigation';

type AddToPortfolioFormLabels = {
  title: string;
  /** Shown only when `allowEditVariantSlug` is true. */
  variant_slug?: string;
  quantity: string;
  buy_price_optional: string;
  buy_price_placeholder: string;
  submit: string;
  saving: string;
  sign_in_hint: string;
};

/** Add or update a variant line in the default portfolio (P15). */
export function AddToPortfolioForm(props: {
  initialVariantSlug: string;
  signInHref: string;
  allowEditVariantSlug?: boolean;
  labels: AddToPortfolioFormLabels;
}) {
  const [variantSlug, setVariantSlug] = useState(props.initialVariantSlug);
  const [quantity, setQuantity] = useState('1');
  const [buyPrice, setBuyPrice] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const qty = Number(quantity);
    const body: Record<string, unknown> = {
      variantSlug: variantSlug.trim(),
      quantity: Number.isFinite(qty) && qty > 0 ? qty : 1,
    };
    if (buyPrice.trim() !== '') {
      body.buyPrice = Number(buyPrice);
    }
    await fetch('/api/portfolio/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    setSaving(false);
  };

  return (
    <>
      <SignedOut>
        <Link
          href={props.signInHref}
          className="text-sm font-medium text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline"
        >
          {props.labels.sign_in_hint}
        </Link>
      </SignedOut>
      <SignedIn>
        <form onSubmit={e => void submit(e)} className="space-y-3 rounded-2xl border border-gray-200 p-4">
          <h4 className="font-semibold text-gray-900">{props.labels.title}</h4>
          {props.allowEditVariantSlug && props.labels.variant_slug
            ? (
                <div>
                  <label htmlFor={`pf-slug-${props.initialVariantSlug}`} className="block text-xs font-medium text-gray-600">
                    {props.labels.variant_slug}
                  </label>
                  <input
                    id={`pf-slug-${props.initialVariantSlug}`}
                    value={variantSlug}
                    onChange={e => setVariantSlug(e.target.value)}
                    required
                    className="mt-1 h-9 w-full rounded-xl border border-gray-200 px-3 font-mono text-sm"
                  />
                </div>
              )
            : null}
          <div>
            <label htmlFor={`pf-qty-${props.initialVariantSlug}`} className="block text-xs font-medium text-gray-600">
              {props.labels.quantity}
            </label>
            <input
              id={`pf-qty-${props.initialVariantSlug}`}
              value={quantity}
              onChange={e => setQuantity(e.target.value)}
              inputMode="numeric"
              min={1}
              className="mt-1 h-9 w-full rounded-xl border border-gray-200 px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor={`pf-buy-${props.initialVariantSlug}`} className="block text-xs font-medium text-gray-600">
              {props.labels.buy_price_optional}
            </label>
            <input
              id={`pf-buy-${props.initialVariantSlug}`}
              value={buyPrice}
              onChange={e => setBuyPrice(e.target.value)}
              placeholder={props.labels.buy_price_placeholder}
              inputMode="decimal"
              className="mt-1 h-9 w-full rounded-xl border border-gray-200 px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900 disabled:opacity-50"
          >
            {saving ? props.labels.saving : props.labels.submit}
          </button>
        </form>
      </SignedIn>
    </>
  );
}
