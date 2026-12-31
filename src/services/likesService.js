import AsyncStorage from '@react-native-async-storage/async-storage';

const LIKES_KEY = '@elsok_liked_listings';

export async function getLikedIds() {
  try {
    const raw = await AsyncStorage.getItem(LIKES_KEY);
    const ids = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids) ? ids.map(Number) : [];
  } catch (e) {
    return [];
  }
}

export async function isLiked(id) {
  const ids = await getLikedIds();
  return ids.includes(Number(id));
}

// Toggles a like; resolves to the new liked state (true = now liked)
export async function toggleLike(id) {
  const numId = Number(id);
  const ids = await getLikedIds();
  const exists = ids.includes(numId);
  const next = exists ? ids.filter(i => i !== numId) : [...ids, numId];
  await AsyncStorage.setItem(LIKES_KEY, JSON.stringify(next));
  return !exists;
}

export async function clearLikes() {
  await AsyncStorage.removeItem(LIKES_KEY);
}
