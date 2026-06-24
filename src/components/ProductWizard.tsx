import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Plus, Trash2, HelpCircle } from 'lucide-react';
import { Product, Ingredient, RecipeItem, Presentation, Unit } from '../types';
import { calculateUnitCost, calculateBatchCost, calculateEffectiveYield, calculateSuggestedPrice } from '../utils/calc';
import ConverterHelper from './ConverterHelper';

interface ProductWizardProps {
  ingredients: Ingredient[];
  initialProduct?: Product; // For editing
  onSave: (product: Product) => void;
  onCancel: () => void;
  globalDefaultMargin: number;
}

export default function ProductWizard({
  ingredients,
  initialProduct,
  onSave,
  onCancel,
  globalDefaultMargin,
}: ProductWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1: Basic Info
  const [name, setName] = useState(initialProduct?.name || '');
  const [description, setDescription] = useState(initialProduct?.description || '');
  const [comment, setComment] = useState(initialProduct?.comment || '');

  // Step 2: Recipe Ingredients
  // Keep track of recipe as an array of items { ingredientId, quantity }
  const [recipeItems, setRecipeItems] = useState<RecipeItem[]>(
    initialProduct?.recipe || []
  );

  // Step 3: Yield and Waste
  const [batchSize, setBatchSize] = useState<number>(initialProduct?.batchSize || 100);
  const [wastePercentage, setWastePercentage] = useState<number>(
    initialProduct?.wastePercentage || 5
  );

  // Step 4: Presentations
  const [presentations, setPresentations] = useState<Presentation[]>(
    initialProduct?.presentations || [
      {
        id: 'pres-u',
        name: 'Unidad Individual',
        type: 'unit',
        quantity: 1,
        margin: globalDefaultMargin,
        isOverride: false,
      },
      {
        id: 'pres-f',
        name: 'Frasco de 50 unidades',
        type: 'pack',
        quantity: 50,
        margin: globalDefaultMargin - 10 > 0 ? globalDefaultMargin - 10 : globalDefaultMargin,
        isOverride: false,
      },
    ]
  );

  // Step 4.5: Temporary presentation builder states
  const [tempPresName, setTempPresName] = useState('');
  const [tempPresQty, setTempPresQty] = useState<number>(1);
  const [tempPresType, setTempPresType] = useState<'unit' | 'pack' | 'weight'>('pack');
  const [tempPresMargin, setTempPresMargin] = useState<number>(globalDefaultMargin);

  // Helpers
  const handleAddIngredientToRecipe = (ingId: string) => {
    if (recipeItems.some((item) => item.ingredientId === ingId)) return;
    setRecipeItems([...recipeItems, { ingredientId: ingId, quantity: 0 }]);
  };

  const handleRemoveIngredientFromRecipe = (ingId: string) => {
    setRecipeItems(recipeItems.filter((item) => item.ingredientId !== ingId));
  };

  const handleUpdateRecipeQuantity = (ingId: string, qty: number) => {
    setRecipeItems(
      recipeItems.map((item) =>
        item.ingredientId === ingId ? { ...item, quantity: qty } : item
      )
    );
  };

  const handleAddPresentation = () => {
    if (!tempPresName.trim() || tempPresQty <= 0) return;
    const newPres: Presentation = {
      id: `pres-${Date.now()}`,
      name: tempPresName,
      type: tempPresType,
      quantity: tempPresQty,
      margin: tempPresMargin,
      isOverride: false,
    };
    setPresentations([...presentations, newPres]);
    setTempPresName('');
    setTempPresQty(1);
    setTempPresMargin(globalDefaultMargin);
  };

  const handleRemovePresentation = (id: string) => {
    setPresentations(presentations.filter((p) => p.id !== id));
  };

  const handleUpdatePresentationMargin = (id: string, marginVal: number) => {
    setPresentations(
      presentations.map((p) => (p.id === id ? { ...p, margin: marginVal } : p))
    );
  };

  const handleOverridePrice = (id: string, price: number, active: boolean) => {
    setPresentations(
      presentations.map((p) =>
        p.id === id ? { ...p, finalPriceOverride: price, isOverride: active } : p
      )
    );
  };

  // Re-calculate intermediate values for Step 2 and 3 display
  const currentTempProduct: Product = {
    id: initialProduct?.id || 'temp',
    name,
    description,
    recipe: recipeItems,
    batchSize,
    wastePercentage,
    comment,
    createdAt: initialProduct?.createdAt || new Date().toISOString(),
    presentations,
  };

  const batchCost = calculateBatchCost(currentTempProduct, ingredients);
  const effectiveYield = calculateEffectiveYield(currentTempProduct);
  const unitCost = batchCost / effectiveYield;

  const handleSaveProduct = () => {
    if (!name.trim()) return;
    const finalProduct: Product = {
      id: initialProduct?.id || `prod-${Date.now()}`,
      name,
      description,
      recipe: recipeItems,
      batchSize,
      wastePercentage,
      comment,
      createdAt: initialProduct?.createdAt || new Date().toISOString(),
      presentations,
    };
    onSave(finalProduct);
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-5 space-y-5 animate-in slide-in-from-right duration-200">
      
      {/* Wizard Header Progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs font-black text-pink-600 uppercase tracking-widest">
            {initialProduct ? 'Editar Receta' : 'Crear Nueva Receta'}
          </span>
          <span className="text-xs font-bold text-gray-400">Paso {step} de 5</span>
        </div>
        
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-pink-500 rounded-full transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* STEP 1: Basic Info */}
      {step === 1 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="border-b border-gray-50 pb-2">
            <h3 className="text-sm font-black text-gray-800">Paso 1: Datos del Producto</h3>
            <p className="text-[10px] text-gray-500">Comienza dándole un nombre y descripción a tu producto final.</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Nombre del Producto:</label>
              <input
                type="text"
                required
                placeholder="Ej. Gomita Girasol Dulce"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Descripción:</label>
              <textarea
                placeholder="Ej. Gomitas azucaradas de sabor piña con forma de girasol..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Notas o Instrucciones Especiales:</label>
              <textarea
                placeholder="Ej. Dejar secar por 24 horas antes de empacar..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={2}
                className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Ingredients Selector */}
      {step === 2 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="border-b border-gray-50 pb-2">
            <h3 className="text-sm font-black text-gray-800">Paso 2: Formular Receta</h3>
            <p className="text-[10px] text-gray-500">Agrega ingredientes de tu catálogo e indica las cantidades exactas por lote.</p>
          </div>

          {/* Quick Ingredient Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-500">Seleccionar insumo para agregar:</label>
            <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
              {ingredients.map((ing) => {
                const isSelected = recipeItems.some((item) => item.ingredientId === ing.id);
                return (
                  <button
                    key={ing.id}
                    type="button"
                    onClick={() => {
                      if (isSelected) handleRemoveIngredientFromRecipe(ing.id);
                      else handleAddIngredientToRecipe(ing.id);
                    }}
                    className={`text-xs px-3 py-1.5 rounded-full font-bold border shrink-0 transition-all ${
                      isSelected
                        ? 'bg-pink-100 border-pink-300 text-pink-700 shadow-sm'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {ing.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipe Items Quantities Inputs */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
              Ingredientes en la receta
            </h4>

            {recipeItems.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                Selecciona ingredientes arriba para agregarlos a la receta.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {recipeItems.map((item) => {
                  const ing = ingredients.find((i) => i.id === item.ingredientId);
                  if (!ing) return null;
                  
                  return (
                    <div
                      key={item.ingredientId}
                      className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex flex-col gap-2 relative"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-extrabold text-gray-800">{ing.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredientFromRecipe(item.ingredientId)}
                          className="text-gray-300 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex-1 flex items-center gap-1.5">
                          <input
                            type="number"
                            step="any"
                            value={item.quantity || ''}
                            onChange={(e) =>
                              handleUpdateRecipeQuantity(
                                item.ingredientId,
                                Math.max(0, parseFloat(e.target.value) || 0)
                              )
                            }
                            className="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-pink-500 font-bold"
                            placeholder="0"
                          />
                          <span className="text-xs text-gray-500 font-bold">{ing.baseUnit}</span>
                        </div>
                        
                        {/* Inline measurement converter assistant! */}
                        <ConverterHelper
                          magnitude={ing.magnitude}
                          onApply={(baseVal) => handleUpdateRecipeQuantity(item.ingredientId, baseVal)}
                        />
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-gray-400 font-medium pt-0.5">
                        <span>Costo unitario: S/ {ing.costPerBaseUnit.toFixed(4)}/{ing.baseUnit}</span>
                        <span className="font-bold text-gray-600">
                          S/ {(item.quantity * ing.costPerBaseUnit).toFixed(2)} total
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Real-time raw batch cost display */}
          <div className="bg-pink-50 p-3 rounded-2xl border border-pink-100/50 flex justify-between items-center">
            <span className="text-xs font-bold text-pink-700">Costo Estimado del Lote Crudo:</span>
            <span className="text-sm font-black text-pink-700">S/ {batchCost.toFixed(2)}</span>
          </div>
        </div>
      )}

      {/* STEP 3: Yield and Waste (Rendimiento) */}
      {step === 3 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="border-b border-gray-50 pb-2">
            <h3 className="text-sm font-black text-gray-800">Paso 3: Rendimiento de Lote</h3>
            <p className="text-[10px] text-gray-500">Configura cuántas unidades rinde este lote y el porcentaje de desperdicio (merma).</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">
                Rendimiento Nominal del Lote (Piezas/Unidades):
              </label>
              <input
                type="number"
                required
                value={batchSize || ''}
                onChange={(e) => setBatchSize(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 font-bold"
                placeholder="Ej. 100"
              />
              <p className="text-[10px] text-gray-400 mt-1 pl-1">
                ¿Cuántas gomitas individuales caben en el molde por este volumen de lote?
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">
                Porcentaje de Merma o Desperdicio (%):
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="30"
                  step="0.5"
                  value={wastePercentage}
                  onChange={(e) => setWastePercentage(parseFloat(e.target.value))}
                  className="flex-1 accent-pink-500 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm font-black text-gray-700 shrink-0 w-12 text-right">
                  {wastePercentage}%
                </span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1 pl-1">
                Mermas promedio: 3% - 8% por adherencia en ollas o imperfecciones de llenado.
              </p>
            </div>

            {/* Calculations Panel */}
            <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100 space-y-2">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Cálculos en tiempo real
              </h4>
              
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-semibold">Costo total del lote:</span>
                <span className="font-bold text-gray-800">S/ {batchCost.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-semibold">Rendimiento efectivo (real):</span>
                <span className="font-bold text-gray-800">
                  {effectiveYield.toFixed(1)} <span className="text-[10px] text-gray-500">uds</span>
                </span>
              </div>
              
              <div className="border-t border-gray-100 my-2 pt-2 flex justify-between items-center">
                <span className="text-xs font-extrabold text-pink-600">Costo por Unidad Individual:</span>
                <span className="text-base font-black text-pink-600 bg-pink-50 px-2.5 py-0.5 rounded-lg border border-pink-100/50">
                  S/ {unitCost.toFixed(3)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Sale Presentations */}
      {step === 4 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="border-b border-gray-50 pb-2">
            <h3 className="text-sm font-black text-gray-800">Paso 4: Presentaciones de Venta</h3>
            <p className="text-[10px] text-gray-500">Define en qué presentaciones venderás este producto (unidad, frasco, bolsa).</p>
          </div>

          {/* Preset Presentations List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
              Presentaciones Activas
            </h4>

            {presentations.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4 bg-gray-50 rounded-xl">
                Agrega al menos una presentación de venta abajo.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {presentations.map((pres) => {
                  const itemCost = unitCost * pres.quantity;
                  return (
                    <div
                      key={pres.id}
                      className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex items-center justify-between"
                    >
                      <div>
                        <h5 className="text-xs font-extrabold text-gray-800">{pres.name}</h5>
                        <p className="text-[10px] text-gray-400 font-semibold">
                          Cantidad: {pres.quantity} uds • Margen: {pres.margin}%
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Costo calculado: S/ {itemCost.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <label className="block text-[9px] font-bold text-gray-400">MARGEN %:</label>
                          <input
                            type="number"
                            value={pres.margin}
                            onChange={(e) =>
                              handleUpdatePresentationMargin(
                                pres.id,
                                Math.max(0, parseInt(e.target.value) || 0)
                              )
                            }
                            className="w-14 text-center text-xs px-1 py-0.5 bg-white border border-gray-200 rounded font-bold"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemovePresentation(pres.id)}
                          className="text-gray-300 hover:text-rose-500 p-1"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Inline Presentation Builder Form */}
          <div className="bg-pink-50/30 p-3.5 rounded-2xl border border-pink-100/30 space-y-3">
            <h5 className="text-xs font-bold text-pink-700 flex items-center gap-1">
              <Plus size={14} />
              Agregar Nueva Presentación
            </h5>

            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Nombre:</label>
                <input
                  type="text"
                  placeholder="Ej. Bolsa de 12 uds"
                  value={tempPresName}
                  onChange={(e) => setTempPresName(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Equiv. Unidades:</label>
                <input
                  type="number"
                  min="1"
                  value={tempPresQty || ''}
                  onChange={(e) => setTempPresQty(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-0.5">Margen (%):</label>
                <input
                  type="number"
                  value={tempPresMargin || ''}
                  onChange={(e) => setTempPresMargin(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-bold"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddPresentation}
              className="w-full py-1.5 bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs rounded-lg shadow-md flex items-center justify-center gap-1"
            >
              Agregar Presentación
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: Price Recommendations & Override */}
      {step === 5 && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="border-b border-gray-50 pb-2">
            <h3 className="text-sm font-black text-gray-800">Paso 5: Precios Recomendados</h3>
            <p className="text-[10px] text-gray-500">Analiza el costo de cada presentación, ve el precio sugerido y sobrescribe el precio final si lo deseas.</p>
          </div>

          <div className="space-y-3.5">
            <div className="bg-gray-50 p-2.5 rounded-xl text-[10px] text-gray-500 font-semibold flex justify-between items-center">
              <span>Costo base unitario:</span>
              <span className="font-bold text-gray-700">S/ {unitCost.toFixed(3)}</span>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {presentations.map((pres) => {
                const calculatedCost = unitCost * pres.quantity;
                const suggestedPrice = calculateSuggestedPrice(unitCost, pres);
                const finalPrice = pres.isOverride && pres.finalPriceOverride !== undefined
                  ? pres.finalPriceOverride
                  : suggestedPrice;

                return (
                  <div
                    key={pres.id}
                    className="p-3.5 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-2"
                  >
                    <div className="flex justify-between items-center border-b border-gray-50 pb-1.5">
                      <span className="text-xs font-black text-gray-800">{pres.name}</span>
                      <span className="text-[10px] font-bold text-gray-400">{pres.quantity} unidades</span>
                    </div>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Costo total:</span>
                        <span className="font-bold text-gray-700">S/ {calculatedCost.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Margen:</span>
                        <span className="font-bold text-pink-600">{pres.margin}%</span>
                      </div>
                      <div className="flex justify-between col-span-2 border-t border-dashed border-gray-50 pt-1 mt-1 font-semibold text-gray-600">
                        <span>Precio Sugerido:</span>
                        <span className="text-pink-600 font-bold">S/ {suggestedPrice.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Override Price Input */}
                    <div className="pt-2 flex items-center gap-2">
                      <label className="flex items-center gap-1.5 text-[10px] text-gray-500 font-bold shrink-0">
                        <input
                          type="checkbox"
                          checked={pres.isOverride}
                          onChange={(e) => handleOverridePrice(pres.id, finalPrice, e.target.checked)}
                          className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                        />
                        Sobrescribir:
                      </label>
                      
                      <div className="relative flex-1">
                        <span className="absolute left-2.5 top-1.5 text-[10px] text-gray-400 font-bold">S/</span>
                        <input
                          type="number"
                          step="0.10"
                          disabled={!pres.isOverride}
                          value={pres.isOverride ? (pres.finalPriceOverride || '') : suggestedPrice.toFixed(2)}
                          onChange={(e) =>
                            handleOverridePrice(pres.id, parseFloat(e.target.value) || 0, true)
                          }
                          className="w-full text-xs pl-6 pr-2 py-1 bg-gray-50/50 border border-gray-200 rounded-lg focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wizard Footer Navigation Controls */}
      <div className="flex justify-between pt-3 border-t border-gray-50">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((prev) => (prev - 1) as any)}
            className="flex items-center gap-1 px-4 py-2.5 text-xs font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-all"
          >
            <ArrowLeft size={14} />
            <span>Atrás</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-xs font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-all"
          >
            Cancelar
          </button>
        )}

        {step < 5 ? (
          <button
            type="button"
            disabled={step === 2 && recipeItems.length === 0}
            onClick={() => setStep((prev) => (prev + 1) as any)}
            className="btn-bento-pink flex items-center gap-1 px-5 py-2.5 disabled:opacity-50 font-bold text-xs rounded-xl shadow-sm ml-auto"
          >
            <span>Siguiente</span>
            <ArrowRight size={14} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSaveProduct}
            className="btn-bento-mint flex items-center gap-1 px-6 py-2.5 font-extrabold text-xs rounded-xl shadow-sm ml-auto"
          >
            <Check size={14} />
            <span>Guardar Producto</span>
          </button>
        )}
      </div>

    </div>
  );
}
