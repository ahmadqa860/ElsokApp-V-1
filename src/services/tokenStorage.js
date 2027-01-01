import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SERVICE = 'elsok-auth';
const LEGACY_KEY = 'elsok-token';

// The auth token is stored in the platform keystore (Android Keystore /
// iOS Keychain) instead of AsyncStorage, which is unencrypted.
// A legacy AsyncStorage token is migrated on first read.

export async function getToken() {
  try {
    const credentials = await Keychain.getGenericPassword({service: SERVICE});
    if (credentials && credentials.password) {
      return credentials.password;
    }
  } catch (error) {
    // Keychain unavailable (e.g. missing native module in an old build) —
    // fall through to the legacy storage below.
  }

  const legacy = await AsyncStorage.getItem(LEGACY_KEY).catch(() => null);
  if (legacy) {
    await setToken(legacy).catch(() => {});
    await AsyncStorage.removeItem(LEGACY_KEY).catch(() => {});
  }
  return legacy;
}

export async function setToken(token) {
  try {
    await Keychain.setGenericPassword('elsok-user', token, {service: SERVICE});
  } catch (error) {
    // Keystore unavailable — fall back to legacy storage rather than
    // failing the login.
    await AsyncStorage.setItem(LEGACY_KEY, token);
  }
}

export async function clearToken() {
  await Keychain.resetGenericPassword({service: SERVICE}).catch(() => {});
  await AsyncStorage.removeItem(LEGACY_KEY).catch(() => {});
}
