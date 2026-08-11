import { HindsightClient } from '@vectorize-io/hindsight-client';

const HINDSIGHT_URL = import.meta.env.VITE_HINDSIGHT_URL as string | undefined;
const HINDSIGHT_API_KEY = import.meta.env.VITE_HINDSIGHT_API_KEY as string | undefined;

const BANK_ID = 'p2-edutech';

let client: HindsightClient | null = null;
let initChecked = false;

function getClient(): HindsightClient | null {
  if (initChecked) return client;
  initChecked = true;
  if (HINDSIGHT_URL) {
    try {
      client = new HindsightClient({
        baseUrl: HINDSIGHT_URL,
        apiKey: HINDSIGHT_API_KEY,
      });
    } catch {
      client = null;
    }
  }
  return client;
}

export function isHindsightConfigured(): boolean {
  return getClient() !== null;
}

export async function retainMemory(
  content: string,
  tags: string[] = [],
  context?: string,
): Promise<void> {
  const c = getClient();
  if (!c) return;
  try {
    await c.retain(BANK_ID, content, {
      tags: ['p2-edutech', ...tags],
      context,
      timestamp: new Date().toISOString(),
    });
  } catch {
    // graceful — memory layer is non-blocking
  }
}

export async function recallMemories(
  query: string,
  tags: string[] = [],
): Promise<string[]> {
  const c = getClient();
  if (!c) return [];
  try {
    const res = await c.recall(BANK_ID, query, {
      tags: ['p2-edutech', ...tags],
      tagsMatch: 'any',
    });
    return (res.results ?? []).map((r) => r.text);
  } catch {
    return [];
  }
}

export async function reflectOnMemories(
  query: string,
  tags: string[] = [],
): Promise<string | null> {
  const c = getClient();
  if (!c) return null;
  try {
    const res = await c.reflect(BANK_ID, query, {
      tags: ['p2-edutech', ...tags],
    });
    return res.text ?? null;
  } catch {
    return null;
  }
}
