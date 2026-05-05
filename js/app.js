/**
 * app.js - 主应用逻辑
 * 管理标签页切换、行程生成、偏好设置、历史记录、API设置
 */

// ========== 全局状态 ==========
let currentTab = 'plan';
let isGenerating = false;
window._currentItineraryData = null;

// ========== 初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  loadPreferencesForm();
  loadApiConfigForm();
  renderHistoryList();
  updatePreferenceHint();
});

// ========== 标签页切换 ==========
function initTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      switchTab(tab.dataset.tab);
    });
  });
}

function switchTab(tabName) {
  currentTab = tabName;
  document.querySelectorAll('.nav-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-content').forEach((c) => {
    c.classList.toggle('active', c.id === `tab-${tabName}`);
  });
}

// ========== 行程生成 ==========
async function generateItinerary() {
  const input = document.getElementById('planInput').value.trim();
  if (!input) {
    showToast('请输入旅行需求，如：成都3天2晚，预算5000');
    return;
  }

  if (isGenerating) return;
  isGenerating = true;

  const resultArea = document.getElementById('resultArea');
  const generateBtn = document.getElementById('generateBtn');

  generateBtn.disabled = true;
  generateBtn.textContent = '生成中...';

  // 显示加载状态
  resultArea.innerHTML = `
    <div class="loading-area">
      <div class="spinner"></div>
      <div class="loading-text">AI 正在为您规划行程，请稍候...</div>
      <div class="loading-stream" id="streamOutput"></div>
    </div>
  `;

  try {
    const preferences = getPreferences();
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(input, preferences) },
    ];

    let fullText = '';

    // 尝试流式调用
    try {
      fullText = await callLLMStream(messages, (chunk) => {
        const streamEl = document.getElementById('streamOutput');
        if (streamEl) {
          streamEl.textContent += chunk;
          streamEl.scrollTop = streamEl.scrollHeight;
        }
      });
    } catch (streamError) {
      // 流式失败时回退到普通调用
      console.warn('Stream failed, falling back to non-stream:', streamError);
      fullText = await callLLM(messages);
    }

    // 解析 JSON
    const data = parseItineraryJSON(fullText);
    window._currentItineraryData = data;

    // 渲染行程
    resultArea.innerHTML = renderItinerary(data);
    showToast('行程生成成功！');
  } catch (error) {
    resultArea.innerHTML = `
      <div class="error-message">❌ ${error.message}</div>
      <div class="empty-hint">请检查网络连接和 API 设置后重试</div>
    `;
    showToast('生成失败：' + error.message);
  } finally {
    isGenerating = false;
    generateBtn.disabled = false;
    generateBtn.textContent = '✨ 生成行程';
  }
}

// ========== 保存当前行程 ==========
function saveCurrentItinerary() {
  if (!window._currentItineraryData) {
    showToast('没有可保存的行程');
    return;
  }
  const id = generateId();
  saveItinerary(id, window._currentItineraryData);
  renderHistoryList();
  showToast('行程已保存到历史记录');
}

// ========== 偏好设置 ==========
function loadPreferencesForm() {
  const prefs = getPreferences();
  setFormValue('prefHotelMin', prefs.hotelBudgetMin);
  setFormValue('prefHotelMax', prefs.hotelBudgetMax);
  setFormValue('prefDiet', prefs.dietPreference);
  setFormValue('prefTransport', prefs.transportPreference);
  setFormValue('prefPace', prefs.travelPace);
  setFormValue('prefBudget', prefs.totalBudget);
  setFormValue('prefGroupSize', prefs.groupSize);
  setFormValue('prefNotes', prefs.notes);
}

function savePreferencesForm() {
  const prefs = {
    hotelBudgetMin: getNumberValue('prefHotelMin', 200),
    hotelBudgetMax: getNumberValue('prefHotelMax', 500),
    dietPreference: getFormValue('prefDiet', '不限'),
    transportPreference: getFormValue('prefTransport', '高铁'),
    travelPace: getFormValue('prefPace', '休闲'),
    totalBudget: getNumberValue('prefBudget', 5000),
    groupSize: getNumberValue('prefGroupSize', 2),
    notes: getFormValue('prefNotes', ''),
  };
  savePreferences(prefs);
  updatePreferenceHint();
  showToast('偏好已保存');
}

function updatePreferenceHint() {
  const hint = document.getElementById('preferenceHint');
  if (!hint) return;
  const prefs = getPreferences();
  const parts = [];
  if (prefs.dietPreference && prefs.dietPreference !== '不限') parts.push(prefs.dietPreference);
  if (prefs.transportPreference) parts.push(prefs.transportPreference + '出行');
  if (prefs.travelPace) parts.push(prefs.travelPace + '节奏');
  if (prefs.hotelBudgetMin || prefs.hotelBudgetMax) {
    parts.push(`酒店¥${prefs.hotelBudgetMin}-${prefs.hotelBudgetMax}/晚`);
  }
  if (parts.length > 0) {
    hint.textContent = `当前偏好：${parts.join('、')}`;
  } else {
    hint.textContent = '尚未设置偏好';
  }
}

// ========== 历史记录 ==========
function renderHistoryList() {
  const container = document.getElementById('historyList');
  if (!container) return;

  const itineraries = getItineraries();

  if (itineraries.length === 0) {
    container.innerHTML = `
      <div class="history-empty">
        <div class="history-empty-icon">📋</div>
        <p>暂无历史行程</p>
        <p style="font-size:13px;margin-top:4px">生成行程后可在此查看</p>
      </div>
    `;
    return;
  }

  container.innerHTML = itineraries
    .map(
      (item) => `
    <div class="history-item" onclick="loadHistoryItinerary('${item.id}')">
      <div class="history-item-info">
        <div class="history-item-title">${item.title}</div>
        <div class="history-item-meta">
          📍 ${item.destination || '未知'} · 📅 ${formatDate(item.createdAt)}
        </div>
      </div>
      <div class="history-item-actions">
        <button class="btn btn-danger btn-sm" onclick="event.stopPropagation(); deleteHistoryItinerary('${item.id}')">删除</button>
      </div>
    </div>
  `
    )
    .join('');
}

function loadHistoryItinerary(id) {
  const item = getItinerary(id);
  if (!item) {
    showToast('行程不存在');
    return;
  }
  window._currentItineraryData = item.data;
  switchTab('plan');
  document.getElementById('resultArea').innerHTML = renderItinerary(item.data);
  showToast('已加载历史行程');
}

function deleteHistoryItinerary(id) {
  if (!confirm('确定删除该行程？')) return;
  deleteItinerary(id);
  renderHistoryList();
  showToast('已删除');
}

// ========== API 设置 ==========
function loadApiConfigForm() {
  const config = getApiConfig();
  setFormValue('apiBaseUrl', config.baseUrl);
  setFormValue('apiKey', config.apiKey);
  setFormValue('apiModel', config.model);
}

function saveApiConfigForm() {
  const config = {
    baseUrl: getFormValue('apiBaseUrl', 'https://api.openai.com'),
    apiKey: getFormValue('apiKey', ''),
    model: getFormValue('apiModel', 'gpt-4o-mini'),
  };
  saveApiConfig(config);
  showToast('API 设置已保存');
}

async function testApiConnection() {
  const resultEl = document.getElementById('apiTestResult');
  resultEl.style.display = 'block';
  resultEl.className = 'api-test-result';
  resultEl.textContent = '测试中...';

  try {
    // 先保存当前表单值
    saveApiConfigForm();

    const messages = [{ role: 'user', content: '请回复"连接成功"四个字' }];
    const response = await callLLM(messages);

    if (response) {
      resultEl.className = 'api-test-result api-test-success';
      resultEl.textContent = `✅ 连接成功！AI 回复：${response.slice(0, 100)}`;
    }
  } catch (error) {
    resultEl.className = 'api-test-result api-test-error';
    resultEl.textContent = `❌ 连接失败：${error.message}`;
  }
}

// ========== 工具函数 ==========
function getFormValue(id, defaultValue) {
  const el = document.getElementById(id);
  return el ? el.value || defaultValue : defaultValue;
}

function getNumberValue(id, defaultValue) {
  const el = document.getElementById(id);
  if (!el) return defaultValue;
  const num = parseFloat(el.value);
  return isNaN(num) ? defaultValue : num;
}

function setFormValue(id, value) {
  const el = document.getElementById(id);
  if (el && value !== undefined && value !== null) {
    el.value = value;
  }
}

function formatDate(isoString) {
  try {
    const date = new Date(isoString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${month}月${day}日 ${hours}:${minutes}`;
  } catch {
    return '';
  }
}

function showToast(message, duration = 2500) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

function goToPreferences() {
  switchTab('preferences');
}
