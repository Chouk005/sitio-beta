import React, { useState } from 'react';
import { Search, Plus, Copy, Edit2, Trash2, Calendar, ShoppingBag, Eye, Heart, BookOpen, Layers } from 'lucide-react';
import { Product, Ingredient } from '../types';
import { calculateUnitCost, calculateBatchCost, calculateEffectiveYield } from '../utils/calc';
import ProductWizard from './ProductWizard';

interface ProductsListProps {
  products: Product[];
  ingredients: Ingredient[];
  onAddProduct: (prod: Product) => void;
  onUpdateProduct: (id: string, updates: Product) => void;
  onDeleteProduct: (id: string) => void;
  globalDefaultMargin: number;
  openWizardDirectly?: boolean; // If triggered from Quick Recipe
  onCloseWizardDirectly?: () => void;
}

export default function ProductsList({
  products,
  ingredients,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  globalDefaultMargin,
  openWizardDirectly = false,
  onCloseWizardDirectly,
}: ProductsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Controls if Wizard is open
  const [isWizardOpen, setIsWizardOpen] = useState(openWizardDirectly);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);

  const handleCreateNewProduct = () => {
    setEditingProduct(undefined);
    setIsWizardOpen(true);
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setIsWizardOpen(true);
  };

  const handleDuplicateProduct = (prod: Product) => {
    const duplicated: Product = {
      ...prod,
      id: `prod-${Date.now()}`,
      name: `(Copia) ${prod.name}`,
      createdAt: new Date().toISOString(),
      presentations: prod.presentations.map((p) => ({
        ...p,
        id: `pres-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      })),
    };
    onAddProduct(duplicated);
  };

  const handleSaveWizard = (finalProduct: Product) => {
    if (editingProduct) {
      onUpdateProduct(editingProduct.id, finalProduct);
    } else {
      onAddProduct(finalProduct);
    }
    setIsWizardOpen(false);
    setEditingProduct(undefined);
    if (onCloseWizardDirectly) onCloseWizardDirectly();
  };

  const handleCancelWizard = () => {
    setIsWizardOpen(false);
    setEditingProduct(undefined);
    if (onCloseWizardDirectly) onCloseWizardDirectly();
  };

  const filteredProducts = products.filter((prod) =>
    prod.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isWizardOpen) {
    return (
      <ProductWizard
        ingredients={ingredients}
        initialProduct={editingProduct}
        onSave={handleSaveWizard}
        onCancel={handleCancelWizard}
        globalDefaultMargin={globalDefaultMargin}
      />
    );
  }

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      
      {/* Search and Action Bar */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Buscar producto o receta..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-shadow"
          />
        </div>

        <button
          id="btn-add-recipe-trigger"
          onClick={handleCreateNewProduct}
          className="btn-bento-pink w-full py-3.5 font-extrabold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5"
        >
          <Plus size={16} />
          <span>Crear Nueva Receta con Wizard</span>
        </button>
      </div>

      {/* Products Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-1">
          <span>Tus Recetas y Productos</span>
          <span className="bg-gray-100 text-gray-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
            {filteredProducts.length}
          </span>
        </h3>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 border border-gray-100 text-center space-y-3">
            <BookOpen size={36} className="text-gray-300 mx-auto" />
            <p className="text-xs text-gray-400">No hay productos guardados.</p>
            <button
              onClick={handleCreateNewProduct}
              className="text-xs font-bold text-pink-500 hover:underline"
            >
              Crea tu primer receta ahora con el asistente paso a paso
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredProducts.map((prod) => {
              const batchCost = calculateBatchCost(prod, ingredients);
              const effectiveYield = calculateEffectiveYield(prod);
              const unitCost = calculateUnitCost(prod, ingredients);

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4 space-y-3.5 relative overflow-hidden transition-all hover:shadow-md"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-base font-black text-gray-800 leading-tight">
                        {prod.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                        Creado: {new Date(prod.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleDuplicateProduct(prod)}
                        className="p-1.5 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-lg transition-colors"
                        title="Duplicar producto (Copia)"
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        onClick={() => handleEditProduct(prod)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Editar receta"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`¿Seguro que deseas eliminar "${prod.name}"?`)) {
                            onDeleteProduct(prod.id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Eliminar receta"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {prod.description && (
                    <p className="text-xs text-gray-500 leading-relaxed border-l-2 border-pink-100 pl-2.5">
                      {prod.description}
                    </p>
                  )}

                  {/* Recipe Quick Overview */}
                  <div className="bg-gray-50/50 rounded-2xl p-3 border border-gray-100/30 grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Lote Nominal:</span>
                      <span className="font-bold text-gray-700">{prod.batchSize} unidades</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Porcentaje Merma:</span>
                      <span className="font-bold text-gray-700">{prod.wastePercentage}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Rendimiento Real:</span>
                      <span className="font-bold text-gray-700">{effectiveYield.toFixed(1)} unidades</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-medium">Ingredientes:</span>
                      <span className="font-bold text-gray-700">{prod.recipe.length} insumos</span>
                    </div>
                  </div>

                  {/* Recipe Detail List Drawer style (only if ingredients exist) */}
                  <div className="border-t border-gray-50 pt-2.5 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                        Costo de Fabricación
                      </p>
                      <p className="text-lg font-black text-gray-800">
                        S/ {batchCost.toFixed(2)}{' '}
                        <span className="text-[10px] text-gray-400 font-medium">lote</span>
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] text-pink-500 font-black uppercase tracking-wider">
                        Costo Unitario
                      </p>
                      <p className="text-lg font-black text-pink-600 bg-pink-50 px-3 py-0.5 rounded-xl border border-pink-100/40 inline-block">
                        S/ {unitCost.toFixed(3)}
                      </p>
                    </div>
                  </div>

                  {/* Comment Note display */}
                  {prod.comment && (
                    <div className="bg-indigo-50/30 p-2.5 rounded-xl text-xs text-indigo-700 border border-indigo-100/50 italic">
                      💡 {prod.comment}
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
