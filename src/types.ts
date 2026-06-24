export type Magnitude = 'weight' | 'volume' | 'count';

export type Unit = 'kg' | 'g' | 'lb' | 'oz' | 'l' | 'ml' | 'unid' | 'docena' | 'ciento';

export interface Ingredient {
  id: string;
  name: string;
  magnitude: Magnitude;
  baseUnit: 'g' | 'ml' | 'unid';
  costPerBaseUnit: number; // In Soles (S/) per g, ml, or unid
  lastUpdated: string; // ISO String
  comment?: string;
}

export interface Purchase {
  id: string;
  date: string;
  ingredientId: string;
  quantity: number;
  unit: Unit;
  totalCost: number; // Total paid in S/
  unitCostCalculated: number; // S/ per base unit
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number; // Always in base unit (g, ml, or unid)
}

export interface Presentation {
  id: string;
  name: string; // e.g., "Unidad (1 ud)", "Frasco (50 uds)", "Bolsa (100g)"
  type: 'unit' | 'pack' | 'weight';
  quantity: number; // Number of units (e.g., 1, 50) or grams (e.g., 100)
  margin: number; // e.g., 50 (for 50% profit margin)
  finalPriceOverride?: number; // Overwritten final price in S/
  isOverride: boolean;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  recipe: RecipeItem[];
  batchSize: number; // Number of units produced in this batch (lote)
  wastePercentage: number; // Merma % (e.g., 5 for 5%)
  comment?: string;
  createdAt: string;
  presentations: Presentation[];
}

export interface AppData {
  ingredients: Ingredient[];
  purchases: Purchase[];
  products: Product[];
  pinCode: string; // 4-digit pin or empty if not set
  isPinRequired: boolean; // default true if pin is set
  globalDefaultMargin: number; // default 50%
}
