import { AppData, Ingredient, Product, Purchase } from '../types';

export const INITIAL_INGREDIENTS: Ingredient[] = [
  {
    id: 'ing-1',
    name: 'Azúcar Blanca',
    magnitude: 'weight',
    baseUnit: 'g',
    costPerBaseUnit: 0.004, // S/ 4.00 per kg
    lastUpdated: new Date().toISOString(),
    comment: 'Comprar de preferencia bulto de 50kg en el mercado central.',
  },
  {
    id: 'ing-2',
    name: 'Gelatina Sin Sabor (Pez)',
    magnitude: 'weight',
    baseUnit: 'g',
    costPerBaseUnit: 0.035, // S/ 35.00 per kg (alta calidad 250 bloom)
    lastUpdated: new Date().toISOString(),
    comment: 'Rinde excelente y da brillo característico.',
  },
  {
    id: 'ing-3',
    name: 'Glucosa Líquida',
    magnitude: 'weight',
    baseUnit: 'g',
    costPerBaseUnit: 0.008, // S/ 8.00 per kg
    lastUpdated: new Date().toISOString(),
    comment: 'Ayuda a evitar la cristalización de las gomitas.',
  },
  {
    id: 'ing-4',
    name: 'Saborizante Concentrado Fresa',
    magnitude: 'volume',
    baseUnit: 'ml',
    costPerBaseUnit: 0.15, // S/ 150.00 por litro
    lastUpdated: new Date().toISOString(),
    comment: 'Usar jeringa milimétrica para dosificar con precisión.',
  },
  {
    id: 'ing-5',
    name: 'Saborizante Concentrado Mentol',
    magnitude: 'volume',
    baseUnit: 'ml',
    costPerBaseUnit: 0.18, // S/ 180.00 por litro
    lastUpdated: new Date().toISOString(),
    comment: 'Sabor muy fuerte, usar con extremo cuidado en las recetas.',
  },
  {
    id: 'ing-6',
    name: 'Colorante Rojo Frutilla',
    magnitude: 'volume',
    baseUnit: 'ml',
    costPerBaseUnit: 0.08, // S/ 80.00 por litro
    lastUpdated: new Date().toISOString(),
    comment: 'Rinde el doble. Añadir gota a gota hasta tono rosa brillante.',
  },
  {
    id: 'ing-7',
    name: 'Frasco de Vidrio de 250ml',
    magnitude: 'count',
    baseUnit: 'unid',
    costPerBaseUnit: 1.20, // S/ 1.20 por pieza
    lastUpdated: new Date().toISOString(),
    comment: 'Ideal para la presentación de frascos de 50 gomitas.',
  },
  {
    id: 'ing-8',
    name: 'Bolsas Celofán Chico',
    magnitude: 'count',
    baseUnit: 'unid',
    costPerBaseUnit: 0.15, // S/ 0.15 por pieza
    lastUpdated: new Date().toISOString(),
    comment: 'Bolsitas para packs individuales de 10 unidades.',
  },
];

export const INITIAL_PURCHASES: Purchase[] = [
  {
    id: 'pur-1',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days ago
    ingredientId: 'ing-1',
    quantity: 10,
    unit: 'kg',
    totalCost: 40.00,
    unitCostCalculated: 0.004,
  },
  {
    id: 'pur-2',
    date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days ago
    ingredientId: 'ing-2',
    quantity: 1,
    unit: 'kg',
    totalCost: 35.00,
    unitCostCalculated: 0.035,
  },
  {
    id: 'pur-3',
    date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 day ago
    ingredientId: 'ing-7',
    quantity: 50,
    unit: 'unid',
    totalCost: 60.00,
    unitCostCalculated: 1.20,
  },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Gomita de Fresa Brillo Osito',
    description: 'Deliciosas gomitas en forma de osito con sabor intenso a fresa natural y acabado abrillantado de alta calidad.',
    batchSize: 100, // Produce 100 gominolas por lote
    wastePercentage: 5, // 5% de merma o pérdidas
    comment: 'Mantener la mezcla a 60°C antes de verter en moldes de ositos.',
    createdAt: new Date().toISOString(),
    recipe: [
      { ingredientId: 'ing-1', quantity: 250 }, // 250g azúcar
      { ingredientId: 'ing-2', quantity: 60 },  // 60g gelatina
      { ingredientId: 'ing-3', quantity: 120 }, // 120g glucosa
      { ingredientId: 'ing-4', quantity: 8 },   // 8ml saborizante
      { ingredientId: 'ing-6', quantity: 4 },   // 4ml colorante
    ],
    presentations: [
      {
        id: 'pres-1-1',
        name: 'Unidad Individual',
        type: 'unit',
        quantity: 1,
        margin: 100, // 100% markup (S/ 0.04 cost -> S/ 0.08, rounded to 0.10 or 0.20)
        finalPriceOverride: 0.20,
        isOverride: true,
      },
      {
        id: 'pres-1-2',
        name: 'Frasco Premium de 50 uds',
        type: 'pack',
        quantity: 50,
        margin: 80, // 80% markup
        finalPriceOverride: 6.00, // Includes glass jar cost inside final calculation (or let's add ingredient if needed)
        isOverride: false,
      },
      {
        id: 'pres-1-3',
        name: 'Bolsita de Regalo de 12 uds',
        type: 'pack',
        quantity: 12,
        margin: 70,
        isOverride: false,
      }
    ],
  },
  {
    id: 'prod-2',
    name: 'Gomitas Refrescantes de Mentol',
    description: 'Gomitas balsámicas para aliviar la garganta con infusión concentrada de mentol y frescura prolongada.',
    batchSize: 80, // Produce 80 unidades
    wastePercentage: 2, // 2% de merma
    comment: 'Perfecto para temporada de invierno. Agregar un toque extra de ácido cítrico.',
    createdAt: new Date().toISOString(),
    recipe: [
      { ingredientId: 'ing-1', quantity: 200 }, // 200g azúcar
      { ingredientId: 'ing-2', quantity: 50 },  // 50g gelatina
      { ingredientId: 'ing-3', quantity: 100 }, // 100g glucosa
      { ingredientId: 'ing-5', quantity: 6 },   // 6ml saborizante mentol
    ],
    presentations: [
      {
        id: 'pres-2-1',
        name: 'Unidad Individual',
        type: 'unit',
        quantity: 1,
        margin: 120, // 120% markup
        finalPriceOverride: 0.30,
        isOverride: true,
      },
      {
        id: 'pres-2-2',
        name: 'Pack de Bolsita de 15 uds',
        type: 'pack',
        quantity: 15,
        margin: 90,
        isOverride: false,
      }
    ],
  }
];

export const INITIAL_APP_DATA: AppData = {
  ingredients: INITIAL_INGREDIENTS,
  purchases: INITIAL_PURCHASES,
  products: INITIAL_PRODUCTS,
  pinCode: '1234', // Default demo PIN
  isPinRequired: true,
  globalDefaultMargin: 50,
};
