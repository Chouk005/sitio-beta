import { Product, Ingredient, Presentation } from '../types';

/**
 * Calculates the total raw batch cost of a product.
 */
export function calculateBatchCost(product: Product, ingredients: Ingredient[]): number {
  return product.recipe.reduce((total, item) => {
    const ingredient = ingredients.find((i) => i.id === item.ingredientId);
    if (!ingredient) return total;
    return total + item.quantity * ingredient.costPerBaseUnit;
  }, 0);
}

/**
 * Calculates the effective unit yield of a batch after considering the waste percentage (merma).
 */
export function calculateEffectiveYield(product: Product): number {
  const wasteFactor = 1 - product.wastePercentage / 100;
  return Math.max(0.001, product.batchSize * wasteFactor);
}

/**
 * Calculates the cost of a single final unit of a product.
 */
export function calculateUnitCost(product: Product, ingredients: Ingredient[]): number {
  const batchCost = calculateBatchCost(product, ingredients);
  const effectiveYield = calculateEffectiveYield(product);
  return batchCost / effectiveYield;
}

/**
 * Calculates the suggested price of a presentation based on its type, quantity, and profit margin.
 * Formulas:
 * suggested_price = (unit_cost * quantity) * (1 + margin / 100)
 */
export function calculateSuggestedPrice(
  unitCost: number,
  presentation: Presentation
): number {
  const baseCost = unitCost * presentation.quantity;
  return baseCost * (1 + presentation.margin / 100);
}

/**
 * Calculates the real profit margin achieved based on the final price (whether overridden or suggested).
 * markup_percentage = ((price - cost) / cost) * 100
 */
export function calculateAchievedMargin(
  unitCost: number,
  presentation: Presentation
): number {
  const cost = unitCost * presentation.quantity;
  if (cost === 0) return 0;
  const price = presentation.isOverride && presentation.finalPriceOverride !== undefined
    ? presentation.finalPriceOverride
    : calculateSuggestedPrice(unitCost, presentation);
  return ((price - cost) / cost) * 100;
}
