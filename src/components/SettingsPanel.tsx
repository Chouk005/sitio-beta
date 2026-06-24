import React, { useState, useRef } from 'react';
import { Lock, Unlock, Download, Upload, RefreshCw, Percent, Shield, CheckCircle, AlertTriangle } from 'lucide-react';
import { AppData } from '../types';

interface SettingsPanelProps {
  data: AppData;
  onUpdateSettings: (updates: Partial<AppData>) => void;
  onResetData: () => void;
  onImportData: (imported: AppData) => void;
}

export default function SettingsPanel({
  data,
  onUpdateSettings,
  onResetData,
  onImportData,
}: SettingsPanelProps) {
  const { pinCode, isPinRequired, globalDefaultMargin } = data;

  const [pinInput, setPinInput] = useState('');
  const [pinChangeMsg, setPinChangeMsg] = useState('');
  const [pinChangeErr, setPinChangeErr] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Margins Change
  const handleMarginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const margin = parseInt(e.target.value) || 0;
    onUpdateSettings({ globalDefaultMargin: margin });
  };

  // Change PIN Code
  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeMsg('');
    setPinChangeErr('');

    if (pinInput.length !== 4 || isNaN(Number(pinInput))) {
      setPinChangeErr('El PIN debe tener exactamente 4 números.');
      return;
    }

    onUpdateSettings({ pinCode: pinInput, isPinRequired: true });
    setPinChangeMsg('¡PIN de acceso actualizado correctamente!');
    setPinInput('');
  };

  const handleTogglePinRequired = () => {
    onUpdateSettings({ isPinRequired: !isPinRequired });
  };

  // Export Data as JSON
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `gummy_calculator_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Data from JSON File
  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.ingredients) && Array.isArray(parsed.products)) {
          onImportData(parsed as AppData);
          alert('¡Copia de seguridad importada con éxito!');
        } else {
          alert('Formato de archivo inválido. Asegúrese de subir un archivo exportado válido.');
        }
      } catch (err) {
        alert('Error al leer el archivo. Asegúrese de que sea un JSON válido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      
      {/* 1. Global Default Margin Config */}
      <div className="bg-white rounded-3xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 pl-0.5">
          <Percent size={14} className="text-pink-500" />
          Margen de Ganancia Global por Defecto
        </h3>
        <p className="text-[10px] text-gray-400 leading-normal">
          Este margen se aplicará de forma automática al crear nuevos productos o presentaciones.
        </p>

        <div className="space-y-2 bg-pink-50/20 p-3.5 rounded-2xl border border-pink-100/30">
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500 font-bold">Margen Predeterminado:</span>
            <span className="font-extrabold text-pink-600 font-mono text-sm bg-white px-2 py-0.5 rounded border border-gray-100">
              {globalDefaultMargin}%
            </span>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="range"
              min="10"
              max="250"
              step="5"
              value={globalDefaultMargin}
              onChange={handleMarginChange}
              className="flex-1 accent-pink-500 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 2. PIN Lock Configuration */}
      <div className="bg-white rounded-3xl border border-gray-100 p-4 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 pl-0.5">
          <Shield size={14} className="text-pink-500" />
          Seguridad de Sistema Cerrado (PIN)
        </h3>

        <div className="flex items-center justify-between bg-gray-50 p-3 rounded-2xl border border-gray-100">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-gray-800">Requerir PIN al abrir</span>
            <p className="text-[9px] text-gray-400">Protege tu app de consultas no deseadas.</p>
          </div>
          
          <button
            onClick={handleTogglePinRequired}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${
              isPinRequired && pinCode ? 'bg-pink-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                isPinRequired && pinCode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Change / Set PIN Form */}
        <form onSubmit={handleSaveNewPin} className="space-y-3 pt-1">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              {pinCode ? 'Cambiar PIN de Acceso (4 dígitos):' : 'Crear PIN de Acceso (4 dígitos):'}
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                maxLength={4}
                pattern="[0-9]*"
                inputMode="numeric"
                required
                placeholder="Ej. 1234"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                className="flex-1 text-sm px-3 py-2 border border-gray-200 rounded-xl focus:outline-none tracking-widest text-center font-bold"
              />
              <button
                type="submit"
                className="btn-bento-pink px-4 font-bold text-xs rounded-xl shadow-sm"
              >
                Guardar
              </button>
            </div>
          </div>

          {pinChangeMsg && (
            <p className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100">
              ✓ {pinChangeMsg}
            </p>
          )}

          {pinChangeErr && (
            <p className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-100">
              ⚠️ {pinChangeErr}
            </p>
          )}
        </form>
      </div>

      {/* 3. Data Backup Engine */}
      <div className="bg-white rounded-3xl border border-gray-100 p-4 shadow-sm space-y-3">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 pl-0.5">
          <Download size={14} className="text-pink-500" />
          Copia de Seguridad y Respaldos
        </h3>
        <p className="text-[10px] text-gray-400 leading-normal">
          Para evitar perder tu información por limpieza del navegador, exporta un archivo con tus datos y restáuralo cuando quieras.
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            onClick={handleExportData}
            className="flex items-center justify-center gap-1 py-3 border border-[#FF6B9D]/30 text-[#FF6B9D] hover:bg-[#FFD9E8]/20 font-bold text-xs rounded-xl shadow-sm transition-all hover:scale-[1.01] bg-white"
          >
            <Download size={14} />
            <span>Exportar Datos</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1 py-3 border border-[#4ECDC4]/40 text-[#0F4C48] hover:bg-[#4ECDC4]/10 font-bold text-xs rounded-xl shadow-sm transition-all hover:scale-[1.01] bg-white"
          >
            <Upload size={14} />
            <span>Importar Datos</span>
          </button>
        </div>

        <input
          type="file"
          accept=".json"
          ref={fileInputRef}
          onChange={handleImportFileChange}
          className="hidden"
        />
      </div>

      {/* 4. Factory Reset / Emergency Recovery */}
      <div className="bg-rose-50/50 border border-rose-100/50 rounded-3xl p-4 space-y-3">
        <h4 className="text-xs font-black text-rose-800 flex items-center gap-1">
          <AlertTriangle size={15} />
          Zona Peligrosa
        </h4>
        <p className="text-[10px] text-rose-600 leading-normal">
          Restablece la calculadora a su configuración de fábrica. Esto borrará tus insumos actuales, compras y recetas creadas, cargando de nuevo los ejemplos predeterminados.
        </p>
        
        <button
          onClick={() => {
            if (confirm('¿Estás seguro de que deseas restablecer los datos de fábrica? Perderás todos tus registros personalizados.')) {
              onResetData();
              alert('Datos restablecidos a la configuración de fábrica.');
            }
          }}
          className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1 transition-all active:scale-[0.99]"
        >
          <RefreshCw size={14} />
          <span>Restablecer Datos de Fábrica</span>
        </button>
      </div>

    </div>
  );
}
