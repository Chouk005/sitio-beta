import React, { useState } from 'react';
import { Search, Plus, Calendar, DollarSign, Tag, Save, Edit2, ShoppingBag, Trash2, HelpCircle } from 'lucide-react';
import { Ingredient, Purchase, Unit, Magnitude } from '../types';
import { UNITS_BY_MAGNITUDE, BASE_UNITS, getUnitLabel, convertUnit } from '../utils/converter';
import ConverterHelper from './ConverterHelper';

interface IngredientsListProps {
  ingredients: Ingredient[];
  purchases: Purchase[];
  onAddIngredient: (ing: Omit<Ingredient, 'id' | 'lastUpdated'>) => void;
  onUpdateIngredient: (id: string, updates: Partial<Ingredient>) => void;
  onDeleteIngredient: (id: string) => void;
  onAddPurchase: (purchase: Omit<Purchase, 'id'>) => void;
  onDeletePurchase: (id: string) => void;
  autoOpenPurchase?: boolean;
  onCloseAutoOpen?: () => void;
}

export default function IngredientsList({
  ingredients,
  purchases,
  onAddIngredient,
  onUpdateIngredient,
  onDeleteIngredient,
  onAddPurchase,
  onDeletePurchase,
  autoOpenPurchase,
  onCloseAutoOpen,
}: IngredientsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals / Form states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isPurchaseOpen, setIsPurchaseOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Monitor quick-action trigger from Dashboard
  React.useEffect(() => {
    if (autoOpenPurchase) {
      setIsPurchaseOpen(true);
      if (onCloseAutoOpen) onCloseAutoOpen();
    }
  }, [autoOpenPurchase]);

  // New Ingredient state
  const [newName, setNewName] = useState('');
  const [newMagnitude, setNewMagnitude] = useState<Magnitude>('weight');
  const [newCost, setNewCost] = useState<number>(0);
  const [newComment, setNewComment] = useState('');

  // New Purchase state
  const [pIngredientId, setPIngredientId] = useState('');
  const [pQty, setPQty] = useState<number>(0);
  const [pUnit, setPUnit] = useState<Unit>('g');
  const [pTotalCost, setPTotalCost] = useState<number>(0);
  const [pDate, setPDate] = useState(new Date().toISOString().split('T')[0]);

  // Handle ingredient magnitude changes to pre-set correct unit in purchase & edit screens
  const handleMagnitudeChange = (mag: Magnitude) => {
    setNewMagnitude(mag);
  };

  const handleCreateIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    onAddIngredient({
      name: newName,
      magnitude: newMagnitude,
      baseUnit: BASE_UNITS[newMagnitude],
      costPerBaseUnit: newCost,
      comment: newComment,
    });

    // Reset fields
    setNewName('');
    setNewMagnitude('weight');
    setNewCost(0);
    setNewComment('');
    setIsAddOpen(false);
  };

  const handleRegisterPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedIng = ingredients.find((i) => i.id === pIngredientId);
    if (!selectedIng || pQty <= 0 || pTotalCost <= 0) return;

    // Convert purchased qty to base unit
    const qtyInBase = convertUnit(pQty, pUnit, selectedIng.baseUnit, selectedIng.magnitude);
    const unitCostCalculated = pTotalCost / qtyInBase;

    // Register purchase
    onAddPurchase({
      date: pDate,
      ingredientId: pIngredientId,
      quantity: pQty,
      unit: pUnit,
      totalCost: pTotalCost,
      unitCostCalculated,
    });

    // Reset purchase form
    setPIngredientId('');
    setPQty(0);
    setPTotalCost(0);
    setIsPurchaseOpen(false);
  };

  const filteredIngredients = ingredients.filter((ing) =>
    ing.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      
      {/* Search and Action Buttons */}
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Buscar ingrediente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-gray-100 rounded-2xl shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-shadow"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            id="btn-add-ingredient"
            onClick={() => setIsAddOpen(true)}
            className="btn-bento-pink flex items-center justify-center gap-1.5 py-3 font-bold text-xs rounded-xl shadow-sm"
          >
            <Plus size={16} />
            Nuevo Insumo
          </button>
          
          <button
            id="btn-register-purchase-trigger"
            onClick={() => setIsPurchaseOpen(true)}
            className="btn-bento-mint flex items-center justify-center gap-1.5 py-3 font-bold text-xs rounded-xl shadow-sm"
          >
            <ShoppingBag size={15} />
            Registrar Compra
          </button>
        </div>
      </div>

      {/* MODAL: Nuevo Ingrediente */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-5 border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-black text-gray-800 flex items-center gap-1.5">
              <Plus size={18} className="text-pink-500" />
              Nuevo Ingrediente / Insumo
            </h3>

            <form onSubmit={handleCreateIngredient} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Nombre:</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Azúcar Blanca"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Magnitud de Medida:</label>
                <select
                  value={newMagnitude}
                  onChange={(e) => handleMagnitudeChange(e.target.value as Magnitude)}
                  className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none"
                >
                  <option value="weight">Peso (gramos, kilos, etc.)</option>
                  <option value="volume">Volumen (mililitros, litros)</option>
                  <option value="count">Conteo (piezas, unidades)</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-gray-500">
                    Costo Inicial por Unidad Base (S/):
                  </label>
                  <ConverterHelper
                    magnitude={newMagnitude}
                    onApply={(baseVal) => {
                      // Cost per base unit = Total Cost (assume 1) / Quantity in base units
                      if (baseVal > 0) {
                        setNewCost(Number((1 / baseVal).toFixed(5)));
                      }
                    }}
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-3 text-sm text-gray-400 font-bold">S/</span>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    placeholder="0.00"
                    value={newCost || ''}
                    onChange={(e) => setNewCost(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full text-sm pl-8 pr-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 pl-1">
                  Ingrese el costo por {BASE_UNITS[newMagnitude]}. Use el asistente de arriba si lo desea.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Notas o Comentarios:</label>
                <textarea
                  placeholder="Ej. Comprar en distribuidora X, rinde excelente."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={2}
                  className="w-full text-sm px-3.5 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 py-3 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white rounded-xl shadow-lg transition-colors"
                >
                  Crear Insumo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Registrar Compra */}
      {isPurchaseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-5 border border-gray-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-black text-gray-800 flex items-center gap-1.5">
              <ShoppingBag size={18} className="text-indigo-500" />
              Registrar Compra de Insumo
            </h3>

            <form onSubmit={handleRegisterPurchase} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Elegir Insumo comprado:</label>
                <select
                  required
                  value={pIngredientId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setPIngredientId(id);
                    const ing = ingredients.find((i) => i.id === id);
                    if (ing) {
                      setPUnit(UNITS_BY_MAGNITUDE[ing.magnitude][0].value);
                    }
                  }}
                  className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none"
                >
                  <option value="">-- Seleccionar --</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} ({BASE_UNITS[ing.magnitude]})
                    </option>
                  ))}
                </select>
              </div>

              {pIngredientId && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Cantidad comprada:</label>
                      <input
                        type="number"
                        step="any"
                        required
                        value={pQty || ''}
                        onChange={(e) => setPQty(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none"
                        placeholder="Ej. 5"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1">Unidad de medida:</label>
                      <select
                        value={pUnit}
                        onChange={(e) => setPUnit(e.target.value as Unit)}
                        className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none"
                      >
                        {ingredients
                          .find((i) => i.id === pIngredientId)
                          ?.magnitude &&
                          UNITS_BY_MAGNITUDE[
                            ingredients.find((i) => i.id === pIngredientId)!.magnitude
                          ].map((u) => (
                            <option key={u.value} value={u.value}>
                              {u.label}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Costo Total pagado (S/):</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-3 text-sm text-gray-400 font-bold">S/</span>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={pTotalCost || ''}
                        onChange={(e) => setPTotalCost(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full text-sm pl-8 pr-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none"
                        placeholder="Ej. 25.00"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Fecha de Compra:</label>
                    <input
                      type="date"
                      required
                      value={pDate}
                      onChange={(e) => setPDate(e.target.value)}
                      className="w-full text-sm px-3.5 py-2.5 border border-gray-200 rounded-xl focus:outline-none bg-gray-50"
                    />
                  </div>

                  {pQty > 0 && pTotalCost > 0 && (
                    <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100 space-y-1">
                      <p className="text-[10px] font-bold text-indigo-700 uppercase tracking-wider">
                        Costo base calculado automáticamente:
                      </p>
                      <p className="text-xs font-bold text-gray-700">
                        S/ { (pTotalCost / convertUnit(pQty, pUnit, ingredients.find((i) => i.id === pIngredientId)!.baseUnit, ingredients.find((i) => i.id === pIngredientId)!.magnitude)).toFixed(5) } por {ingredients.find((i) => i.id === pIngredientId)!.baseUnit}
                      </p>
                      <p className="text-[9px] text-gray-400">
                        * Esto actualizará el costo unitario de {ingredients.find((i) => i.id === pIngredientId)!.name} al guardar.
                      </p>
                    </div>
                  )}
                </>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPurchaseOpen(false)}
                  className="flex-1 py-3 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!pIngredientId || pQty <= 0 || pTotalCost <= 0}
                  className="flex-1 py-3 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg transition-colors disabled:opacity-50"
                >
                  Guardar Compra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lista de Ingredientes */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-1">
          <span>Tus Insumos Registrados</span>
          <span className="bg-gray-100 text-gray-600 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
            {filteredIngredients.length}
          </span>
        </h3>

        {filteredIngredients.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center space-y-2">
            <p className="text-xs text-gray-400">No se encontraron ingredientes.</p>
            <button
              onClick={() => setIsAddOpen(true)}
              className="text-xs font-bold text-pink-500 hover:underline"
            >
              Crea tu primer insumo ahora
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIngredients.map((ing) => {
              const isEditing = editingId === ing.id;
              
              return (
                <div
                  key={ing.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-3 relative overflow-hidden transition-all hover:shadow-md"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-bold text-pink-500 bg-pink-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {ing.magnitude === 'weight' ? 'Peso' : ing.magnitude === 'volume' ? 'Volumen' : 'Cantidad'}
                      </span>
                      <h4 className="text-sm font-black text-gray-800">{ing.name}</h4>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          if (isEditing) {
                            setEditingId(null);
                          } else {
                            setEditingId(ing.id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`¿Seguro que deseas eliminar "${ing.name}"? Esto afectará recetas que lo usen.`)) {
                            onDeleteIngredient(ing.id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Edit form inline */}
                  {isEditing ? (
                    <div className="space-y-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-gray-500">
                            Costo por unidad base (S/):
                          </label>
                          <ConverterHelper
                            magnitude={ing.magnitude}
                            onApply={(baseVal) => {
                              if (baseVal > 0) {
                                onUpdateIngredient(ing.id, {
                                  costPerBaseUnit: Number((1 / baseVal).toFixed(5)),
                                  lastUpdated: new Date().toISOString()
                                });
                              }
                            }}
                          />
                        </div>
                        <div className="relative">
                          <span className="absolute left-2.5 top-2.5 text-xs text-gray-400 font-bold">S/</span>
                          <input
                            type="number"
                            step="0.0001"
                            defaultValue={ing.costPerBaseUnit}
                            onBlur={(e) => {
                              const val = parseFloat(e.target.value);
                              if (!isNaN(val) && val >= 0) {
                                onUpdateIngredient(ing.id, {
                                  costPerBaseUnit: val,
                                  lastUpdated: new Date().toISOString(),
                                });
                              }
                            }}
                            className="w-full text-xs pl-7 pr-3 py-2 border border-gray-200 bg-white rounded-lg focus:outline-none"
                          />
                        </div>
                        <p className="text-[9px] text-gray-400 mt-1 pl-1">
                          Costo por {ing.baseUnit}. Se guarda al salir del campo.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 mb-1">Comentarios:</label>
                        <textarea
                          defaultValue={ing.comment || ''}
                          onBlur={(e) => {
                            onUpdateIngredient(ing.id, { comment: e.target.value });
                          }}
                          placeholder="Añade algún comentario..."
                          rows={2}
                          className="w-full text-xs px-2.5 py-2 border border-gray-200 bg-white rounded-lg focus:outline-none"
                        />
                      </div>
                      
                      <button
                        onClick={() => setEditingId(null)}
                        className="w-full py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold hover:bg-indigo-700"
                      >
                        Listo / Cerrar edición
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-semibold">Costo por unidad base:</span>
                        <span className="font-bold text-gray-800 bg-gray-50 px-2.5 py-1 rounded-lg">
                          S/ {ing.costPerBaseUnit.toFixed(4)} <span className="text-[10px] text-gray-400 font-normal">/{ing.baseUnit}</span>
                        </span>
                      </div>

                      {/* Comment Display */}
                      {ing.comment && (
                        <div className="bg-yellow-50/50 p-2.5 rounded-xl border border-yellow-100 text-xs text-amber-800 leading-normal pl-3 relative">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400 rounded-l" />
                          <p className="italic">{ing.comment}</p>
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[10px] text-gray-400 pt-1 border-t border-gray-50">
                        <span>Último cambio:</span>
                        <span className="font-semibold">{new Date(ing.lastUpdated).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Historial de Compras (Simple) */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3 shadow-sm">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-0.5">
          Últimas Compras de Insumos
        </h3>

        {purchases.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-4">
            No hay compras registradas. Registra una para ver el historial y actualizar costos automáticamente.
          </p>
        ) : (
          <div className="divide-y divide-gray-50 max-h-60 overflow-y-auto pr-1">
            {purchases.map((pur) => {
              const ing = ingredients.find((i) => i.id === pur.ingredientId);
              return (
                <div key={pur.id} className="py-2.5 flex justify-between items-center text-xs">
                  <div>
                    <h5 className="font-bold text-gray-800">{ing ? ing.name : 'Insumo Eliminado'}</h5>
                    <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                      <Calendar size={10} />
                      {pur.date} • Compra: {pur.quantity} {pur.unit}
                    </p>
                  </div>
                  <div className="text-right flex items-center gap-3">
                    <div>
                      <p className="font-black text-gray-800">S/ {pur.totalCost.toFixed(2)}</p>
                      <p className="text-[9px] text-gray-400">
                        S/ {pur.unitCostCalculated.toFixed(4)}/{ing?.baseUnit}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm('¿Seguro que deseas eliminar este registro de compra? (No revertirá el costo del ingrediente)')) {
                          onDeletePurchase(pur.id);
                        }
                      }}
                      className="text-gray-300 hover:text-rose-500 p-1"
                      title="Eliminar de historial"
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

    </div>
  );
}
