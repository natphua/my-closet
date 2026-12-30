/** Runs at most `max` tasks at once; the rest wait their turn. */
export function createLimiter(max: number) {
  let active = 0;
  const waiting: (() => void)[] = [];

  return async function limit<T>(task: () => Promise<T>): Promise<T> {
    if (active < max) active++;
    else await new Promise<void>((resolve) => waiting.push(resolve));
    try {
      return await task();
    } finally {
      // Hand the slot straight to the next in line, if there is one.
      const next = waiting.shift();
      if (next) next();
      else active--;
    }
  };
}
