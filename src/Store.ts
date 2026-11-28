import { makeAutoObservable } from 'mobx';

let nextId = 1;

export class CounterStore {
  id = nextId++;
  value = 0;

  constructor() {
    makeAutoObservable(this);
  }

  add = (value: number) => {
    this.value += value;
  };

  setValue = (value: string) => {
    if (!isNaN(+value)) this.value = +value;
  };

  reset = () => {
    this.value = 0;
  };
}

export class Store {
  counters: CounterStore[] = [new CounterStore()];

  constructor() {
    makeAutoObservable(this);
  }

  get canAddMoreCounters(): boolean {
    return this.counters.length < 4;
  }

  get sum(): number {
    return this.counters.reduce((sum, c) => sum + c.value, 0);
  }

  addCounter = () => {
    if (!this.canAddMoreCounters) return;
    this.counters.push(new CounterStore());
  };

  removeCounter = (counter: CounterStore) => {
    this.counters = this.counters.filter(c => c !== counter);
  };
}

export const store = new Store();

declare global {
  interface Window { store: Store }
}
window.store = store;
