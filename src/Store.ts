import { makeAutoObservable } from 'mobx';
import { api } from './api';
import { Ramp } from './Ramp';

export class Store {
  ramps: Ramp[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  init = async () => {
    this.ramps = await api.getRamps();
  };
}

export const store = new Store();
store.init();
