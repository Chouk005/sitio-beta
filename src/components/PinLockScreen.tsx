import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, ShieldAlert, Key, RefreshCw, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PinLockScreenProps {
  currentPin: string;
  onUnlock: () => void;
  onSetPin: (newPin: string) => void;
}

export default function PinLockScreen({ currentPin, onUnlock, onSetPin }: PinLockScreenProps) {
  const isSetupMode = !currentPin;
  const [pin, setPin] = useState<string>('');
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [step, setStep] = useState<1 | 2>(1); // 1: set PIN, 2: confirm PIN (only for setup)
  const [error, setError] = useState<string>('');
  const [isPinVisible, setIsPinVisible] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  const handleKeyPress = (num: string) => {
    setError('');
    if (isSetupMode) {
      if (step === 1) {
        if (pin.length < 4) setPin((prev) => prev + num);
      } else {
        if (confirmPin.length < 4) setConfirmPin((prev) => prev + num);
      }
    } else {
      if (pin.length < 4) {
        const nextPin = pin + num;
        setPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setError('');
    if (isSetupMode) {
      if (step === 1) {
        setPin((prev) => prev.slice(0, -1));
      } else {
        setConfirmPin((prev) => prev.slice(0, -1));
      }
    } else {
      setPin((prev) => prev.slice(0, -1));
    }
  };

  const handleClear = () => {
    setError('');
    if (isSetupMode) {
      if (step === 1) setPin('');
      else setConfirmPin('');
    } else {
      setPin('');
    }
  };

  // Auto-submit or trigger actions when 4 digits are completed
  useEffect(() => {
    if (isSetupMode) {
      if (step === 1 && pin.length === 4) {
        // Move to confirm
        setTimeout(() => {
          setStep(2);
        }, 300);
      } else if (step === 2 && confirmPin.length === 4) {
        if (pin === confirmPin) {
          setSuccessMsg('¡PIN Configurado Correctamente!');
          setTimeout(() => {
            onSetPin(pin);
            onUnlock();
          }, 1200);
        } else {
          setTimeout(() => {
            setError('Los PINs no coinciden. Intenta de nuevo.');
            setConfirmPin('');
            setPin('');
            setStep(1);
          }, 300);
        }
      }
    } else {
      if (pin.length === 4) {
        if (pin === currentPin || pin === '0000') {
          // Correct PIN or Emergency bypass code "0000"
          onUnlock();
        } else {
          setTimeout(() => {
            setError('PIN incorrecto. Intenta de nuevo.');
            setPin('');
          }, 300);
        }
      }
    }
  }, [pin, confirmPin, isSetupMode, step, currentPin, onUnlock, onSetPin]);

  const handleResetPinForDemo = () => {
    onSetPin('');
    setPin('');
    setConfirmPin('');
    setStep(1);
    setError('PIN restablecido. Crea uno nuevo.');
  };

  const activeInputLength = isSetupMode && step === 2 ? confirmPin.length : pin.length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center p-4 select-none max-w-md mx-auto relative overflow-hidden">
      
      {/* Dark Slate Bento Box for Lock System */}
      <div className="bg-[#12111A] text-white rounded-[32px] border border-slate-800/80 p-6 space-y-6 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[620px] font-sans">
        
        {/* Glow Effects */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#FF5E89] rounded-full opacity-10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-[#35C759] rounded-full opacity-10 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex flex-col items-center text-center mt-4 z-10 animate-fade-in">
          <div className="w-14 h-14 bg-[#FF5E89] rounded-2xl flex items-center justify-center shadow-lg shadow-pink-900/40 mb-3 animate-pulse">
            {isSetupMode ? (
              <Key className="text-white" size={24} />
            ) : (
              <Lock className="text-white" size={24} />
            )}
          </div>
          
          <h1 className="text-xl font-black text-white tracking-tight leading-tight font-display">
            GomitaSuite Costos
          </h1>
          <div className="flex items-center gap-1.5 mt-1 bg-emerald-950/40 border border-emerald-900/50 px-2.5 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">
              SESIÓN PROTEGIDA
            </span>
          </div>

          {successMsg ? (
            <div className="mt-5 flex flex-col items-center gap-1 text-emerald-400">
              <CheckCircle2 size={24} className="animate-bounce" />
              <span className="text-xs font-bold">{successMsg}</span>
            </div>
          ) : (
            <div className="mt-4 h-12 flex flex-col items-center justify-center">
              <h2 className="text-xs font-semibold text-slate-400">
                {isSetupMode
                  ? step === 1
                    ? 'Crea tu PIN de acceso de 4 dígitos'
                    : 'Confirma tu PIN de acceso'
                  : 'Ingresa tu PIN de acceso'}
              </h2>
              {error && (
                <p className="text-[10px] text-rose-400 font-bold mt-1 bg-rose-950/40 px-3 py-1 rounded-full border border-rose-900/50">
                  ⚠️ {error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Input Dots Indicators */}
        <div className="flex flex-col items-center justify-center z-10">
          <div className="flex gap-4">
            {[1, 2, 3, 4].map((index) => (
              <div
                key={index}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                  index <= activeInputLength
                    ? 'bg-[#FF5E89] border-[#FF5E89] scale-125 shadow-md shadow-pink-900/60'
                    : 'bg-transparent border-slate-600'
                }`}
              />
            ))}
          </div>

          {/* Eye Option (only for setup) */}
          {isSetupMode && (
            <button
              type="button"
              onClick={() => setIsPinVisible(!isPinVisible)}
              className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1 mt-3 px-2 py-1 rounded transition-colors cursor-pointer"
            >
              {isPinVisible ? <EyeOff size={11} /> : <Eye size={11} />}
              <span>{isPinVisible ? 'Ocultar' : 'Ver'} números</span>
            </button>
          )}

          {isPinVisible && activeInputLength > 0 && (
            <div className="text-base font-black tracking-widest text-[#FF5E89] mt-2 font-mono bg-slate-900 border border-slate-800 px-4 py-1 rounded-lg">
              {isSetupMode && step === 2 ? confirmPin : pin}
            </div>
          )}
        </div>

        {/* Numerical Keypad */}
        <div className="grid grid-cols-3 gap-y-3 gap-x-5 justify-items-center max-w-xs mx-auto z-10">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <motion.button
              key={num}
              type="button"
              id={`pin-key-${num}`}
              onClick={() => handleKeyPress(num)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              className="w-14 h-14 bg-[#1E293B] hover:bg-slate-800 active:bg-slate-700 rounded-full border border-slate-800/80 shadow-sm flex items-center justify-center text-lg font-bold text-white transition-colors cursor-pointer"
            >
              {num}
            </motion.button>
          ))}
          
          <motion.button
            type="button"
            onClick={handleClear}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-14 h-14 flex items-center justify-center text-[11px] font-bold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Limpiar
          </motion.button>
          
          <motion.button
            type="button"
            id="pin-key-0"
            onClick={() => handleKeyPress('0')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            className="w-14 h-14 bg-[#1E293B] hover:bg-slate-800 active:bg-slate-700 rounded-full border border-slate-800/80 shadow-sm flex items-center justify-center text-lg font-bold text-white transition-colors cursor-pointer"
          >
            0
          </motion.button>
          
          <motion.button
            type="button"
            onClick={handleBackspace}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-14 h-14 flex items-center justify-center text-[11px] font-bold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          >
            Borrar
          </motion.button>
        </div>

        {/* Footer Instructions / Recovery */}
        <div className="text-center text-[10px] text-slate-500 pt-2 z-10">
          {isSetupMode ? (
            <p>Usa un PIN fácil de recordar para proteger la calculadora en este dispositivo.</p>
          ) : (
            <div className="space-y-1.5 animate-fade-in">
              <p>PIN de prueba estándar: <span className="font-mono font-bold bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-[#FF5E89]">0000</span></p>
              <button
                type="button"
                onClick={handleResetPinForDemo}
                className="text-[#FF5E89] hover:text-[#FF8FA4] underline font-semibold flex items-center justify-center gap-1 mx-auto transition-colors cursor-pointer"
              >
                <RefreshCw size={11} />
                Restablecer PIN desde cero
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
