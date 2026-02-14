/**
 * Timers API
 *
 * setTimeout, setInterval, requestAnimationFrame
 * Aligned with lib.dom.d.ts
 */

import type { TimeoutHandle, IntervalHandle } from "./window.js";

// Timer registry
interface TimerEntry {
  callback: (...args: unknown[]) => void;
  args: unknown[];
  delay: number;
  repeating: boolean;
  scheduledAt: number;
}

const timers = new Map<number, TimerEntry>();
let timerId = 0;
let timerLoopRunning = false;

/**
 * Run pending timers
 */
export function runTimers(): void {
  const now = Date.now();
  const pending: Array<{ id: number; entry: TimerEntry }> = [];

  for (const [id, entry] of timers) {
    if (now - entry.scheduledAt >= entry.delay) {
      pending.push({ id, entry });
    }
  }

  for (const { id, entry } of pending) {
    if (!entry.repeating) {
      timers.delete(id);
    } else {
      entry.scheduledAt = now;
    }

    try {
      entry.callback(...entry.args);
    } catch (e) {
      console.error("Timer callback error:", e);
    }
  }
}

/**
 * Set a timeout
 */
export function setTimeout(
  callback: ((...args: unknown[]) => void) | string,
  delay = 0,
  ...args: unknown[]
): TimeoutHandle {
  const id = ++timerId;

  let fn: (...args: unknown[]) => void;
  if (typeof callback === "string") {
    fn = () => {
      (0, eval)(callback);
    };
  } else {
    fn = callback;
  }

  timers.set(id, {
    callback: fn,
    args,
    delay,
    repeating: false,
    scheduledAt: Date.now(),
  });

  if (!timerLoopRunning) {
    timerLoopRunning = true;
    Promise.resolve().then(processTimerLoop);
  }

  return id;
}

/**
 * Clear a timeout
 */
export function clearTimeout(id: TimeoutHandle): void {
  timers.delete(id);
}

/**
 * Set an interval
 */
export function setInterval(
  callback: ((...args: unknown[]) => void) | string,
  delay = 0,
  ...args: unknown[]
): IntervalHandle {
  const id = ++timerId;

  let fn: (...args: unknown[]) => void;
  if (typeof callback === "string") {
    fn = () => {
      (0, eval)(callback);
    };
  } else {
    fn = callback;
  }

  timers.set(id, {
    callback: fn,
    args,
    delay,
    repeating: true,
    scheduledAt: Date.now(),
  });

  if (!timerLoopRunning) {
    timerLoopRunning = true;
    Promise.resolve().then(processTimerLoop);
  }

  return id;
}

/**
 * Clear an interval
 */
export function clearInterval(id: IntervalHandle): void {
  timers.delete(id);
}

/**
 * Queue a microtask
 */
export function queueMicrotask(callback: () => void): void {
  Promise.resolve().then(callback);
}

// RAF registry
type FrameRequestCallback = (time: number) => void;

const rafCallbacks = new Map<number, FrameRequestCallback>();
let rafId = 0;
let rafPending = false;

/**
 * Request animation frame
 */
export function requestAnimationFrame(callback: FrameRequestCallback): number {
  const id = ++rafId;
  rafCallbacks.set(id, callback);

  if (!rafPending) {
    rafPending = true;
    Promise.resolve().then(processRafCallbacks);
  }

  return id;
}

/**
 * Cancel animation frame
 */
export function cancelAnimationFrame(id: number): void {
  rafCallbacks.delete(id);
}

// Private processing functions

function processTimerLoop(): void {
  runTimers();

  if (timers.size > 0) {
    Promise.resolve().then(processTimerLoop);
  } else {
    timerLoopRunning = false;
  }
}

function processRafCallbacks(): void {
  rafPending = false;

  if (rafCallbacks.size === 0) return;

  const now = performance.now();
  const callbacks = Array.from(rafCallbacks.entries());
  rafCallbacks.clear();

  for (const [, callback] of callbacks) {
    try {
      callback(now);
    } catch (e) {
      console.error("RAF callback error:", e);
    }
  }
}
