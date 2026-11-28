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

  addCounter = () => {
    if (!this.canAddMoreCounters) return;
    this.counters.push(new CounterStore());
  };

  removeCounter = (counter: CounterStore) => {
    this.counters = this.counters.filter(c => c !== counter);
  };
}

export const store = new Store();
