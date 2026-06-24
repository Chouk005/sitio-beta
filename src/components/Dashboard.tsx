import React from 'react';
import { TrendingUp, ShoppingBag, Package, AlertCircle, RefreshCw, PlusCircle, ArrowUpRight, DollarSign } from 'lucide-react';
import { motion } from 'motion/react';
import { AppData } from '../types';
import { calculateUnitCost, calculateBatchCost, calculateEffectiveYield } from '../utils/calc';

interface DashboardProps {
  data: AppData;
  onNavigate: (tab: 'dashboard' | 'ingredients' | 'products' | 'prices' | 'settings') => void;
  onOpenQuickPurchase: () => void;
  onOpenQuickRecipe: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 18
    }
  }
};

export default function Dashboard({ data, onNavigate, onOpenQuickPurchase, onOpenQuickRecipe }: DashboardProps) {
  const { ingredients, products, purchases } = data;

  // 1. Total Products
  const totalProducts = products.length;

  // 2. Most Expensive Ingredient
  const getNormalizedCostLabel = (ing: typeof ingredients[0]) => {
    if (ing.magnitude === 'weight') {
      return `S/ ${(ing.costPerBaseUnit * 1000).toFixed(2)} / kg`;
    } else if (ing.magnitude === 'volume') {
      return `S/ ${(ing.costPerBaseUnit * 1000).toFixed(2)} / Litro`;
    } else {
      return `S/ ${ing.costPerBaseUnit.toFixed(2)} / Unidad`;
    }
  };

  const mostExpensiveIngredient = [...ingredients].sort((a, b) => b.costPerBaseUnit - a.costPerBaseUnit)[0];

  // 3. Most Profitable Product
  let mostProfitableProduct = 'Ninguno';
  let maxMargin = 0;

  products.forEach((prod) => {
    prod.presentations.forEach((pres) => {
      if (pres.margin > maxMargin) {
        maxMargin = pres.margin;
        mostProfitableProduct = prod.name;
      }
    });
  });

  // 4. Last Updated Cost
  const lastUpdatedIngredient = [...ingredients].sort((a, b) => {
    return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
  })[0];

  const formatDate = (isoStr: string) => {
    if (!isoStr) return 'N/A';
    const date = new Date(isoStr);
    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-20"
    >
      
      {/* Welcome Banner */}
      <motion.div 
        variants={itemVariants}
        className="bg-gradient-to-r from-[#FF5E89] to-[#FF8FA4] text-white rounded-[28px] p-6 shadow-[0_4px_20px_rgba(255,94,137,0.15)] flex items-center justify-between relative overflow-hidden"
      >
        <div className="space-y-1.5 z-10">
          <span className="text-[10px] bg-white/20 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
            Socio Repostero 🍬
          </span>
          <h2 className="text-2xl font-black tracking-tight font-display">¡Hola, Pastelero!</h2>
          <p className="text-xs text-pink-100 font-medium max-w-md">
            Controla tus recetas, calcula tus márgenes y optimiza tus ganancias al instante.
          </p>
        </div>
        <div className="text-5xl opacity-20 pointer-events-none select-none z-0 transform translate-x-4">
          🍭
        </div>
      </motion.div>

      {/* Grid de Rentabilidad (Bento Dashboard) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Productos Totales */}
        <motion.div variants={itemVariants} className="bento-card">
          <div className="flex items-center justify-between">
            <div className="bento-title !mb-0">
              <Package size={14} className="text-[#FF5E89]" />
              <span>Fórmulas Guardadas</span>
            </div>
            <button 
              onClick={() => onNavigate('products')}
              className="text-[#8D8B96] hover:text-[#FF5E89] transition-colors p-1"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="mt-4">
            <p className="bento-stat-val">{totalProducts}</p>
            <p className="text-[10px] text-[#8D8B96] font-semibold mt-1">Recetas activas</p>
          </div>
        </motion.div>

        {/* Producto Más Rentable */}
        <motion.div variants={itemVariants} className="bento-card">
          <div className="flex items-center justify-between">
            <div className="bento-title !mb-0">
              <TrendingUp size={14} className="text-emerald-500" />
              <span>Rentabilidad Top</span>
            </div>
            <button 
              onClick={() => onNavigate('prices')}
              className="text-[#8D8B96] hover:text-[#FF5E89] transition-colors p-1"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="mt-4">
            <p className="text-sm font-extrabold text-[#16151C] truncate" title={mostProfitableProduct}>
              {mostProfitableProduct}
            </p>
            <p className="text-lg font-black text-emerald-600 mt-1">
              +{maxMargin}% <span className="text-[10px] text-[#8D8B96] font-normal">Margen</span>
            </p>
            <div className="w-full h-1 bg-[#ECEAE3] rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, maxMargin)}%` }} />
            </div>
          </div>
        </motion.div>

        {/* Ingrediente Más Caro */}
        <motion.div variants={itemVariants} className="bento-card col-span-2">
          <div className="flex items-center justify-between">
            <div className="bento-title !mb-0">
              <AlertCircle size={14} className="text-rose-500" />
              <span>Insumo de Mayor Costo</span>
            </div>
            <button 
              onClick={() => onNavigate('ingredients')}
              className="text-[#8D8B96] hover:text-[#FF5E89] transition-colors p-1"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="mt-4">
            {mostExpensiveIngredient ? (
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-base font-extrabold text-[#16151C]">
                    {mostExpensiveIngredient.name}
                  </p>
                  <p className="text-[10px] text-[#8D8B96] font-semibold">
                    Medida base: {mostExpensiveIngredient.baseUnit}
                  </p>
                </div>
                <p className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-xl border border-rose-100">
                  {getNormalizedCostLabel(mostExpensiveIngredient)}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#8D8B96]">Sin ingredientes registrados.</p>
            )}
          </div>
        </motion.div>

        {/* Último Costo Actualizado */}
        <motion.div variants={itemVariants} className="bento-card col-span-2">
          <div className="flex items-center justify-between">
            <div className="bento-title !mb-0">
              <RefreshCw size={14} className="text-emerald-700" />
              <span>Última Sincronización</span>
            </div>
          </div>
          <div className="mt-4">
            {lastUpdatedIngredient ? (
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-extrabold text-[#16151C]">
                    {lastUpdatedIngredient.name}
                  </p>
                  <p className="text-[10px] text-[#8D8B96] font-medium">
                    {formatDate(lastUpdatedIngredient.lastUpdated)}
                  </p>
                </div>
                <p className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-100">
                  S/ {lastUpdatedIngredient.costPerBaseUnit.toFixed(4)} <span className="opacity-85">/{lastUpdatedIngredient.baseUnit}</span>
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#8D8B96]">Ningún cambio registrado aún.</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Botones de Acción Rápida (Mobile-Friendly) */}
      <motion.div variants={itemVariants} className="space-y-3">
        <h3 className="text-xs font-bold text-[#5A5863] uppercase tracking-widest pl-1 font-display">
          Acciones Rápidas
        </h3>
        
        <div className="grid grid-cols-2 gap-3">
          <button
            id="btn-quick-purchase"
            onClick={onOpenQuickPurchase}
            className="btn-bento-mint h-14 flex items-center justify-center gap-2 rounded-2xl shadow-sm text-sm"
          >
            <ShoppingBag size={18} />
            <span>Registrar Compra</span>
          </button>
          
          <button
            id="btn-quick-recipe"
            onClick={onOpenQuickRecipe}
            className="btn-bento-pink h-14 flex items-center justify-center gap-2 rounded-2xl shadow-sm text-sm"
          >
            <PlusCircle size={18} />
            <span>Nueva Receta</span>
          </button>
        </div>
      </motion.div>

      {/* Resumen de Recetas Guardadas y sus costos unitarios */}
      <motion.div variants={itemVariants} className="bento-card">
        <div className="flex items-center justify-between border-b border-[#ECEAE3] pb-3">
          <h3 className="text-xs font-bold text-[#5A5863] uppercase tracking-widest font-display">
            Resumen de Recetas y Costo por Lote
          </h3>
          <button
            onClick={() => onNavigate('products')}
            className="text-xs font-bold text-[#FF5E89] hover:underline"
          >
            Ver todas
          </button>
        </div>

        {products.length === 0 ? (
          <p className="text-xs text-[#8D8B96] text-center py-4">
            No hay recetas registradas todavía. Crea una para ver sus costos.
          </p>
        ) : (
          <div className="divide-y divide-gray-50">
            {products.slice(0, 3).map((prod) => {
              const batchCost = calculateBatchCost(prod, ingredients);
              const unitCost = calculateUnitCost(prod, ingredients);
              
              return (
                <div key={prod.id} className="py-3.5 flex justify-between items-center hover:bg-gray-50/50 -mx-4 px-4 rounded-xl transition-colors">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#16151C]">{prod.name}</h4>
                    <p className="text-[10px] text-[#8D8B96] font-medium">
                      Lote: {prod.batchSize} uds • Merma: {prod.wastePercentage}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[#16151C]">
                      S/ {batchCost.toFixed(2)} <span className="text-[10px] text-[#8D8B96] font-medium">lote</span>
                    </p>
                    <p className="text-[10px] font-bold text-[#FF5E89]">
                      S/ {unitCost.toFixed(3)} <span className="text-[#8D8B96] font-normal">c/u</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

    </motion.div>
  );
}
