import { Magnitude, Unit } from '../types';

export interface UnitInfo {
  value: Unit;
  label: string;
  factorToBase: number; // Multiply by this factor to get base unit (g, ml, or unid)
}

export const UNITS_BY_MAGNITUDE: Record<Magnitude, UnitInfo[]> = {
  weight: [
    { value: 'g', label: 'Gramos (g)', factorToBase: 1 },
    { value: 'kg', label: 'Kilogramos (kg)', factorToBase: 1000 },
    { value: 'lb', label: 'Libras (lb)', factorToBase: 453.592 },
    { value: 'oz', label: 'Onzas (oz)', factorToBase: 28.3495 },
  ],
  volume: [
    { value: 'ml', label: 'Mililitros (ml)', factorToBase: 1 },
    { value: 'l', label: 'Litros (l)', factorToBase: 1000 },
  ],
  count: [
    { value: 'unid', label: 'Unidades (unid)', factorToBase: 1 },
    { value: 'docena', label: 'Docenas (12 uds)', factorToBase: 12 },
    { value: 'ciento', label: 'Cientos (100 uds)', factorToBase: 100 },
  ],
};

export const BASE_UNITS: Record<Magnitude, 'g' | 'ml' | 'unid'> = {
  weight: 'g',
  volume: 'ml',
  count: 'unid',
};

/**
 * Converts a quantity from one unit to another under a specific magnitude.
 */
export function convertUnit(
  value: number,
  fromUnit: Unit,
  toUnit: Unit,
  magnitude: Magnitude
): number {
  const units = UNITS_BY_MAGNITUDE[magnitude];
  const fromInfo = units.find((u) => u.value === fromUnit);
  const toInfo = units.find((u) => u.value === toUnit);

  if (!fromInfo || !toInfo) return value;

  // Convert to base first, then to target
  const valueInBase = value * fromInfo.factorToBase;
  return valueInBase / toInfo.factorToBase;
}

/**
 * Helper to get readable unit labels.
 */
export function getUnitLabel(unit: Unit, magnitude: Magnitude): string {
  const units = UNITS_BY_MAGNITUDE[magnitude];
  const found = units.find((u) => u.value === unit);
  return found ? found.label : unit;
}
