import PQueue from 'p-queue';

// Singleton queue — limits concurrency for CPU-bound or rate-limited async tasks.
// Usage: const result = await enqueue(() => someAsyncOperation());
export const taskQueue = new PQueue({ concurrency: 5 });

export async function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = await taskQueue.add(task);
  return result as T;
}
