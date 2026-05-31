// Mock dataset for the SmartWaste AI hackathon demo.
// Coordinates roughly centered on South Mumbai so Ganesh Chaturthi context lands.

export type Area = {
  id: string;
  name: string;
  population: number;
  daysSincePickup: number;
  complaints: number;
  /** Polygon corners (lat,lng) for the heatmap overlay */
  polygon: [number, number][];
  /** Centroid for marker placement */
  center: [number, number];
};

export type Truck = {
  id: string;
  name: string;
  driver: string;
  depot: [number, number];
  /** Original fixed route by area id */
  fixedRoute: string[];
  position: [number, number];
};

export type CityEvent = {
  date: string;
  name: string;
  /** Multiplier applied to fill estimate when within +/- 2 days */
  intensity: number;
  affectedAreas?: string[];
};

export const CITY_CENTER: [number, number] = [19.05, 72.87];

export const AREAS: Area[] = [
  {
    id: "A",
    name: "Dharavi East",
    population: 12000,
    daysSincePickup: 3,
    complaints: 22,
    center: [19.044, 72.853],
    polygon: [
      [19.038, 72.846],
      [19.050, 72.847],
      [19.052, 72.860],
      [19.040, 72.862],
    ],
  },
  {
    id: "B",
    name: "Bandra West",
    population: 8000,
    daysSincePickup: 0,
    complaints: 1,
    center: [19.060, 72.830],
    polygon: [
      [19.054, 72.822],
      [19.067, 72.823],
      [19.068, 72.838],
      [19.055, 72.839],
    ],
  },
  {
    id: "C",
    name: "Lalbaug",
    population: 9500,
    daysSincePickup: 2,
    complaints: 31,
    center: [19.000, 72.838],
    polygon: [
      [18.994, 72.831],
      [19.006, 72.832],
      [19.007, 72.845],
      [18.995, 72.846],
    ],
  },
  {
    id: "D",
    name: "Worli Sea Face",
    population: 5500,
    daysSincePickup: 1,
    complaints: 4,
    center: [19.018, 72.815],
    polygon: [
      [19.012, 72.808],
      [19.024, 72.809],
      [19.025, 72.822],
      [19.013, 72.823],
    ],
  },
  {
    id: "E",
    name: "Andheri Market",
    population: 11000,
    daysSincePickup: 2,
    complaints: 18,
    center: [19.119, 72.847],
    polygon: [
      [19.113, 72.840],
      [19.125, 72.841],
      [19.126, 72.854],
      [19.114, 72.855],
    ],
  },
  {
    id: "F",
    name: "Colaba Causeway",
    population: 6200,
    daysSincePickup: 1,
    complaints: 6,
    center: [18.910, 72.815],
    polygon: [
      [18.904, 72.808],
      [18.916, 72.809],
      [18.917, 72.822],
      [18.905, 72.823],
    ],
  },
  {
    id: "G",
    name: "Kurla Junction",
    population: 13500,
    daysSincePickup: 3,
    complaints: 28,
    center: [19.072, 72.879],
    polygon: [
      [19.066, 72.872],
      [19.078, 72.873],
      [19.079, 72.886],
      [19.067, 72.887],
    ],
  },
  {
    id: "H",
    name: "Powai Tech Park",
    population: 4500,
    daysSincePickup: 1,
    complaints: 2,
    center: [19.117, 72.906],
    polygon: [
      [19.111, 72.899],
      [19.123, 72.900],
      [19.124, 72.913],
      [19.112, 72.914],
    ],
  },
];

export const TRUCKS: Truck[] = [
  {
    id: "T-01",
    name: "Truck Corleone",
    driver: "R. Salvatore",
    depot: [19.05, 72.87],
    fixedRoute: ["A", "B", "C", "D"],
    position: [19.05, 72.87],
  },
  {
    id: "T-02",
    name: "Truck Barzini",
    driver: "M. Khan",
    depot: [19.10, 72.86],
    fixedRoute: ["E", "F", "G", "H"],
    position: [19.10, 72.86],
  },
];

export const EVENTS: CityEvent[] = [
  { date: "2025-09-07", name: "Ganesh Chaturthi", intensity: 1.4, affectedAreas: ["A", "C", "F"] },
  { date: "2025-10-20", name: "Diwali", intensity: 1.25 },
  { date: "2025-12-25", name: "Christmas Markets", intensity: 1.15, affectedAreas: ["F", "B"] },
];

export const WEATHER = {
  condition: "Humid, post-monsoon",
  boost: 1.05,
};
