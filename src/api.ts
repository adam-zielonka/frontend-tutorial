import { Ramp } from './Ramp';

export class API {
  async getRamps(): Promise<Ramp[]> {
    return [new Ramp('001', 'A'), new Ramp('002', 'B')];
  }
}

export const api = new API();
