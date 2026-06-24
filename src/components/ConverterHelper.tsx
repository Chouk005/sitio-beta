import React, { useState, useEffect } from 'react';
import { Calculator, Check } from 'lucide-react';
import { Magnitude, Unit } from '../types';
import { UNITS_BY_MAGNITUDE, BASE_UNITS, convertUnit, getUnitLabel } from '../utils/converter';

interface ConverterHelperProps {
  magnitude: Magnitude;
  onApply: (baseValue: number) => void;
}

export default function ConverterHelper({ magnitude, onApply }: ConverterHelperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState<number>(0);
  const [fromUnit, setFromUnit] = useState<Unit>(UNITS_BY_MAGNITUDE[magnitude][0].value);
  const [result, setResult] = useState<number>(0);

  const baseUnit = BASE_UNITS[magnitude];
  const units = UNITS_BY_MAGNITUDE[magnitude];

  useEffect(() => {
    const converted = convertUnit(value, fromUnit, baseUnit, magnitude);
    setResult(Number(converted.toFixed(4)));
  }, [value, fromUnit, magnitude, baseUnit]);

  const handleApply = () => {
    onApply(result);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        id={`btn-conv-${magnitude}`}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-pink-600 bg-pink-50 hover:bg-pink-100 rounded-md border border-pink-200 transition-colors"
        title="Asistente de conversión"
      >
        <Calculator size={13} />
        <span>Convertir</span>
      </button>

      {isOpen && (
        <>
          {/* Backdrop for mobile */}
          <div 
            className="fixed inset-0 z-40 bg-black/10" 
            onClick={() => setIsOpen(false)} 
          />
          
          <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2.5 flex items-center gap-1">
              <Calculator size={14} className="text-pink-500" />
              Asistente de Medidas ({magnitude === 'weight' ? 'Peso' : magnitude === 'volume' ? 'Volumen' : 'Cantidad'})
            </h4>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">
                  Cantidad a convertir:
                </label>
                <input
                  type="number"
                  value={value || ''}
                  onChange={(e) => setValue(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full text-sm px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  placeholder="Ej. 1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    De:
                  </label>
                  <select
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value as Unit)}
                    className="w-full text-xs px-2 py-2 border border-gray-200 rounded-lg bg-gray-50 focus:outline-none"
                  >
                    {units.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                    A:
                  </label>
                  <div className="w-full text-xs px-2 py-2 border border-gray-200 rounded-lg bg-pink-50 text-pink-700 font-medium">
                    {getUnitLabel(baseUnit, magnitude)}
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-500 font-medium">Resultado base:</span>
                <span className="text-sm font-bold text-gray-800">
                  {result} <span className="text-xs text-gray-500">{baseUnit}</span>
                </span>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 text-xs font-medium py-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleApply}
                  className="flex-1 text-xs font-bold py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-lg flex items-center justify-center gap-1 transition-colors"
                >
                  <Check size={14} />
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
