import { type ChassisParams } from '../../params/chassisParams';

export interface RegenerationScenario {
  name: string;
  description: string;
  params: ChassisParams;
  expectedOutcome: string;
}

export const REGENERATION_SCENARIOS: RegenerationScenario[] = [
  {
    name: 'Minimum dimensions',
    description: 'Test with smallest allowed dimensions',
    params: {
      structureType: 'automotive',
      length: 500,
      width: 300,
      height: 200,
      tubeDiameter: 10,
      material: 'steel',
      loadCapacity: 50,
    },
    expectedOutcome: 'Should generate valid compact chassis without self-intersections',
  },
  {
    name: 'Maximum dimensions',
    description: 'Test with largest allowed dimensions',
    params: {
      structureType: 'automotive',
      length: 5000,
      width: 3000,
      height: 2000,
      tubeDiameter: 150,
      material: 'steel',
      loadCapacity: 5000,
    },
    expectedOutcome: 'Should generate valid large chassis without performance issues',
  },
  {
    name: 'Bike frame standard',
    description: 'Standard bike frame dimensions',
    params: {
      structureType: 'bike',
      length: 1800,
      width: 600,
      height: 1000,
      tubeDiameter: 35,
      material: 'aluminum',
      loadCapacity: 150,
    },
    expectedOutcome: 'Should generate valid bike frame with proper diamond structure',
  },
  {
    name: 'Extreme aspect ratio',
    description: 'Very long and narrow chassis',
    params: {
      structureType: 'automotive',
      length: 4500,
      width: 400,
      height: 300,
      tubeDiameter: 25,
      material: 'carbon-fiber',
      loadCapacity: 200,
    },
    expectedOutcome: 'Should handle extreme aspect ratios without topology errors',
  },
  {
    name: 'Rapid parameter changes',
    description: 'Simulate rapid user input changes',
    params: {
      structureType: 'automotive',
      length: 2000,
      width: 1200,
      height: 600,
      tubeDiameter: 45,
      material: 'titanium',
      loadCapacity: 800,
    },
    expectedOutcome: 'Should cancel previous generation and produce correct result',
  },
];
