import type { Context } from '@deepseek-ai/cordis';
import { createTripKitTools } from './tools.js';

export const name = 'dsh-trip-kit';
export const inject = ['tools'] as const;

interface ToolRegistryLike {
  register(tool: unknown): (() => void) | void;
}

export function apply(ctx: Context): void {
  const fiber = (ctx as unknown as { fiber?: { isDisposed?: boolean; signal?: AbortSignal; uid?: number | null } }).fiber;
  if (fiber?.isDisposed || fiber?.signal?.aborted || fiber?.uid === null) {
    return;
  }

  ctx.effect(() => {
    const registry = (ctx as unknown as { tools?: ToolRegistryLike }).tools;
    if (!registry || typeof registry.register !== 'function') {
      return () => {};
    }
    const disposers: Array<() => void> = [];
    for (const tool of createTripKitTools()) {
      const dispose = registry.register(tool);
      if (typeof dispose === 'function') {
        disposers.push(dispose);
      }
    }
    return () => {
      for (let i = disposers.length - 1; i >= 0; i -= 1) {
        disposers[i]();
      }
    };
  }, 'dsh-trip-kit: tools');
}
