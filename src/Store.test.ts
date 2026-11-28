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

  test.todo('ignore invalid input');
  test.todo('reset');
});

describe('Store', () => {
  test.todo('new store');
  test.todo('add and remove counters');
});
