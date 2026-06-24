import React, { useState, useEffect } from 'react';
import { Home, Tag, BookOpen, DollarSign, Settings, LogOut, Key, Shield, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppData, Ingredient, Product, Purchase } from './types';
import { INITIAL_APP_DATA } from './utils/initialData';
import { calculateUnitCost } from './utils/calc';

// Child Components
import PinLockScreen from './components/PinLockScreen';
import Dashboard from './components/Dashboard';
import IngredientsList from './components/IngredientsList';
import ProductsList from './components/ProductsList';
import PriceCalculator from './components/PriceCalculator';
import SettingsPanel from './components/SettingsPanel';
import PrintCatalog from './components/PrintCatalog';

const LOCAL_STORAGE_KEY = 'gummy_cost_calculator_app_state';

export default function App() {
  const [data, setData] = useState<AppData>(INITIAL_APP_DATA);
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ingredients' | 'products' | 'prices' | 'settings'>('dashboard');
  
  // Quick triggers
  const [quickOpenPurchase, setQuickOpenPurchase] = useState(false);
  const [quickOpenRecipe, setQuickOpenRecipe] = useState(false);
  const [isPrintingCatalog, setIsPrintingCatalog] = useState(false);

  // Load state on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        setData(parsed);
        // If pin code exists, lock the screen, otherwise stay unlocked
        setIsLocked(!!parsed.pinCode && parsed.isPinRequired);
      } else {
        // No cache, use initial data and prompt PIN setup
        setData(INITIAL_APP_DATA);
        setIsLocked(!!INITIAL_APP_DATA.pinCode && INITIAL_APP_DATA.isPinRequired);
      }
    } catch (e) {
      console.error('Error loading data from localStorage', e);
    }
  }, []);

  // Save state whenever it changes
  const saveState = (newState: AppData) => {
    setData(newState);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newState));
    } catch (e) {
      console.error('Error saving data to localStorage', e);
    }
  };

  // State Updates
  const handleUpdateSettings = (updates: Partial<AppData>) => {
    const updated = { ...data, ...updates };
    saveState(updated);
  };

  const handleResetData = () => {
    saveState(INITIAL_APP_DATA);
    setIsLocked(false);
    setActiveTab('dashboard');
  };

  const handleImportData = (imported: AppData) => {
    const sanitized = {
      ...INITIAL_APP_DATA,
      ...imported,
    };
    saveState(sanitized);
    setIsLocked(false);
  };

  // --- Ingredient Actions ---
  const handleAddIngredient = (newIng: Omit<Ingredient, 'id' | 'lastUpdated'>) => {
    const ingredient: Ingredient = {
      ...newIng,
      id: `ing-${Date.now()}`,
      lastUpdated: new Date().toISOString(),
    };
    const updatedIngredients = [...data.ingredients, ingredient];
    saveState({ ...data, ingredients: updatedIngredients });
  };

  const handleUpdateIngredient = (id: string, updates: Partial<Ingredient>) => {
    const updatedIngredients = data.ingredients.map((ing) =>
      ing.id === id ? { ...ing, ...updates, lastUpdated: new Date().toISOString() } : ing
    );
    saveState({ ...data, ingredients: updatedIngredients });
  };

  const handleDeleteIngredient = (id: string) => {
    const updatedIngredients = data.ingredients.filter((ing) => ing.id !== id);
    // Also remove from recipes to prevent crash
    const updatedProducts = data.products.map((prod) => ({
      ...prod,
      recipe: prod.recipe.filter((item) => item.ingredientId !== id),
    }));
    saveState({ ...data, ingredients: updatedIngredients, products: updatedProducts });
  };

  // --- Purchase Actions ---
  const handleAddPurchase = (newPurchase: Omit<Purchase, 'id'>) => {
    const purchase: Purchase = {
      ...newPurchase,
      id: `pur-${Date.now()}`,
    };
    
    // Auto-update raw ingredient cost per base unit
    const updatedIngredients = data.ingredients.map((ing) => {
      if (ing.id === purchase.ingredientId) {
        return {
          ...ing,
          costPerBaseUnit: purchase.unitCostCalculated,
          lastUpdated: new Date().toISOString(),
        };
      }
      return ing;
    });

    const updatedPurchases = [purchase, ...data.purchases];
    saveState({ ...data, purchases: updatedPurchases, ingredients: updatedIngredients });
  };

  const handleDeletePurchase = (id: string) => {
    const updatedPurchases = data.purchases.filter((p) => p.id !== id);
    saveState({ ...data, purchases: updatedPurchases });
  };

  // --- Product Actions ---
  const handleAddProduct = (newProd: Product) => {
    const updatedProducts = [...data.products, newProd];
    saveState({ ...data, products: updatedProducts });
  };

  const handleUpdateProduct = (id: string, updates: Product) => {
    const updatedProducts = data.products.map((p) => (p.id === id ? updates : p));
    saveState({ ...data, products: updatedProducts });
  };

  const handleDeleteProduct = (id: string) => {
    const updatedProducts = data.products.filter((p) => p.id !== id);
    saveState({ ...data, products: updatedProducts });
  };

  // Recalculates prices of presentations for all products using their actual current raw ingredient costs
  const handleUpdateAllPrices = () => {
    const updatedProducts = data.products.map((prod) => {
      const unitCost = calculateUnitCost(prod, data.ingredients);
      const updatedPresentations = prod.presentations.map((pres) => {
        // Recalculate suggested price
        const newSuggested = unitCost * pres.quantity * (1 + pres.margin / 100);
        return {
          ...pres,
          // Re-evaluate overrides if they seem out of range or keep them
          finalPriceOverride: pres.isOverride ? (pres.finalPriceOverride || newSuggested) : undefined,
        };
      });
      return { ...prod, presentations: updatedPresentations };
    });
    saveState({ ...data, products: updatedProducts });
  };

  // Trigger from Quick Shortcuts
  const triggerQuickPurchase = () => {
    setActiveTab('ingredients');
    setQuickOpenPurchase(true);
  };

  const triggerQuickRecipe = () => {
    setActiveTab('products');
    setQuickOpenRecipe(true);
  };

  // PIN security unlock handlers
  const handleUnlock = () => {
    setIsLocked(false);
  };

  const handleSetPin = (newPin: string) => {
    const updated = { ...data, pinCode: newPin, isPinRequired: true };
    saveState(updated);
  };

  const handleLockManual = () => {
    if (data.pinCode) {
      setIsLocked(true);
    }
  };

  // Full Printable Catalog View overlay
  if (isPrintingCatalog) {
    return (
      <PrintCatalog
        products={data.products}
        ingredients={data.ingredients}
        onClose={() => setIsPrintingCatalog(false)}
      />
    );
  }

  // Security screen active
  if (isLocked && data.isPinRequired && data.pinCode) {
    return (
      <PinLockScreen
        currentPin={data.pinCode}
        onUnlock={handleUnlock}
        onSetPin={handleSetPin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#16151C] flex flex-col md:flex-row font-sans selection:bg-[#FFEBF0] selection:text-[#FF5E89]">
      
      {/* 1. Sidebar Navigation (Visible on Tablet/PC) */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-white border-r border-[#ECEAE3] p-6 h-screen sticky top-0 z-40 justify-between shrink-0">
        <div className="space-y-8">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 px-2">
            <span className="text-3xl">🍬</span>
            <div>
              <h1 className="text-sm font-black text-[#16151C] tracking-tight leading-none">
                GomitaSuite
              </h1>
              <span className="text-[10px] font-bold text-[#FF5E89] uppercase tracking-wider">
                Socio Repostero
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {/* Nav Item: Dashboard */}
            <button
              onClick={() => {
                setActiveTab('dashboard');
                setQuickOpenPurchase(false);
                setQuickOpenRecipe(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]/70 shadow-xs'
                  : 'text-[#5A5863] font-semibold hover:text-[#16151C] hover:bg-[#FAF9F6]'
              }`}
            >
              <Home size={18} className={activeTab === 'dashboard' ? 'text-[#FF5E89]' : 'text-[#8D8B96]'} />
              <span className="text-sm">Inicio</span>
            </button>

            {/* Nav Item: Ingredients */}
            <button
              onClick={() => {
                setActiveTab('ingredients');
                setQuickOpenPurchase(false);
                setQuickOpenRecipe(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                activeTab === 'ingredients'
                  ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]/70 shadow-xs'
                  : 'text-[#5A5863] font-semibold hover:text-[#16151C] hover:bg-[#FAF9F6]'
              }`}
            >
              <Tag size={18} className={activeTab === 'ingredients' ? 'text-[#FF5E89]' : 'text-[#8D8B96]'} />
              <span className="text-sm">Insumos</span>
            </button>

            {/* Nav Item: Recipes */}
            <button
              onClick={() => {
                setActiveTab('products');
                setQuickOpenPurchase(false);
                setQuickOpenRecipe(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                activeTab === 'products'
                  ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]/70 shadow-xs'
                  : 'text-[#5A5863] font-semibold hover:text-[#16151C] hover:bg-[#FAF9F6]'
              }`}
            >
              <BookOpen size={18} className={activeTab === 'products' ? 'text-[#FF5E89]' : 'text-[#8D8B96]'} />
              <span className="text-sm">Recetas</span>
            </button>

            {/* Nav Item: Prices */}
            <button
              onClick={() => {
                setActiveTab('prices');
                setQuickOpenPurchase(false);
                setQuickOpenRecipe(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                activeTab === 'prices'
                  ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]/70 shadow-xs'
                  : 'text-[#5A5863] font-semibold hover:text-[#16151C] hover:bg-[#FAF9F6]'
              }`}
            >
              <DollarSign size={18} className={activeTab === 'prices' ? 'text-[#FF5E89]' : 'text-[#8D8B96]'} />
              <span className="text-sm">Precios</span>
            </button>

            {/* Nav Item: Settings */}
            <button
              onClick={() => {
                setActiveTab('settings');
                setQuickOpenPurchase(false);
                setQuickOpenRecipe(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 ${
                activeTab === 'settings'
                  ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]/70 shadow-xs'
                  : 'text-[#5A5863] font-semibold hover:text-[#16151C] hover:bg-[#FAF9F6]'
              }`}
            >
              <Settings size={18} className={activeTab === 'settings' ? 'text-[#FF5E89]' : 'text-[#8D8B96]'} />
              <span className="text-sm">Ajustes</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-[#ECEAE3] space-y-3">
          {data.pinCode && (
            <button
              onClick={handleLockManual}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-600 font-semibold text-xs transition-colors"
              title="Bloquear aplicación"
            >
              <span className="flex items-center gap-2">
                <Shield size={14} />
                Bloquear Suite
              </span>
              <span className="text-[9px] bg-rose-100 px-1.5 py-0.5 rounded text-rose-700 uppercase font-bold">Activo</span>
            </button>
          )}
          <div className="px-2 text-center">
            <p className="text-[10px] text-[#8D8B96] font-medium">Socio Repostero v1.2</p>
          </div>
        </div>
      </aside>

      {/* 2. Main Workspace */}
      <div className="flex-1 flex flex-col min-h-screen relative overflow-x-hidden">
        
        {/* Mobile Header (Hidden on Tablet/PC) */}
        <header className="md:hidden bg-white px-5 py-4 border-b border-[#ECEAE3] flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍬</span>
            <div>
              <h1 className="text-sm font-black text-[#16151C] tracking-tight leading-none">
                GomitaSuite
              </h1>
              <span className="text-[10px] font-bold text-[#FF5E89] uppercase tracking-wider">
                Socio Repostero
              </span>
            </div>
          </div>

          {/* Lock or Unlock indicator */}
          {data.pinCode && (
            <button
              onClick={handleLockManual}
              className="p-1.5 text-gray-400 hover:text-[#FF5E89] rounded-lg transition-colors"
              title="Bloquear aplicación"
            >
              <Shield size={16} />
            </button>
          )}
        </header>

        {/* Desktop Header (Hidden on Mobile) */}
        <header className="hidden md:flex bg-white px-8 py-5 border-b border-[#ECEAE3] items-center justify-between sticky top-0 z-30 shadow-xs">
          <div>
            <h2 className="text-lg font-black text-[#16151C] tracking-tight">
              {activeTab === 'dashboard' && 'Panel de Control Principal'}
              {activeTab === 'ingredients' && 'Gestión de Insumos y Materias Primas'}
              {activeTab === 'products' && 'Catálogo de Recetas y Fórmulas'}
              {activeTab === 'prices' && 'Simulador de Precios de Venta'}
              {activeTab === 'settings' && 'Configuración de la Suite'}
            </h2>
            <p className="text-xs text-[#5A5863] mt-0.5">
              {activeTab === 'dashboard' && 'Visión general de rentabilidad y accesos directos.'}
              {activeTab === 'ingredients' && 'Registra insumos, unidades de medida y control de compras.'}
              {activeTab === 'products' && 'Diseña productos, calcula costos de lote y unidades.'}
              {activeTab === 'prices' && 'Simula márgenes de ganancia y exporta catálogos de venta.'}
              {activeTab === 'settings' && 'Personaliza tu moneda, margen por defecto y seguridad PIN.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#5A5863] bg-[#F2EFFB] px-3.5 py-1.5 rounded-full border border-purple-100">
              Moneda: {data.currencySymbol || 'S/'}
            </span>
            <span className="text-xs font-semibold text-[#5A5863] bg-[#FFEBF0] px-3.5 py-1.5 rounded-full border border-pink-100">
              Margen base: {data.globalDefaultMargin}%
            </span>
          </div>
        </header>

        {/* 3. Main Scrollable Content */}
        <main className="flex-1 px-4 py-5 md:px-8 md:py-8 max-w-6xl w-full mx-auto pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'dashboard' && (
                <Dashboard
                  data={data}
                  onNavigate={(tab) => setActiveTab(tab)}
                  onOpenQuickPurchase={triggerQuickPurchase}
                  onOpenQuickRecipe={triggerQuickRecipe}
                />
              )}

              {activeTab === 'ingredients' && (
                <IngredientsList
                  ingredients={data.ingredients}
                  purchases={data.purchases}
                  onAddIngredient={handleAddIngredient}
                  onUpdateIngredient={handleUpdateIngredient}
                  onDeleteIngredient={handleDeleteIngredient}
                  onAddPurchase={handleAddPurchase}
                  onDeletePurchase={handleDeletePurchase}
                  autoOpenPurchase={quickOpenPurchase}
                  onCloseAutoOpen={() => setQuickOpenPurchase(false)}
                />
              )}

              {activeTab === 'products' && (
                <ProductsList
                  products={data.products}
                  ingredients={data.ingredients}
                  onAddProduct={handleAddProduct}
                  onUpdateProduct={handleUpdateProduct}
                  onDeleteProduct={handleDeleteProduct}
                  globalDefaultMargin={data.globalDefaultMargin}
                  openWizardDirectly={quickOpenRecipe}
                  onCloseWizardDirectly={() => setQuickOpenRecipe(false)}
                />
              )}

              {activeTab === 'prices' && (
                <PriceCalculator
                  products={data.products}
                  ingredients={data.ingredients}
                  onUpdateProduct={handleUpdateProduct}
                  onUpdateAllPrices={handleUpdateAllPrices}
                  onOpenPrintCatalog={() => setIsPrintingCatalog(true)}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsPanel
                  data={data}
                  onUpdateSettings={handleUpdateSettings}
                  onResetData={handleResetData}
                  onImportData={handleImportData}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* 4. Bottom Navigation Bar (Optimized for Mobile Touch, Hidden on Tablet/PC) */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#ECEAE3] py-1.5 px-3 flex justify-around items-center z-40 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] pb-safe">
          
          {/* Nav Item: Dashboard */}
          <button
            onClick={() => {
              setActiveTab('dashboard');
              setQuickOpenPurchase(false);
              setQuickOpenRecipe(false);
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
              activeTab === 'dashboard'
                ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]'
                : 'text-gray-400 font-semibold hover:text-gray-600'
            }`}
            style={{ minWidth: '64px', minHeight: '44px' }}
          >
            <Home size={18} />
            <span className="text-[9px] leading-none">Inicio</span>
          </button>

          {/* Nav Item: Ingredients */}
          <button
            onClick={() => {
              setActiveTab('ingredients');
              setQuickOpenPurchase(false);
              setQuickOpenRecipe(false);
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
              activeTab === 'ingredients'
                ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]'
                : 'text-gray-400 font-semibold hover:text-gray-600'
            }`}
            style={{ minWidth: '64px', minHeight: '44px' }}
          >
            <Tag size={18} />
            <span className="text-[9px] leading-none">Insumos</span>
          </button>

          {/* Nav Item: Recipes / Products */}
          <button
            onClick={() => {
              setActiveTab('products');
              setQuickOpenPurchase(false);
              setQuickOpenRecipe(false);
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
              activeTab === 'products'
                ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]'
                : 'text-gray-400 font-semibold hover:text-gray-600'
            }`}
            style={{ minWidth: '64px', minHeight: '44px' }}
          >
            <BookOpen size={18} />
            <span className="text-[9px] leading-none">Recetas</span>
          </button>

          {/* Nav Item: Prices */}
          <button
            onClick={() => {
              setActiveTab('prices');
              setQuickOpenPurchase(false);
              setQuickOpenRecipe(false);
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
              activeTab === 'prices'
                ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]'
                : 'text-gray-400 font-semibold hover:text-gray-600'
            }`}
            style={{ minWidth: '64px', minHeight: '44px' }}
          >
            <DollarSign size={18} />
            <span className="text-[9px] leading-none">Precios</span>
          </button>

          {/* Nav Item: Settings */}
          <button
            onClick={() => {
              setActiveTab('settings');
              setQuickOpenPurchase(false);
              setQuickOpenRecipe(false);
            }}
            className={`flex flex-col items-center gap-1 py-1 px-3.5 rounded-xl transition-all duration-200 ${
              activeTab === 'settings'
                ? 'text-[#FF5E89] font-extrabold bg-[#FFEBF0]'
                : 'text-gray-400 font-semibold hover:text-gray-600'
            }`}
            style={{ minWidth: '64px', minHeight: '44px' }}
          >
            <Settings size={18} />
            <span className="text-[9px] leading-none">Ajustes</span>
          </button>

        </nav>
      </div>

    </div>
  );
}
