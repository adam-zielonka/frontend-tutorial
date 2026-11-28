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

  addCounter = () => {
    this.counters.push(new CounterStore());
  };
}

export const store = new Store();
