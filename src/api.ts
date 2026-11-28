import { Ramp } from './Ramp';

const BASE_URL = 'https://raw.githubusercontent.com/adam-zielonka/shippingboard-lite/bdd5494f80b7/src/api/';

type RampResponse = {
  ramp_id: string;
  description: string;
};

export class API {
  getRamps(): Promise<Ramp[]> {
    return fetch(BASE_URL + 'RAMPS.json')
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        return response.json() as Promise<RampResponse[]>;
      })
      .then(json => json.map(r => new Ramp(r.ramp_id, r.description)));
  }
}

export const api = new API();
