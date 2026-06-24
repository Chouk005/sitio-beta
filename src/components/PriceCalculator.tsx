import React, { useState } from 'react';
import { Search, DollarSign, Percent, Sparkles, RefreshCw, Printer, CheckCircle2, Sliders, ChevronDown, ChevronUp } from 'lucide-react';
import { Product, Ingredient, Presentation } from '../types';
import { calculateUnitCost, calculateSuggestedPrice, calculateAchievedMargin } from '../utils/calc';

interface PriceCalculatorProps {
  products: Product[];
  ingredients: Ingredient[];
  onUpdateProduct: (id: string, updates: Product) => void;
  onUpdateAllPrices: () => void;
  onOpenPrintCatalog: () => void;
}

export default function PriceCalculator({
  products,
  ingredients,
  onUpdateProduct,
  onUpdateAllPrices,
  onOpenPrintCatalog,
}: PriceCalculatorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [recalcAlert, setRecalcAlert] = useState(false);
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);

  const handleRecalculateAll = () => {
    onUpdateAllPrices();
    setRecalcAlert(true);
    setTimeout(() => setRecalcAlert(false), 3000);
  };

  const handleUpdateMargin = (product: Product, presId: string, marginVal: number) => {
    const updatedPresentations = product.presentations.map((p) =>
      p.id === presId ? { ...p, margin: marginVal } : p
    );
    onUpdateProduct(product.id, { ...product, presentations: updatedPresentations });
  };

  const handleToggleOverride = (
    product: Product,
    presId: string,
    isOverride: boolean,
    priceOverride?: number
  ) => {
    const updatedPresentations = product.presentations.map((p) => {
      if (p.id === presId) {
        return {
          ...p,
          isOverride,
          finalPriceOverride: priceOverride !== undefined ? priceOverride : (p.finalPriceOverride || 0),
        };
      }
      return p;
    });
    onUpdateProduct(product.id, { ...product, presentations: updatedPresentations });
  };

  const handlePriceOverrideChange = (product: Product, presId: string, price: number) => {
    const updatedPresentations = product.presentations.map((p) =>
      p.id === presId ? { ...p, finalPriceOverride: price } : p
    );
    onUpdateProduct(product.id, { ...product, presentations: updatedPresentations });
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      
      {/* Search and Universal Actions */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Buscar precios por producto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-shadow"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            id="btn-recalc-all"
            onClick={handleRecalculateAll}
            className="btn-bento-mint flex items-center justify-center gap-1.5 py-3.5 font-extrabold text-xs rounded-xl shadow-sm"
          >
            <RefreshCw size={14} />
            <span>Recalcular Todo</span>
          </button>

          <button
            id="btn-export-catalog"
            onClick={onOpenPrintCatalog}
            className="btn-bento-pink flex items-center justify-center gap-1.5 py-3.5 font-extrabold text-xs rounded-xl shadow-sm"
          >
            <Printer size={14} />
            <span>Exportar Catálogo</span>
          </button>
        </div>
      </div>

      {/* Recalculate Toast Alert */}
      {recalcAlert && (
        <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl flex items-center gap-2.5 text-emerald-800 text-xs font-bold animate-in slide-in-from-top-4 duration-200 shadow-sm">
          <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
          <span>¡Todos los precios y márgenes se han sincronizado con los costos de insumos actuales! ({products.length} productos)</span>
        </div>
      )}

      {/* Recommended Prices Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
          Recomendaciones de Precios por Presentación
        </h3>

        {filteredProducts.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6 bg-white border border-gray-100 rounded-2xl">
            No se encontraron productos para configurar precios.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredProducts.map((prod) => {
              const unitCost = calculateUnitCost(prod, ingredients);
              const isExpanded = expandedProductId === prod.id;

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4 space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-gray-50 pb-2">
                    <div>
                      <h4 className="text-sm font-black text-gray-800">{prod.name}</h4>
                      <p className="text-[10px] text-gray-400 font-semibold">
                        Costo base de fabricación: S/ {unitCost.toFixed(3)} / ud
                      </p>
                    </div>
                    
                    <button
                      onClick={() => setExpandedProductId(isExpanded ? null : prod.id)}
                      className="p-1.5 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  {/* Presentations Table / Form */}
                  <div className={`space-y-3.5 ${isExpanded ? 'block' : 'hidden md:block'}`}>
                    {prod.presentations.map((pres) => {
                      const calculatedCost = unitCost * pres.quantity;
                      const suggestedPrice = calculateSuggestedPrice(unitCost, pres);
                      const finalPrice = pres.isOverride && pres.finalPriceOverride !== undefined
                        ? pres.finalPriceOverride
                        : suggestedPrice;
                      const achievedMargin = calculateAchievedMargin(unitCost, pres);

                      return (
                        <div
                          key={pres.id}
                          className="p-3 bg-gray-50 rounded-2xl border border-gray-100 flex flex-col gap-3 relative overflow-hidden"
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <span className="text-xs font-black text-gray-800">{pres.name}</span>
                              <span className="text-[10px] text-gray-400 font-bold bg-white px-2 py-0.5 rounded ml-2 shadow-sm border border-gray-100">
                                {pres.quantity} unidades
                              </span>
                            </div>
                            
                            {/* Real Achieved Margin Badge */}
                            <span className="text-[10px] font-black bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                              Rentabilidad: {achievedMargin.toFixed(0)}%
                            </span>
                          </div>

                          {/* Slide to change margin directly */}
                          <div className="space-y-1 bg-white p-2.5 rounded-xl border border-gray-100">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-gray-400 font-bold flex items-center gap-0.5">
                                <Sliders size={11} className="text-pink-500" />
                                Margen de Ganancia:
                              </span>
                              <span className="font-extrabold text-pink-600 bg-pink-50 px-1.5 py-0.2 rounded">
                                {pres.margin}% sobre costo
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <input
                                type="range"
                                min="10"
                                max="300"
                                step="5"
                                value={pres.margin}
                                onChange={(e) => handleUpdateMargin(prod, pres.id, parseInt(e.target.value))}
                                className="flex-1 accent-pink-500 h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>
                          </div>

                          {/* Suggested Price vs Manual Price Form */}
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div className="bg-white p-2 rounded-xl border border-gray-100">
                              <span className="block text-[9px] font-bold text-gray-400 uppercase">Costo Base:</span>
                              <span className="font-bold text-gray-700">S/ {calculatedCost.toFixed(2)}</span>
                            </div>

                            <div className="bg-pink-50/50 p-2 rounded-xl border border-pink-100/30">
                              <span className="block text-[9px] font-bold text-pink-600 uppercase">Precio Sugerido:</span>
                              <span className="font-black text-pink-700">S/ {suggestedPrice.toFixed(2)}</span>
                            </div>
                          </div>

                          {/* Override Section */}
                          <div className="pt-1.5 border-t border-dashed border-gray-200 flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-[10px] text-gray-500 font-extrabold select-none">
                              <input
                                type="checkbox"
                                checked={pres.isOverride}
                                onChange={(e) => handleToggleOverride(prod, pres.id, e.target.checked, finalPrice)}
                                className="rounded border-gray-300 text-pink-600 focus:ring-pink-500"
                              />
                              Modificar Precio Final:
                            </label>
                            
                            <div className="relative flex-1">
                              <span className="absolute left-2.5 top-1.5 text-[11px] text-gray-400 font-bold">S/</span>
                              <input
                                type="number"
                                step="0.10"
                                disabled={!pres.isOverride}
                                value={pres.isOverride ? finalPrice : suggestedPrice.toFixed(2)}
                                onChange={(e) => handlePriceOverrideChange(prod, pres.id, parseFloat(e.target.value) || 0)}
                                className="w-full text-xs pl-6 pr-2 py-1 bg-white border border-gray-200 rounded-lg focus:outline-none disabled:bg-gray-100 disabled:text-gray-400 font-black text-gray-700"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {!isExpanded && (
                    <div className="text-center md:hidden pt-1">
                      <button
                        onClick={() => setExpandedProductId(prod.id)}
                        className="text-[10px] font-bold text-pink-500 hover:underline"
                      >
                        Ver {prod.presentations.length} presentaciones...
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
