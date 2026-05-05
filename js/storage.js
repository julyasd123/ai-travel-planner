/**
 * storage.js - LocalStorage 数据持久化层
 * 管理用户偏好、行程历史、API配置
 */

const STORAGE_KEYS = {
  PREFERENCES: 'travel_planner_preferences',
  ITINERARIES: 'travel_planner_itineraries',
  API_CONFIG: 'travel_planner_api_config',
};

const DEFAULT_PREFERENCES = {
  hotelBudgetMin: 200,
  hotelBudgetMax: 500,
  dietPreference: '不限',
  transportPreference: '高铁',
  travelPace: '休闲',
  totalBudget: 5000,
  groupSize: 2,
  notes: '',
};

const DEFAULT_API_CONFIG = {
  apiKey: '',
  baseUrl: 'https://api.openai.com',
  model: 'gpt-4o-mini',
};

// ========== 偏好管理 ==========

function getPreferences() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return raw ? { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) } : { ...DEFAULT_PREFERENCES };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

function savePreferences(prefs) {
  localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
}

// ========== API 配置 ==========

function getApiConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.API_CONFIG);
    return raw ? { ...DEFAULT_API_CONFIG, ...JSON.parse(raw) } : { ...DEFAULT_API_CONFIG };
  } catch {
    return { ...DEFAULT_API_CONFIG };
  }
}

function saveApiConfig(config) {
  localStorage.setItem(STORAGE_KEYS.API_CONFIG, JSON.stringify(config));
}

// ========== 行程历史 ==========

function getItineraries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ITINERARIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveItinerary(id, data) {
  const itineraries = getItineraries();
  const existing = itineraries.findIndex((item) => item.id === id);
  const entry = {
    id,
    title: data.trip_title || '未命名行程',
    destination: data.destination || '',
    createdAt: new Date().toISOString(),
    data,
  };
  if (existing >= 0) {
    itineraries[existing] = entry;
  } else {
    itineraries.unshift(entry);
  }
  // 最多保存 20 条
  if (itineraries.length > 20) itineraries.length = 20;
  localStorage.setItem(STORAGE_KEYS.ITINERARIES, JSON.stringify(itineraries));
  return entry;
}

function getItinerary(id) {
  return getItineraries().find((item) => item.id === id) || null;
}

function deleteItinerary(id) {
  const itineraries = getItineraries().filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEYS.ITINERARIES, JSON.stringify(itineraries));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
