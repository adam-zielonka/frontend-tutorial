import { Ramp } from './Ramp';

const BASE_URL = 'https://raw.githubusercontent.com/adam-zielonka/shippingboard-lite/bdd5494f80b7/src/api/';

type RampResponse = {
  ramp_id: string;
  description: string;
};

export class API {
  async getRamps(): Promise<Ramp[]> {
    const response = await fetch(BASE_URL + 'RAMPS.json');

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const json = await response.json() as RampResponse[];

    return json.map(r => new Ramp(r.ramp_id, r.description));
  }
}

export const api = new API();
