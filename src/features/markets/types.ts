export type MarketsSearchParams = {
  q?: string;
  type?: 'p2p' | 'bot' | 'hybrid';
  crypto?: string;
  instantSell?: string;
  sort?:
    | 'trust_desc'
    | 'safety_desc'
    | 'fee_asc'
    | 'inventory_desc'
    | 'updated';
  /** `compare` shows sortable table (P13). */
  view?: string;
  page?: string;
};

export type MarketListItem = {
  id: number;
  slug: string;
  name: string;
  logoUrl: string | null;
  feePercent: string | null;
  isActive: boolean;
  marketType: string;
  supportsCrypto: boolean;
  instantSell: boolean;
  trustScore: number | null;
  safetyScore: number | null;
  inventorySize: number | null;
};
