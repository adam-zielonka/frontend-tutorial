import { makeAutoObservable } from 'mobx';

export class CounterStore {
  value = 0;

  constructor() {
    makeAutoObservable(this);
  }

  add = (value: number) => {
    this.value += value;
    console.log(this.value);
  };

  reset = () => {
    this.value = 0;
  };
}

export const store = new CounterStore();
