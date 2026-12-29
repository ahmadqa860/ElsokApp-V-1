import {apiUrl, storageUrl} from '../config.json';
import AsyncStorage from '@react-native-async-storage/async-storage';

const tokenKey = 'elsok-token';

async function authHeaders() {
  const token = await AsyncStorage.getItem(tokenKey);
  return {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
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

export async function getCategories() {
  const response = await fetch(`${apiUrl}/categories`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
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

const SPEC_FIELD_MAP = {
  'نوع الإعلان': 'listing_type',
  'نوع العقار': 'property_type',
  'المدينة': 'city',
  'الحي': 'neighborhood',
  'العنوان': 'address',
  'غرف النوم': 'bedrooms',
  'الحمامات': 'bathrooms',
  'المساحة': 'area_size',
};

function labelToKey(map, value) {
  const entry = Object.entries(map).find(([, label]) => label === value);
  return entry ? entry[0] : value;
}

function parseAdSpecs(description) {
  const text = description || '';
  const parts = text.split(/\n?-{3,}\n?/);
  const cleanDescription = parts[0].trim();
  const specs = {};
  parts
    .slice(1)
    .join('\n')
    .split('\n')
    .forEach(line => {
      const match = line.match(/^\s*([^:]+):\s*(.+?)\s*$/);
      if (match && SPEC_FIELD_MAP[match[1].trim()]) {
        specs[SPEC_FIELD_MAP[match[1].trim()]] = match[2].trim();
      }
    });
  return {specs, cleanDescription};
}

function normalizeAd(product) {
  if (!product || typeof product !== 'object') return product;
  const {specs, cleanDescription} = parseAdSpecs(product.product_description);
  const rawImages = product.images || product.Images || [];
  const images = Array.isArray(rawImages) ? rawImages : [rawImages];
  const ad = {
    id: product.id,
    title: product.product_title,
    description: cleanDescription,
    price: product.product_price,
    currency: 'ILS',
    images: images
      .filter(img => img && img.img_src)
      .map(img => ({img_src: img.img_src})),
    raw: product,
  };
  Object.keys(specs).forEach(key => {
    if (key === 'city') {
      ad.city = {
        name: specs.city,
        arb_name: specs.city,
        eng_name: specs.city,
      };
    } else if (key === 'area_size') {
      ad[key] = parseFloat(String(specs[key]).replace(/[^\d.]/g, '')) || null;
    } else if (key === 'bedrooms' || key === 'bathrooms') {
      ad[key] = parseInt(specs[key], 10) || null;
    } else if (key === 'listing_type') {
      ad[key] = labelToKey(LISTING_TYPES, specs[key]);
    } else if (key === 'property_type') {
      ad[key] = labelToKey(PROPERTY_TYPES, specs[key]);
    } else {
      ad[key] = specs[key];
    }
  });
  return ad;
}

function applyClientFilters(listings, params = {}) {
  return listings.filter(ad => {
    if (params.q) {
      const q = String(params.q).toLowerCase();
      const haystack = [
        ad.title,
        ad.description,
        ad.neighborhood,
        ad.address,
        ad.city && ad.city.name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (params.listing_type) {
      const wanted = LISTING_TYPES[params.listing_type] || params.listing_type;
      const actual = LISTING_TYPES[ad.listing_type] || ad.listing_type;
      if (actual !== wanted) return false;
    }
    if (params.property_type) {
      const wanted = PROPERTY_TYPES[params.property_type] || params.property_type;
      const actual = PROPERTY_TYPES[ad.property_type] || ad.property_type;
      if (actual !== wanted) return false;
    }
    if (params.city_id) {
      const cityName = ad.city && ad.city.name;
      if (cityName !== String(params.city_id)) return false;
    }
    if (params.min_price !== '' && params.min_price != null) {
      if (!(Number(ad.price) >= Number(params.min_price))) return false;
    }
    if (params.max_price !== '' && params.max_price != null) {
      if (!(Number(ad.price) <= Number(params.max_price))) return false;
    }
    if (params.bedrooms !== '' && params.bedrooms != null) {
      if (!(Number(ad.bedrooms) >= Number(params.bedrooms))) return false;
    }
    return true;
  });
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
  const data = await response.json();
  const listings = Array.isArray(data) ? data.map(normalizeAd) : [];
  return applyClientFilters(listings, params);
}

export async function getListing(id) {
  const response = await fetch(`${apiUrl}/shop/products/${id}`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
  });
  return normalizeAd(await response.json());
}

export async function getListingContact(id) {
  const response = await fetch(`${apiUrl}/shop/productContact/${id}`, {
    method: 'GET',
    headers: {Accept: 'application/json'},
  });
  return response.json();
}

export async function getMyListings() {
  const response = await fetch(`${apiUrl}/my-listings`, {
    method: 'GET',
    headers: await authHeaders(),
  });
  const data = await response.json();
  return Array.isArray(data) ? data.map(normalizeAd) : [];
}

export async function getMyListing(id) {
  const response = await fetch(`${apiUrl}/my-listings/${id}`, {
    method: 'GET',
    headers: await authHeaders(),
  });
  return normalizeAd(await response.json());
}

function buildSpecs(data) {
  const cityName =
    data.cityName ||
    (data.city && (data.city.arb_name || data.city.name || data.city.eng_name)) ||
    data.city_id;
  return [
    data.listing_type &&
      `نوع الإعلان: ${LISTING_TYPES[data.listing_type] || data.listing_type}`,
    data.property_type &&
      `نوع العقار: ${PROPERTY_TYPES[data.property_type] || data.property_type}`,
    cityName && `المدينة: ${cityName}`,
    data.neighborhood && `الحي: ${data.neighborhood}`,
    data.address && `العنوان: ${data.address}`,
    data.bedrooms && `غرف النوم: ${data.bedrooms}`,
    data.bathrooms && `الحمامات: ${data.bathrooms}`,
    data.area_size && `المساحة: ${data.area_size} م²`,
  ]
    .filter(Boolean)
    .join('\n');
}

function buildDescription(data) {
  const specs = buildSpecs(data);
  return [data.description, specs].filter(Boolean).join('\n\n---\n');
}

async function resolveCategorieId() {
  try {
    const categories = await getCategories();
    const realEstate = (categories || []).find(
      c => c.categorie_url === 'immovables',
    );
    return realEstate
      ? realEstate.id
      : (categories[0] && categories[0].id) || '';
  } catch (e) {
    return '';
  }
}

export async function createListing(data, images) {
  const formData = new FormData();
  formData.append('categorie_id', await resolveCategorieId());
  formData.append('product_title', data.title);
  formData.append('product_description', buildDescription(data));
  formData.append('product_price', String(data.price));
  formData.append('device', 'web');
  (images || []).forEach(photo => {
    formData.append('uploadImages[]', {
      name: photo.fileName || photo.name || 'photo.jpg',
      type: photo.type || 'image/jpeg',
      uri: photo.uri,
    });
  });
  const response = await fetch(`${apiUrl}/my-listings`, {
    method: 'POST',
    headers: await authHeaders(),
    body: formData,
  });
  return response.json();
}

export async function updateListing(id, data) {
  const formData = new FormData();
  formData.append('_method', 'PUT');
  formData.append('category_id', await resolveCategorieId());
  formData.append('product_title', data.title);
  formData.append('product_description', buildDescription(data));
  formData.append('product_price', String(data.price));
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

export default {
  getCities,
  getCategories,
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
