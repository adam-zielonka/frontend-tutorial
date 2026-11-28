import { makeAutoObservable } from 'mobx';

let nextId = 1;

export class CounterStore {
  id = nextId++;
  value = 0;

  constructor(value = 0) {
    this.value = value;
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

  get asString(): string {
    return this.counters.map(c => c.value).join(';');
  }

  fromString = (value: string) => {
    this.counters = value.split(';').map(v =>
      isNaN(+v) ? new CounterStore() : new CounterStore(+v));
  };

  addCounter = () => {
    if (!this.canAddMoreCounters) return;
    this.counters.push(new CounterStore());
  };

  removeCounter = (counter: CounterStore) => {
    this.counters = this.counters.filter(c => c !== counter);
  };
}

export const store = new Store();
