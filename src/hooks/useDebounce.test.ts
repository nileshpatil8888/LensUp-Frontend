import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '@/hooks/useDebounce';

describe('useDebounce', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300));
    expect(result.current).toBe('hello');
  });

  it('should debounce value changes', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 300 } }
    );

    // Value should still be initial
    expect(result.current).toBe('hello');

    // Update the value
    rerender({ value: 'world', delay: 300 });

    // Should still be old value before delay
    expect(result.current).toBe('hello');

    // Fast-forward past the delay
    act(() => { vi.advanceTimersByTime(300); });

    // Now should be updated
    expect(result.current).toBe('world');
  });

  it('should reset timer on rapid value changes', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'a' } }
    );

    rerender({ value: 'ab' });
    act(() => { vi.advanceTimersByTime(100); });

    rerender({ value: 'abc' });
    act(() => { vi.advanceTimersByTime(100); });

    // Still original value since timer keeps resetting
    expect(result.current).toBe('a');

    // Fast-forward past the full delay after last change
    act(() => { vi.advanceTimersByTime(300); });

    // Should now be the latest value
    expect(result.current).toBe('abc');
  });

  it('should use default delay of 300ms', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value),
      { initialProps: { value: 'initial' } }
    );

    rerender({ value: 'updated' });

    act(() => { vi.advanceTimersByTime(299); });
    expect(result.current).toBe('initial');

    act(() => { vi.advanceTimersByTime(1); });
    expect(result.current).toBe('updated');
  });
});
