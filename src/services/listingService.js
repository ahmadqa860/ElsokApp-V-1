import {apiUrl, storageUrl} from '../config.json';
import AsyncStorage from '@react-native-async-storage/async-storage';

const tokenKey = 'elsok-token';

const jsonHeaders = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

async function authHeaders() {
  const token = await AsyncStorage.getItem(tokenKey);
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
}

export function listingImageUrl(imgSrc) {
  return `${storageUrl}/${imgSrc}`;
}

export async function getCities() {
  const response = await fetch(`${apiUrl}/cities`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
  });
  return response.json();
}

export async function getListings(params = {}) {
  const qs = Object.keys(params)
    .filter(key => params[key] !== '' && params[key] != null)
    .map(key => `${key}=${encodeURIComponent(params[key])}`)
    .join('&');
  const response = await fetch(`${apiUrl}/listings${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
  });
  return response.json();
}

export async function getListing(id) {
  const response = await fetch(`${apiUrl}/listings/${id}`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
  });
  return response.json();
}

export async function getListingContact(id) {
  const response = await fetch(`${apiUrl}/listings/${id}/contact`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
  });
  return response.json();
}

export async function getMyListings() {
  const tokenData = await AsyncStorage.getItem(tokenKey);
  if (!tokenData) return [];
  const response = await fetch(`${apiUrl}/my-listings`, {
    method: 'GET',
    headers: await authHeaders(),
  });
  return response.json();
}

export async function getMyListing(id) {
  const response = await fetch(`${apiUrl}/my-listings/${id}`, {
    method: 'GET',
    headers: await authHeaders(),
  });
  return response.json();
}

const TEXT_FIELDS = [
  'title',
  'listing_type',
  'property_type',
  'price',
  'currency',
  'city_id',
  'neighborhood',
  'address',
  'bedrooms',
  'bathrooms',
  'area_size',
  'description',
];

function buildFormData(data, images) {
  const formData = new FormData();
  TEXT_FIELDS.forEach(field => {
    if (data[field] !== '' && data[field] != null) {
      formData.append(field, String(data[field]));
    }
  });
  (images || []).forEach(photo => {
    formData.append('images[]', {
      name: photo.fileName || photo.name || 'photo.jpg',
      type: photo.type || 'image/jpeg',
      uri: photo.uri,
    });
  });
  return formData;
}

export async function createListing(data, images) {
  const formData = buildFormData(data, images);
  const response = await fetch(`${apiUrl}/my-listings`, {
    method: 'POST',
    headers: await authHeaders(),
    body: formData,
  });
  return response.json();
}

export async function updateListing(id, data, images) {
  const formData = buildFormData(data, images);
  formData.append('_method', 'PUT');
  const response = await fetch(`${apiUrl}/my-listings/${id}`, {
    method: 'POST',
    headers: await authHeaders(),
    body: formData,
  });
  return response.json();
}

export async function deleteListing(id) {
  const response = await fetch(`${apiUrl}/my-listings/${id}`, {
    method: 'DELETE',
    headers: await authHeaders(),
  });
  return response.json();
}

export const LISTING_TYPES = {
  sale: 'للبيع',
  rent: 'للإيجار',
};

export const PROPERTY_TYPES = {
  apartment: 'شقة',
  villa: 'فيلا',
  land: 'أرض',
  commercial: 'محل تجاري',
  office: 'مكتب',
  warehouse: 'مستودع',
  other: 'أخرى',
};

export const CURRENCIES = {
  ILS: 'شيكل',
  JOD: 'دينار',
  USD: 'دولار',
};

export function listingTypeLabel(type) {
  return LISTING_TYPES[type] || type || '';
}

export function propertyTypeLabel(type) {
  return PROPERTY_TYPES[type] || type || '';
}

export function currencyLabel(code) {
  return CURRENCIES[code] || code || '';
}

export default {
  getCities,
  getListings,
  getListing,
  getListingContact,
  getMyListings,
  getMyListing,
  createListing,
  updateListing,
  deleteListing,
  listingImageUrl,
};
