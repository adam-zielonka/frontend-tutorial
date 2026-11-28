import { makeAutoObservable, runInAction } from 'mobx';
import { api } from './api';
import { Ramp } from './Ramp';

export class Store {
  ramps: Ramp[] = [];
  status: 'loading' | 'error' | 'done' = 'loading';
  error = '';

  constructor() {
    makeAutoObservable(this);
  }

  init = async () => {
    this.status = 'loading';

    try {
      const ramps = await api.getRamps();

      runInAction(() => {
        this.ramps = ramps;
        this.status = 'done';
      });
    } catch (error) {
      runInAction(() => {
        this.status = 'error';
        this.error = String(error);
      });
    }
  };
}

export const store = new Store();
store.init();
