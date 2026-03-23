import { eq } from 'drizzle-orm';
import { rebuildVariantTrend } from '@/features/pricing/rebuild-variant-trend';
import { db } from '@/libs/DB';
import {
  collectionsSchema,
  marketPricesSchema,
  marketsSchema,
  priceHistoryDailySchema,
  seoContentsSchema,
  skinsSchema,
  skinVariantsSchema,
  variantAggregatesSchema,
  variantMarketSnapshotsSchema,
  variantTrendsSchema,
} from '@/models/Schema';

export const seedTradecs2SampleData = async () => {
  // Ensure core markets exist (idempotent)
  await db
    .insert(marketsSchema)
    .values([
      {
        name: 'Skinport',
        slug: 'skinport',
        feePercent: '12.00',
        logo: null,
        isActive: true,
      },
      {
        name: 'Buff163',
        slug: 'buff163',
        feePercent: '2.50',
        logo: null,
        isActive: true,
      },
      {
        name: 'CSFloat',
        slug: 'csfloat',
        feePercent: '5.00',
        logo: null,
        isActive: true,
      },
      {
        name: 'CSGOEmpire',
        slug: 'csgoempire',
        feePercent: '5.00',
        logo: null,
        isActive: true,
      },
    ])
    .onConflictDoNothing({ target: marketsSchema.slug });

  const marketDiscovery = [
    {
      slug: 'skinport',
      marketType: 'hybrid' as const,
      supportsCrypto: true,
      instantSell: true,
      trustScore: 88,
      safetyScore: 86,
      inventorySize: 420_000,
    },
    {
      slug: 'buff163',
      marketType: 'bot' as const,
      supportsCrypto: false,
      instantSell: false,
      trustScore: 84,
      safetyScore: 82,
      inventorySize: 980_000,
    },
    {
      slug: 'csfloat',
      marketType: 'hybrid' as const,
      supportsCrypto: true,
      instantSell: false,
      trustScore: 81,
      safetyScore: 83,
      inventorySize: 310_000,
    },
    {
      slug: 'csgoempire',
      marketType: 'p2p' as const,
      supportsCrypto: true,
      instantSell: true,
      trustScore: 72,
      safetyScore: 70,
      inventorySize: 95_000,
    },
  ] as const;

  for (const row of marketDiscovery) {
    await db
      .update(marketsSchema)
      .set({
        marketType: row.marketType,
        supportsCrypto: row.supportsCrypto,
        instantSell: row.instantSell,
        trustScore: row.trustScore,
        safetyScore: row.safetyScore,
        inventorySize: row.inventorySize,
      })
      .where(eq(marketsSchema.slug, row.slug));
  }

  // Ensure core collections exist (idempotent)
  await db
    .insert(collectionsSchema)
    .values([
      {
        slug: 'phoenix',
        name: 'The Phoenix Collection',
        shortDescription: 'A well-known CS collection featuring several iconic rifles.',
        itemCount: 0,
        releasedYear: 2014,
      },
      {
        slug: 'huntsman',
        name: 'The Huntsman Collection',
        shortDescription: 'A collection with popular rifle skins and strong demand.',
        itemCount: 0,
        releasedYear: 2014,
      },
    ])
    .onConflictDoNothing({ target: collectionsSchema.slug });

  // Hard reset TradeCS2 demo data (safe in dev only)
  await db.delete(variantTrendsSchema);
  await db.delete(variantAggregatesSchema);
  await db.delete(variantMarketSnapshotsSchema);
  await db.delete(priceHistoryDailySchema);
  await db.delete(marketPricesSchema);
  await db.delete(skinVariantsSchema);
  await db
    .delete(seoContentsSchema)
    .where(eq(seoContentsSchema.entityType, 'skin'));
  await db.delete(skinsSchema);

  const insertedSkins = await db
    .insert(skinsSchema)
    .values([
      {
        slug: 'ak-47-redline',
        weapon: 'AK-47',
        skinName: 'Redline',
        fullName: 'AK-47 | Redline',
        rarity: 'Classified',
        collection: 'The Phoenix Collection',
        minFloat: '0.10',
        maxFloat: '0.70',
        image: '/images/skins/ak47-redline.webp',
        stattrakSupport: true,
        souvenirSupport: false,
      },
      {
        slug: 'awp-asiimov',
        weapon: 'AWP',
        skinName: 'Asiimov',
        fullName: 'AWP | Asiimov',
        rarity: 'Covert',
        collection: 'The Phoenix Collection',
        minFloat: '0.18',
        maxFloat: '1.00',
        image: null,
        stattrakSupport: true,
        souvenirSupport: false,
      },
      {
        slug: 'm4a4-desert-strike',
        weapon: 'M4A4',
        skinName: 'Desert Strike',
        fullName: 'M4A4 | Desert Strike',
        rarity: 'Classified',
        collection: 'The Huntsman Collection',
        minFloat: '0.06',
        maxFloat: '0.80',
        image: null,
        stattrakSupport: true,
        souvenirSupport: false,
      },
    ])
    .returning();

  const [redline, asiimov, desertStrike] = insertedSkins;

  const insertedFtVariants = await db
    .insert(skinVariantsSchema)
    .values({
      skinId: redline!.id,
      exterior: 'FT',
      isStattrak: false,
      isSouvenir: false,
      variantSlug: 'ak-47-redline-field-tested',
      displayName: 'Field-Tested',
    })
    .returning();

  const ftVariant = insertedFtVariants[0]!;

  const insertedMwVariants = await db
    .insert(skinVariantsSchema)
    .values({
      skinId: redline!.id,
      exterior: 'MW',
      isStattrak: false,
      isSouvenir: false,
      variantSlug: 'ak-47-redline-minimal-wear',
      displayName: 'Minimal Wear',
    })
    .returning();

  const mwVariant = insertedMwVariants[0]!;

  const insertedAsiimovVariants = await db
    .insert(skinVariantsSchema)
    .values([
      {
        skinId: asiimov!.id,
        exterior: 'FT',
        isStattrak: false,
        isSouvenir: false,
        variantSlug: 'awp-asiimov-field-tested',
        displayName: 'Field-Tested',
      },
      {
        skinId: asiimov!.id,
        exterior: 'WW',
        isStattrak: false,
        isSouvenir: false,
        variantSlug: 'awp-asiimov-well-worn',
        displayName: 'Well-Worn',
      },
    ])
    .returning();

  const [asiimovFt, asiimovWw] = insertedAsiimovVariants;

  const insertedDesertStrikeVariants = await db
    .insert(skinVariantsSchema)
    .values({
      skinId: desertStrike!.id,
      exterior: 'MW',
      isStattrak: false,
      isSouvenir: false,
      variantSlug: 'm4a4-desert-strike-minimal-wear',
      displayName: 'Minimal Wear',
    })
    .returning();

  const desertStrikeMw = insertedDesertStrikeVariants[0]!;

  // Update collections itemCount based on inserted skins
  await db
    .update(collectionsSchema)
    .set({
      itemCount: 2,
    })
    .where(eq(collectionsSchema.slug, 'phoenix'));

  await db
    .update(collectionsSchema)
    .set({
      itemCount: 1,
    })
    .where(eq(collectionsSchema.slug, 'huntsman'));

  const [skinportRow] = await db
    .select()
    .from(marketsSchema)
    .where(eq(marketsSchema.slug, 'skinport'));

  const [buffRow] = await db
    .select()
    .from(marketsSchema)
    .where(eq(marketsSchema.slug, 'buff163'));

  await db.insert(marketPricesSchema).values([
    {
      variantId: ftVariant.id,
      marketId: skinportRow?.id ?? 0,
      price: '18.45',
      currency: 'USD',
      volume24h: 32,
      liquidityScore: '75.0',
    },
    {
      variantId: ftVariant.id,
      marketId: buffRow?.id ?? 0,
      price: '16.10',
      currency: 'USD',
      volume24h: 54,
      liquidityScore: '82.0',
    },
    {
      variantId: mwVariant.id,
      marketId: skinportRow?.id ?? 0,
      price: '28.90',
      currency: 'USD',
      volume24h: 21,
      liquidityScore: '70.0',
    },
    {
      variantId: asiimovFt!.id,
      marketId: skinportRow?.id ?? 0,
      price: '95.00',
      currency: 'USD',
      volume24h: 10,
      liquidityScore: '68.0',
    },
    {
      variantId: asiimovWw!.id,
      marketId: buffRow?.id ?? 0,
      price: '82.50',
      currency: 'USD',
      volume24h: 8,
      liquidityScore: '64.0',
    },
    {
      variantId: desertStrikeMw.id,
      marketId: skinportRow?.id ?? 0,
      price: '12.75',
      currency: 'USD',
      volume24h: 18,
      liquidityScore: '59.0',
    },
  ]);

  // Seed variant_market_snapshots based on demo prices (simplified: mirror marketPrices)
  await db.insert(variantMarketSnapshotsSchema).values([
    {
      variantId: ftVariant.id,
      marketId: skinportRow?.id ?? 0,
      price: '18.45',
      currency: 'USD',
      volume24h: 32,
      liquidityScore: 75,
    },
    {
      variantId: ftVariant.id,
      marketId: buffRow?.id ?? 0,
      price: '16.10',
      currency: 'USD',
      volume24h: 54,
      liquidityScore: 82,
    },
    {
      variantId: mwVariant.id,
      marketId: skinportRow?.id ?? 0,
      price: '28.90',
      currency: 'USD',
      volume24h: 21,
      liquidityScore: 70,
    },
    {
      variantId: asiimovFt!.id,
      marketId: skinportRow?.id ?? 0,
      price: '95.00',
      currency: 'USD',
      volume24h: 10,
      liquidityScore: 68,
    },
    {
      variantId: asiimovWw!.id,
      marketId: buffRow?.id ?? 0,
      price: '82.50',
      currency: 'USD',
      volume24h: 8,
      liquidityScore: 64,
    },
    {
      variantId: desertStrikeMw.id,
      marketId: skinportRow?.id ?? 0,
      price: '12.75',
      currency: 'USD',
      volume24h: 18,
      liquidityScore: 59,
    },
  ]);

  // Simple aggregates for demo (min/max/avg + total volume)
  const computeAggregateFor = (
    variantId: number,
    prices: { price: number; marketId: number; volume24h: number }[],
  ) => {
    if (prices.length === 0) {
      return {
        variantId,
        lowestPrice: null,
        highestPrice: null,
        avgPrice: null,
        lowestMarketId: null,
        highestMarketId: null,
        spreadPercent: null,
        totalVolume24h: 0,
      };
    }

    const first = prices[0]!;

    const lowest = prices.reduce((min, row) => {
      return row.price < min.price ? row : min;
    }, first);

    const highest = prices.reduce((max, row) => {
      return row.price > max.price ? row : max;
    }, first);
    const sum = prices.reduce((total, row) => total + row.price, 0);
    const avg = sum / prices.length;
    const lowestValue = lowest.price;
    const highestValue = highest.price;
    const spreadPercent
      = lowestValue > 0 ? ((highestValue - lowestValue) / lowestValue) * 100 : 0;
    const totalVolume24h = prices.reduce(
      (total, row) => total + row.volume24h,
      0,
    );

    return {
      variantId,
      lowestPrice: lowestValue,
      highestPrice: highestValue,
      avgPrice: avg,
      lowestMarketId: lowest.marketId,
      highestMarketId: highest.marketId,
      spreadPercent,
      totalVolume24h,
    };
  };

  const ftPrices = [
    {
      price: 18.45,
      marketId: skinportRow?.id ?? 0,
      volume24h: 32,
    },
    {
      price: 16.1,
      marketId: buffRow?.id ?? 0,
      volume24h: 54,
    },
  ];

  const mwPrices = [
    {
      price: 28.9,
      marketId: skinportRow?.id ?? 0,
      volume24h: 21,
    },
  ];

  const asiimovFtPrices = [
    {
      price: 95,
      marketId: skinportRow?.id ?? 0,
      volume24h: 10,
    },
  ];

  const asiimovWwPrices = [
    {
      price: 82.5,
      marketId: buffRow?.id ?? 0,
      volume24h: 8,
    },
  ];

  const desertStrikePrices = [
    {
      price: 12.75,
      marketId: skinportRow?.id ?? 0,
      volume24h: 18,
    },
  ];

  const aggregateRows = [
    computeAggregateFor(ftVariant.id, ftPrices),
    computeAggregateFor(mwVariant.id, mwPrices),
    computeAggregateFor(asiimovFt!.id, asiimovFtPrices),
    computeAggregateFor(asiimovWw!.id, asiimovWwPrices),
    computeAggregateFor(desertStrikeMw.id, desertStrikePrices),
  ];

  await db.insert(variantAggregatesSchema).values(
    aggregateRows.map(row => ({
      variantId: row.variantId,
      lowestPrice:
        row.lowestPrice === null ? null : row.lowestPrice.toFixed(2),
      highestPrice:
        row.highestPrice === null ? null : row.highestPrice.toFixed(2),
      avgPrice: row.avgPrice === null ? null : row.avgPrice.toFixed(2),
      lowestMarketId: row.lowestMarketId,
      highestMarketId: row.highestMarketId,
      spreadPercent:
        row.spreadPercent === null ? null : row.spreadPercent.toFixed(2),
      totalVolume24h: row.totalVolume24h,
    })),
  );

  const skinportId = skinportRow?.id ?? 0;
  const buffId = buffRow?.id ?? 0;

  const pushHistory = (
    out: {
      variantId: number;
      marketId: number;
      date: string;
      avgPrice: string;
      salesCount: number;
    }[],
    variantId: number,
    marketId: number,
    days: number,
    base: number,
    drift: number,
  ) => {
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const price
        = base + drift * (days - i) + Math.sin(i * 0.18) * 0.2;
      out.push({
        variantId,
        marketId,
        date: dateStr,
        avgPrice: price.toFixed(2),
        salesCount: 2 + (i % 9),
      });
    }
  };

  const historyRows: {
    variantId: number;
    marketId: number;
    date: string;
    avgPrice: string;
    salesCount: number;
  }[] = [];

  pushHistory(historyRows, ftVariant.id, skinportId, 45, 17.8, 0.02);
  pushHistory(historyRows, ftVariant.id, buffId, 45, 15.6, 0.018);
  pushHistory(historyRows, mwVariant.id, skinportId, 28, 27.5, 0.03);
  pushHistory(historyRows, asiimovFt!.id, skinportId, 28, 92, 0.08);
  pushHistory(historyRows, asiimovWw!.id, buffId, 24, 80, 0.06);
  pushHistory(historyRows, desertStrikeMw.id, skinportId, 22, 12.2, 0.015);

  await db.insert(priceHistoryDailySchema).values(historyRows);

  const trendVariantIds = [
    ftVariant.id,
    mwVariant.id,
    asiimovFt!.id,
    asiimovWw!.id,
    desertStrikeMw.id,
  ];
  for (const vid of trendVariantIds) {
    await rebuildVariantTrend(vid);
  }

  await db.insert(seoContentsSchema).values({
    entityType: 'skin',
    entitySlug: 'ak-47-redline',
    title: 'AK-47 | Redline price & markets',
    intro:
      'AK-47 | Redline is one of the most popular AK-47 skins for trading and long-term holding in CS2.',
    mdxBody: null,
  });
};
