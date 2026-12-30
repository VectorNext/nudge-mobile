import * as SecureStore from 'expo-secure-store';

const KEY = 'nudge.credentials';

export type Credentials = {
  token_type: string;
  access_token: string;
  access_token_expires_at: string;
  renewal_token: string;
  renewal_token_expires_at: string;
};

export async function readCredentials(): Promise<Credentials | null> {
  const stored = await SecureStore.getItemAsync(KEY);

  if (stored === null || stored === '') {
    return null;
  }

  const parsed = JSON.parse(stored) as Partial<Credentials>;

  if (
    typeof parsed.access_token !== 'string' ||
    typeof parsed.renewal_token !== 'string' ||
    typeof parsed.access_token_expires_at !== 'string' ||
    typeof parsed.renewal_token_expires_at !== 'string'
  ) {
    throw new Error('Stored credentials could not be read.');
  }

  return {
    token_type: typeof parsed.token_type === 'string' ? parsed.token_type : 'Bearer',
    access_token: parsed.access_token,
    access_token_expires_at: parsed.access_token_expires_at,
    renewal_token: parsed.renewal_token,
    renewal_token_expires_at: parsed.renewal_token_expires_at,
  };
}

export async function writeCredentials(credentials: Credentials): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(credentials));
}

export async function clearCredentials(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}
