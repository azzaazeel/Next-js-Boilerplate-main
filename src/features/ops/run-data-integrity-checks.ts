import { eq, isNull } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  dataQualityIssuesSchema,
  jobRunsSchema,
  skinVariantsSchema,
  variantAggregatesSchema,
  variantTrendsSchema,
} from '@/models/Schema';

type RunDataIntegrityChecksResult = {
  jobRunId: number;
  createdIssues: number;
  missingAggregates: number;
  missingTrends: number;
};

/**
 * Runs lightweight integrity checks and logs issues (P17).
 * Uses a unique index to prevent duplicate issue spam.
 */
export async function runDataIntegrityChecks(): Promise<RunDataIntegrityChecksResult> {
  const jobRun = await db
    .insert(jobRunsSchema)
    .values({
      jobName: 'data_integrity_check',
      status: 'running',
      startedAt: new Date(),
    })
    .returning({ id: jobRunsSchema.id })
    .then(rows => rows[0]!);

  try {
    const missingAggregatesRows = await db
      .select({
        variantId: skinVariantsSchema.id,
        variantSlug: skinVariantsSchema.variantSlug,
      })
      .from(skinVariantsSchema)
      .leftJoin(
        variantAggregatesSchema,
        eq(variantAggregatesSchema.variantId, skinVariantsSchema.id),
      )
      .where(isNull(variantAggregatesSchema.id));

    const missingTrendsRows = await db
      .select({
        variantId: skinVariantsSchema.id,
        variantSlug: skinVariantsSchema.variantSlug,
      })
      .from(skinVariantsSchema)
      .leftJoin(
        variantTrendsSchema,
        eq(variantTrendsSchema.variantId, skinVariantsSchema.id),
      )
      .where(isNull(variantTrendsSchema.id));

    await db
      .insert(dataQualityIssuesSchema)
      .values([
        ...missingAggregatesRows.map(row => ({
          issueType: 'missing_aggregate',
          entityType: 'variant',
          entitySlug: row.variantSlug,
          severity: 'high',
          message: `Variant ${row.variantSlug} has no aggregate row`,
          status: 'open',
        })),
        ...missingTrendsRows.map(row => ({
          issueType: 'missing_trend',
          entityType: 'variant',
          entitySlug: row.variantSlug,
          severity: 'high',
          message: `Variant ${row.variantSlug} has no trend row`,
          status: 'open',
        })),
      ])
      .onConflictDoNothing();

    // Unique index can suppress duplicates; for admin overview this approximation is enough.
    const createdIssuesCount
      = missingAggregatesRows.length + missingTrendsRows.length;

    await db
      .update(jobRunsSchema)
      .set({
        status: 'success',
        finishedAt: new Date(),
        processedCount:
          missingAggregatesRows.length + missingTrendsRows.length,
        successCount: missingAggregatesRows.length + missingTrendsRows.length,
        failedCount: 0,
      })
      .where(eq(jobRunsSchema.id, jobRun.id));

    return {
      jobRunId: jobRun.id,
      createdIssues: createdIssuesCount,
      missingAggregates: missingAggregatesRows.length,
      missingTrends: missingTrendsRows.length,
    };
  } catch (error) {
    await db
      .update(jobRunsSchema)
      .set({
        status: 'failed',
        finishedAt: new Date(),
        failedCount: 1,
        errorMessage: error instanceof Error ? error.message : 'unknown',
      })
      .where(eq(jobRunsSchema.id, jobRun.id));
    throw error;
  }
}
