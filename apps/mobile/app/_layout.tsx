import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../src/lib/auth-context';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Plantstreet' }} />
        <Stack.Screen name="live/index" options={{ title: 'Live shows' }} />
        <Stack.Screen name="live/[id]" options={{ title: 'Live room' }} />
        <Stack.Screen name="shop/index" options={{ title: 'Shop' }} />
        <Stack.Screen name="orders/index" options={{ title: 'Orders' }} />
        <Stack.Screen name="login" options={{ title: 'Log in' }} />
      </Stack>
    </AuthProvider>
  );
}
