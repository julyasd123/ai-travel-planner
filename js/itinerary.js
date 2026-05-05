/**
 * itinerary.js - 行程渲染器
 * 将 JSON 行程数据渲染为 HTML
 */

function renderImageHTML(query, alt, className) {
  if (query) {
    const url = `https://source.unsplash.com/400x300/?${encodeURIComponent(query)}`;
    return `<img src="${url}" alt="${alt}" class="${className || 'card-image'}" loading="lazy" onerror="this.src='assets/placeholder.svg'">`;
  }
  return `<img src="assets/placeholder.svg" alt="${alt}" class="${className || 'card-image'}">`;
}

function renderTransportBadge(transport) {
  if (!transport) return '';
  const icons = {
    '飞机': '✈️',
    '高铁': '🚄',
    '火车': '🚂',
    '自驾': '🚗',
    '公交': '🚌',
    '地铁': '🚇',
    '步行': '🚶',
    '出租车': '🚕',
    '大巴': '🚌',
  };
  const icon = icons[transport.mode] || '🚌';
  return `
    <div class="transport-badge">
      <span class="transport-icon">${icon}</span>
      <span class="transport-route">${transport.from || ''} → ${transport.to || ''}</span>
      <span class="transport-info">${transport.mode} · ${transport.duration || ''} · ¥${transport.cost || 0}/人</span>
    </div>
  `;
}

function renderLongTransport(transport, label) {
  if (!transport) return '';
  const icons = {
    '飞机': '✈️',
    '高铁': '🚄',
    '火车': '🚂',
    '自驾': '🚗',
  };
  const icon = icons[transport.mode] || '🚌';
  return `
    <div class="long-transport-card">
      <div class="long-transport-header">
        <span class="long-transport-icon">${icon}</span>
        <span class="long-transport-label">${label}</span>
      </div>
      <div class="long-transport-body">
        <div class="long-transport-route">${transport.from || ''} → ${transport.to || ''}</div>
        <div class="long-transport-detail">${transport.details || ''}</div>
        <div class="long-transport-meta">
          <span>⏱ ${transport.duration || '待定'}</span>
          <span>💰 ¥${transport.cost || 0}/人</span>
        </div>
      </div>
    </div>
  `;
}

function renderAttractionCard(attraction) {
  return `
    <div class="attraction-card">
      ${renderImageHTML(attraction.image_query, attraction.name)}
      <div class="attraction-info">
        <h4 class="attraction-name">${attraction.name}</h4>
        <p class="attraction-desc">${attraction.description || ''}</p>
        <div class="attraction-meta">
          <span>⏱ ${attraction.duration || '待定'}</span>
          <span>🎫 ${attraction.ticket_price > 0 ? '¥' + attraction.ticket_price : '免费'}</span>
        </div>
      </div>
    </div>
  `;
}

function renderHotelCard(hotel) {
  if (!hotel) return '';
  return `
    <div class="hotel-card">
      <div class="hotel-image-wrap">
        ${renderImageHTML(hotel.image_query, hotel.name, 'hotel-image')}
      </div>
      <div class="hotel-info">
        <h4 class="hotel-name">🏨 ${hotel.name}</h4>
        <p class="hotel-location">📍 ${hotel.location || ''}</p>
        <p class="hotel-price">💰 ${hotel.price_range || '¥' + (hotel.price_per_night || 0) + '/晚'}</p>
      </div>
    </div>
  `;
}

function renderFoodCard(meal, label) {
  if (!meal) return '';
  const icons = { lunch: '🍜', dinner: '🍽️' };
  return `
    <div class="food-card">
      <div class="food-image-wrap">
        ${renderImageHTML(meal.image_query, meal.restaurant, 'food-image')}
      </div>
      <div class="food-info">
        <div class="food-label">${icons[label] || '🍴'} ${label === 'lunch' ? '午餐' : '晚餐'}</div>
        <h4 class="food-name">${meal.restaurant || ''}</h4>
        <p class="food-cuisine">${meal.cuisine || ''}</p>
        ${meal.recommendation ? `<p class="food-rec">推荐：${meal.recommendation}</p>` : ''}
        <p class="food-cost">人均 ¥${meal.avg_cost || 0}</p>
      </div>
    </div>
  `;
}

function renderCostTable(breakdown) {
  if (!breakdown) return '';
  const items = [
    { label: '交通', icon: '🚄', value: breakdown.transport },
    { label: '住宿', icon: '🏨', value: breakdown.hotel },
    { label: '餐饮', icon: '🍜', value: breakdown.food },
    { label: '门票', icon: '🎫', value: breakdown.tickets },
  ];
  return `
    <div class="cost-table">
      <div class="cost-header">费用明细</div>
      <div class="cost-rows">
        ${items.map((item) => `
          <div class="cost-row">
            <span class="cost-label">${item.icon} ${item.label}</span>
            <span class="cost-value">¥${item.value || 0}</span>
          </div>
        `).join('')}
      </div>
      <div class="cost-total">
        <span>合计</span>
        <span>¥${breakdown.total || 0}</span>
      </div>
    </div>
  `;
}

function renderDayCard(day) {
  const attractionsHTML = (day.attractions || []).map(renderAttractionCard).join('');
  const transportHTML = (day.transport_between || []).map(renderTransportBadge).join('');

  return `
    <div class="day-card">
      <div class="day-header">
        <div class="day-number">Day ${day.day_number}</div>
        <div class="day-theme">${day.theme || ''}</div>
      </div>

      <div class="day-body">
        <div class="attractions-section">
          <h3 class="section-title">📍 景点</h3>
          <div class="attractions-list">${attractionsHTML}</div>
        </div>

        ${transportHTML ? `
          <div class="transport-section">
            <h3 class="section-title">🚌 景点间交通</h3>
            <div class="transport-list">${transportHTML}</div>
          </div>
        ` : ''}

        ${day.hotel ? `
          <div class="hotel-section">
            <h3 class="section-title">🏨 住宿</h3>
            ${renderHotelCard(day.hotel)}
          </div>
        ` : ''}

        ${day.food ? `
          <div class="food-section">
            <h3 class="section-title">🍴 美食</h3>
            <div class="food-list">
              ${renderFoodCard(day.food.lunch, 'lunch')}
              ${renderFoodCard(day.food.dinner, 'dinner')}
            </div>
          </div>
        ` : ''}

        ${day.daily_cost ? renderCostTable(day.daily_cost) : ''}
      </div>
    </div>
  `;
}

/**
 * 渲染完整行程
 * @param {Object} data - 解析后的行程 JSON
 * @returns {string} HTML 字符串
 */
function renderItinerary(data) {
  if (!data) return '<p class="empty-hint">暂无行程数据</p>';

  const daysHTML = (data.days || []).map(renderDayCard).join('');

  return `
    <div class="itinerary">
      <div class="itinerary-header">
        <h2 class="itinerary-title">${data.trip_title || '旅行行程'}</h2>
        <div class="itinerary-meta">
          <span>📍 ${data.destination || ''}</span>
          <span>📅 ${data.days_count || data.days?.length || 0}天</span>
          <span>💰 预算 ¥${data.total_budget || 0}</span>
        </div>
      </div>

      ${renderLongTransport(data.transport_to, '去程交通')}
      ${daysHTML}
      ${renderLongTransport(data.transport_back, '返程交通')}

      ${data.total_cost_breakdown ? `
        <div class="total-cost-section">
          <h3 class="section-title">💰 全程费用总览</h3>
          ${renderCostTable(data.total_cost_breakdown)}
        </div>
      ` : ''}

      <div class="itinerary-actions">
        <button class="btn btn-outline" onclick="exportItinerary()">导出行程</button>
        <button class="btn btn-primary" onclick="saveCurrentItinerary()">保存行程</button>
      </div>
    </div>
  `;
}

/**
 * 导出行程为 Markdown 文本
 */
function exportItinerary() {
  if (!window._currentItineraryData) return;
  const data = window._currentItineraryData;
  let md = `# ${data.trip_title || '旅行行程'}\n\n`;
  md += `- 目的地：${data.destination || ''}\n`;
  md += `- 天数：${data.days_count || data.days?.length || 0}天\n`;
  md += `- 预算：¥${data.total_budget || 0}\n\n`;

  if (data.transport_to) {
    md += `## 去程交通\n`;
    md += `- ${data.transport_to.mode}：${data.transport_to.from} → ${data.transport_to.to}\n`;
    md += `- 耗时：${data.transport_to.duration}\n`;
    md += `- 费用：¥${data.transport_to.cost}/人\n`;
    md += `- 详情：${data.transport_to.details}\n\n`;
  }

  (data.days || []).forEach((day) => {
    md += `## Day ${day.day_number}：${day.theme || ''}\n\n`;
    (day.attractions || []).forEach((a) => {
      md += `### ${a.name}\n`;
      md += `${a.description || ''}\n`;
      md += `- 游玩时长：${a.duration || '待定'}\n`;
      md += `- 门票：${a.ticket_price > 0 ? '¥' + a.ticket_price : '免费'}\n\n`;
    });
    if (day.hotel) {
      md += `**住宿**：${day.hotel.name} · ${day.hotel.price_range || ''} · ${day.hotel.location || ''}\n\n`;
    }
    if (day.food) {
      if (day.food.lunch) md += `**午餐**：${day.food.lunch.restaurant} · ${day.food.lunch.cuisine} · 人均¥${day.food.lunch.avg_cost}\n`;
      if (day.food.dinner) md += `**晚餐**：${day.food.dinner.restaurant} · ${day.food.dinner.cuisine} · 人均¥${day.food.dinner.avg_cost}\n`;
      md += '\n';
    }
    if (day.daily_cost) {
      md += `当日费用：交通¥${day.daily_cost.transport} + 住宿¥${day.daily_cost.hotel} + 餐饮¥${day.daily_cost.food} + 门票¥${day.daily_cost.tickets} = ¥${day.daily_cost.total}\n\n`;
    }
  });

  if (data.transport_back) {
    md += `## 返程交通\n`;
    md += `- ${data.transport_back.mode}：${data.transport_back.from} → ${data.transport_back.to}\n`;
    md += `- 耗时：${data.transport_back.duration}\n`;
    md += `- 费用：¥${data.transport_back.cost}/人\n`;
    md += `- 详情：${data.transport_back.details}\n\n`;
  }

  if (data.total_cost_breakdown) {
    md += `## 费用总览\n`;
    md += `- 交通：¥${data.total_cost_breakdown.transport}\n`;
    md += `- 住宿：¥${data.total_cost_breakdown.hotel}\n`;
    md += `- 餐饮：¥${data.total_cost_breakdown.food}\n`;
    md += `- 门票：¥${data.total_cost_breakdown.tickets}\n`;
    md += `- **合计：¥${data.total_cost_breakdown.total}**\n`;
  }

  // 创建下载
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${data.trip_title || '旅行行程'}.md`;
  a.click();
  URL.revokeObjectURL(url);
}
