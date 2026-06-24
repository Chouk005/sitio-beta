import React, { useEffect } from 'react';
import { Printer, ArrowLeft, Calendar, FileText } from 'lucide-react';
import { Product, Ingredient } from '../types';
import { calculateUnitCost, calculateSuggestedPrice } from '../utils/calc';

interface PrintCatalogProps {
  products: Product[];
  ingredients: Ingredient[];
  onClose: () => void;
}

export default function PrintCatalog({ products, ingredients, onClose }: PrintCatalogProps) {
  // Auto-trigger print view when opened, but let them trigger again manually if they want
  useEffect(() => {
    const timer = setTimeout(() => {
      window.print();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const getPriceOfPresentation = (prod: Product, pres: typeof prod.presentations[0]) => {
    const unitCost = calculateUnitCost(prod, ingredients);
    if (pres.isOverride && pres.finalPriceOverride !== undefined) {
      return pres.finalPriceOverride;
    }
    return calculateSuggestedPrice(unitCost, pres);
  };

  return (
    <div className="min-h-screen bg-white p-6 md:p-12 max-w-4xl mx-auto space-y-8 print:p-0">
      
      {/* Controls - Hidden during Printing */}
      <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100 print:hidden">
        <button
          onClick={onClose}
          className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Volver a la App</span>
        </button>

        <button
          onClick={() => window.print()}
          className="flex items-center gap-1 px-4 py-2 bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
        >
          <Printer size={15} />
          <span>Imprimir / Guardar PDF</span>
        </button>
      </div>

      {/* Main Catalog Header */}
      <div className="text-center space-y-2 border-b-2 border-gray-800 pb-6">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight uppercase">
          Catálogo Oficial de Precios
        </h1>
        <p className="text-sm font-bold text-pink-600 tracking-widest uppercase">
          🍬 Fábrica Artesanal de Gominolas 🍬
        </p>
        
        <div className="flex justify-center gap-4 text-xs text-gray-500 pt-2 font-semibold">
          <span className="flex items-center gap-1">
            <Calendar size={13} />
            Fecha: {new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' })}
          </span>
          <span className="flex items-center gap-1">
            <FileText size={13} />
            Total: {products.length} productos
          </span>
        </div>
      </div>

      {/* Products & Price List */}
      <div className="space-y-8 pt-4">
        {products.map((prod, idx) => {
          return (
            <div key={prod.id} className="space-y-3 break-inside-avoid">
              <div className="flex justify-between items-baseline border-b border-gray-200 pb-1">
                <h3 className="text-lg font-black text-gray-900">
                  {idx + 1}. {prod.name}
                </h3>
                <span className="text-[11px] font-bold text-gray-500 uppercase italic">
                  Garantía de Sabor
                </span>
              </div>

              {prod.description && (
                <p className="text-xs text-gray-600 italic leading-relaxed">
                  {prod.description}
                </p>
              )}

              {/* Presentations List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {prod.presentations.map((pres) => {
                  const finalPrice = getPriceOfPresentation(prod, pres);
                  return (
                    <div
                      key={pres.id}
                      className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-gray-800">{pres.name}</span>
                        <span className="block text-[10px] text-gray-400 font-semibold">
                          Equivalente a {pres.quantity} unidades
                        </span>
                      </div>
                      
                      <div className="text-right">
                        <span className="text-xs text-gray-400 font-bold block">Precio Venta:</span>
                        <span className="text-sm font-black text-pink-600 font-mono">
                          S/ {finalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {prod.comment && (
                <p className="text-[10px] text-gray-400 font-semibold">
                  * Nota: {prod.comment}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 pt-8 text-center text-[10px] text-gray-400 space-y-1 break-inside-avoid">
        <p className="font-bold">Calculadora de Costos de Gominolas - Sistema de Control Interno</p>
        <p>Los precios mostrados están sujetos a cambios según la variación de costos de materias primas.</p>
      </div>

    </div>
  );
}
