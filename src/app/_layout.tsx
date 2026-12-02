import { Stack } from 'expo-router';
import { AuthProvider } from '../lib/auth';
import { ToastProvider } from '../lib/toast'; // Tambahkan import ini

export default function RootLayout() {
  return (
    <AuthProvider>
      <ToastProvider> {/* Bungkus dengan ToastProvider */}
        <Stack screenOptions={{ headerShown: false }} />
      </ToastProvider>
    </AuthProvider>
  );
}