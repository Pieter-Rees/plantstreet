import { createApiClient } from '@plantstreet/shared';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'plantstreet_token';

export async function getStoredToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setStoredToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearStoredToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function getApiClient() {
  const token = await getStoredToken();
  return createApiClient(token ?? undefined);
}
