import { SpanStatusCode } from '@opentelemetry/api';
import type { ReadableSpan } from '@opentelemetry/sdk-trace-base';

import type { CostSpan } from '@reaatech/otel-cost-exporter-core';
import {
  GEN_AI_REQUEST_MODEL,
  GEN_AI_SYSTEM,
  GEN_AI_USAGE_CACHE_CREATION_TOKENS,
  GEN_AI_USAGE_CACHE_READ_TOKENS,
  GEN_AI_USAGE_INPUT_TOKENS,
  GEN_AI_USAGE_OUTPUT_TOKENS,
} from '@reaatech/otel-cost-exporter-core';

function hrTimeToDate(hrTime: [number, number]): Date {
  return new Date(hrTime[0] * 1000 + hrTime[1] / 1e6);
}

function hrTimeToMs(hrTime: [number, number]): number {
  return hrTime[0] * 1000 + hrTime[1] / 1e6;
}

function parseTokenAttribute(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return Number.NaN;
}

export function spanToCostSpan(span: ReadableSpan): CostSpan | null {
  const attrs = span.attributes;

  const provider = attrs[GEN_AI_SYSTEM] as string | undefined;
  const model = attrs[GEN_AI_REQUEST_MODEL] as string | undefined;
  const rawInputTokens = attrs[GEN_AI_USAGE_INPUT_TOKENS];
  const rawOutputTokens = attrs[GEN_AI_USAGE_OUTPUT_TOKENS];

  if (!provider || !model) {
    return null;
  }

  if (rawInputTokens === undefined && rawOutputTokens === undefined) {
    return null;
  }

  const inputTokens = rawInputTokens === undefined ? 0 : parseTokenAttribute(rawInputTokens);
  const outputTokens = rawOutputTokens === undefined ? 0 : parseTokenAttribute(rawOutputTokens);

  const cacheReadTokensRaw = attrs[GEN_AI_USAGE_CACHE_READ_TOKENS];
  const cacheCreationTokensRaw = attrs[GEN_AI_USAGE_CACHE_CREATION_TOKENS];

  const cacheReadTokens =
    cacheReadTokensRaw !== undefined ? parseTokenAttribute(cacheReadTokensRaw) : undefined;
  const cacheCreationTokens =
    cacheCreationTokensRaw !== undefined ? parseTokenAttribute(cacheCreationTokensRaw) : undefined;
  const tokenCounts = [inputTokens, outputTokens, cacheReadTokens ?? 0, cacheCreationTokens ?? 0];
  if (tokenCounts.some((count) => !Number.isSafeInteger(count) || count < 0)) {
    return null;
  }

  const resourceAttrs = span.resource.attributes;
  const serviceName = (resourceAttrs?.['service.name'] as string | undefined) ?? '';

  const spanContext = span.spanContext();
  const startHr = span.startTime;
  const endHr = span.endTime;
  const startTime = hrTimeToDate(startHr);
  const endTime = hrTimeToDate(endHr);
  const durationMs = hrTimeToMs(endHr) - hrTimeToMs(startHr);
  const isError = span.status.code === SpanStatusCode.ERROR;

  return {
    spanId: spanContext.spanId,
    traceId: spanContext.traceId,
    provider,
    model,
    inputTokens,
    outputTokens,
    cacheReadTokens,
    cacheCreationTokens,
    costUsd: 0,
    costBreakdown: {
      inputCostUsd: 0,
      outputCostUsd: 0,
    },
    telemetry: {
      environment: (resourceAttrs?.['deployment.environment'] as string | undefined) ?? '',
      ns: (resourceAttrs?.['service.namespace'] as string | undefined) ?? '',
      service: serviceName,
    },
    timestamp: new Date(),
    startTime,
    endTime,
    durationMs,
    status: isError ? 'error' : 'success',
    errorMessage: isError ? (span.status.message ?? '') : undefined,
  };
}
