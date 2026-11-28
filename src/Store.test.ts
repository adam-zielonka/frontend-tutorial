import { describe, expect, test } from 'vitest';
import { CounterStore, Store } from './Store';

describe('CounterStore', () => {
  test('new counter', () => {
    const counter = new CounterStore();
    expect(counter.value).toBe(0);
  });

  test('add to a typed value', () => {
    const counter = new CounterStore();
    counter.setValue('42');
    counter.add(1);
    expect(counter.value).toBe(43);
  });

  test('ignore invalid input', () => {
    const counter = new CounterStore(5);
    counter.setValue('abc');
    expect(counter.value).toBe(5);
    counter.setValue('-');
    expect(counter.value).toBe(5);
  });

  test('reset', () => {
    const counter = new CounterStore(100);
    counter.reset();
    expect(counter.value).toBe(0);
  });
});

describe('Store', () => {
  test('new store', () => {
    const store = new Store();
    expect(store.counters).toHaveLength(1);
    expect(store.sum).toBe(0);
    expect(store.canAddMoreCounters).toBe(true);
  });

  test('add and remove counters', () => {
    const store = new Store();
    store.addCounter();
    store.addCounter();
    store.addCounter();
    expect(store.counters).toHaveLength(4);
    expect(store.canAddMoreCounters).toBe(false);

    store.addCounter();
    expect(store.counters).toHaveLength(4);

    const first = store.counters[0];
    store.removeCounter(first);
    expect(store.counters).toHaveLength(3);
    expect(store.counters).not.toContain(first);
    expect(store.canAddMoreCounters).toBe(true);
  });
});
