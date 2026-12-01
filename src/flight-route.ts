type FlightAirport = { code: string; name?: string };

export type FlightRoute = {
  source: 'FlyItalyADSB' | 'AirLabs';
  kind: 'usual' | 'current';
  number: string;
  origin: FlightAirport;
  destination: FlightAirport;
  airline?: string;
};

export function airportLabel({ code, name }: FlightAirport) {
  return name && name !== code ? `${name} (${code})` : code;
}

