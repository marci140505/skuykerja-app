import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';

type ToastType = 'success' | 'error';
type ToastState = { message: string; type: ToastType } | null;

const ToastContext = createContext<{ showToast: (message: string, type: ToastType) => void } | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>(null);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast !== null ? (
        <View style={[styles.container, toast.type === 'success' ? styles.successBg : styles.errorBg]}>
          <Text style={[styles.title, toast.type === 'success' ? styles.successText : styles.errorText]}>
            {toast.type === 'success' ? 'Selamat! 🎉' : 'Gagal! ❌'}
          </Text>
          <Text style={styles.message}>{String(toast.message)}</Text>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

// PASTIKAN BAGIAN INI ADA DAN DI-EXPORT
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const styles = StyleSheet.create({
  container: { 
    position: 'absolute', 
    top: 50, 
    left: 20, 
    right: 20, 
    padding: 16, 
    borderRadius: 12, 
    zIndex: 9999,
    elevation: 10, 
    shadowColor: '#000', 
    shadowOpacity: 0.15, 
    shadowRadius: 10,
    borderLeftWidth: 6
  },
  successBg: { backgroundColor: '#ECFDF5', borderColor: '#10B981' },
  errorBg: { backgroundColor: '#FEF2F2', borderColor: '#EF4444' },
  title: { fontSize: 22, fontWeight: '900', marginBottom: 4 },
  successText: { color: '#064E3B' },
  errorText: { color: '#991B1B' },
  message: { fontSize: 14, color: '#374151', fontWeight: '500' },
});
