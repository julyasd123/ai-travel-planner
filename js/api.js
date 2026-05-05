/**
 * api.js - LLM API 集成层
 * 支持 OpenAI 兼容接口，带流式输出
 */

/**
 * 调用 LLM API（非流式）
 * @param {Array} messages - 消息数组 [{role, content}]
 * @returns {Promise<string>} AI 回复文本
 */
async function callLLM(messages) {
  const config = getApiConfig();

  if (!config.apiKey) {
    throw new Error('请先在设置中配置 API Key');
  }

  const baseUrl = config.baseUrl.replace(/\/+$/, '');
  const url = `${baseUrl}/v1/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: 0.7,
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    if (response.status === 401) {
      throw new Error('API Key 无效，请检查设置');
    }
    if (response.status === 429) {
      throw new Error('请求过于频繁，请稍后重试');
    }
    throw new Error(`API 请求失败 (${response.status}): ${errorText.slice(0, 200)}`);
  }

  const data = await response.json();

  if (data.choices && data.choices[0]) {
    return data.choices[0].message.content;
  }

  throw new Error('API 返回数据格式异常');
}

/**
 * 调用 LLM API（流式）
 * @param {Array} messages - 消息数组
 * @param {Function} onChunk - 每收到一块数据时的回调 (chunk: string) => void
 * @returns {Promise<string>} 完整回复文本
 */
async function callLLMStream(messages, onChunk) {
  const config = getApiConfig();

  if (!config.apiKey) {
    throw new Error('请先在设置中配置 API Key');
  }

  const baseUrl = config.baseUrl.replace(/\/+$/, '');
  const url = `${baseUrl}/v1/chat/completions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      temperature: 0.7,
      max_tokens: 4096,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    if (response.status === 401) {
      throw new Error('API Key 无效，请检查设置');
    }
    if (response.status === 429) {
      throw new Error('请求过于频繁，请稍后重试');
    }
    throw new Error(`API 请求失败 (${response.status}): ${errorText.slice(0, 200)}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop(); // 保留不完整的行

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data: ')) continue;

      const data = trimmed.slice(6);
      if (data === '[DONE]') continue;

      try {
        const parsed = JSON.parse(data);
        const content = parsed.choices?.[0]?.delta?.content;
        if (content) {
          fullText += content;
          if (onChunk) onChunk(content);
        }
      } catch {
        // 忽略解析错误
      }
    }
  }

  return fullText;
}
