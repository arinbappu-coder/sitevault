import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyAiTask,
  discoverProviderModels,
  extractZynthrionPreviewOutput,
  FREE_PROVIDERS,
  parseAiFileOutput,
  routeByokWebsiteEdit,
  runNvidiaChatCompletions,
  runByokPromptCoach,
  runByokWebsiteEdit,
  verifyProviderKey,
} from './aiProviders.js';

const fallbackFiles = {
  'index.html': '<!doctype html><html><body>Original</body></html>',
  'styles.css': 'body { color: black; }',
  'app.js': 'document.body.dataset.ready = "true";',
};

test('NVIDIA failover retries HTTP 410 and succeeds with the next active model', async () => {
  let chatCalls = 0;
  const fetchImpl = async (url, options = {}) => {
    if (url.endsWith('/models')) {
      return new Response(JSON.stringify({
        data: [
          { id: 'meta/llama-3.3-70b-instruct' },
          { id: 'qwen/qwen2.5-coder-32b-instruct' },
          { id: 'nvidia/nemotron-3-ultra-550b-a55b' },
        ],
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    chatCalls += 1;
    const body = JSON.parse(options.body);
    if (body.model === 'meta/llama-3.3-70b-instruct') {
      return new Response(JSON.stringify({ error: { message: 'retired model' } }), {
        status: 410,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify({
      choices: [{ message: { content: 'Fallback model succeeded.' } }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const result = await runNvidiaChatCompletions({
    apiKey: 'test-nvidia-key',
    preferredModels: [
      'meta/llama-3.3-70b-instruct',
      'qwen/qwen2.5-coder-32b-instruct',
      'nvidia/nemotron-3-ultra-550b-a55b',
    ],
    messages: [{ role: 'user', content: 'Say hello' }],
    fetchImpl,
  });

  assert.equal(result.model, 'qwen/qwen2.5-coder-32b-instruct');
  assert.equal(result.content, 'Fallback model succeeded.');
  assert.equal(chatCalls, 2);
});

test('Zynthrion Coder extracts fenced and raw HTML without JSON parsing', () => {
  const fenced = extractZynthrionPreviewOutput(
    '```html\n<!DOCTYPE html><html><head><title>Fenced</title></head><body><main>Fenced page</main></body></html>\n```',
    fallbackFiles,
  );
  assert.match(fenced.previewHtml, /<main>Fenced page<\/main>/);
  assert.equal(fenced.files['index.html'], fenced.previewHtml);
  assert.doesNotMatch(fenced.summary, /```|<!DOCTYPE|<html/i);

  const raw = extractZynthrionPreviewOutput(
    'Here is the updated page:\n<!DOCTYPE html><html><head><title>Raw</title></head><body><main>Raw page</main></body></html>',
    fallbackFiles,
  );
  assert.match(raw.previewHtml, /<main>Raw page<\/main>/);
  assert.equal(raw.files['index.html'], raw.previewHtml);
  assert.doesNotMatch(raw.summary, /<!DOCTYPE|<html/i);
});

test('parses delimiter output with fenced HTML, CSS, and JavaScript', () => {
  const parsed = parseAiFileOutput(`<<<SUMMARY>>>
Updated title
<<<HTML>>>
\`\`\`html
<!doctype html><html><body><h1>Updated</h1></body></html>
\`\`\`
<<<CSS>>>
\`\`\`css
h1 { color: red; }
\`\`\`
<<<JS>>>
\`\`\`javascript
console.log('ready');
\`\`\`
<<<END>>>`, fallbackFiles);

  assert.equal(parsed.summary, 'Updated title');
  assert.match(parsed.files['index.html'], /Updated/);
  assert.match(parsed.files['styles.css'], /color: red/);
  assert.match(parsed.files['app.js'], /console\.log/);
});

test('parses fenced JSON surrounded by model commentary', () => {
  const parsed = parseAiFileOutput(`Here are the requested files:
\`\`\`json
${JSON.stringify({
    summary: 'Updated layout',
    html: '<!doctype html><html><body><main>New</main></body></html>',
    css: 'main { display: grid; }',
    js: 'document.body.dataset.updated = "yes";',
  })}
\`\`\``, fallbackFiles);

  assert.equal(parsed.summary, 'Updated layout');
  assert.match(parsed.files['index.html'], /<main>New/);
  assert.match(parsed.files['styles.css'], /display: grid/);
  assert.match(parsed.files['app.js'], /dataset\.updated/);
});

test('parses markdown file headings and retains omitted file contents', () => {
  const parsed = parseAiFileOutput(`### HTML
\`\`\`html
<!doctype html><html><body><main>Markdown output</main></body></html>
\`\`\`
### CSS
\`\`\`css
main { color: blue; }
\`\`\`
### JavaScript
\`\`\`js
document.body.dataset.source = "model";
\`\`\``, fallbackFiles);

  assert.match(parsed.files['index.html'], /Markdown output/);
  assert.match(parsed.files['styles.css'], /color: blue/);
  assert.match(parsed.files['app.js'], /dataset\.source/);
});

test('parses separate language-labeled code blocks with surrounding prose', () => {
  const parsed = parseAiFileOutput(`Updated files follow:
\`\`\`html
<!doctype html><html><body><main>Fenced output</main></body></html>
\`\`\`
\`\`\`css
main { color: green; }
\`\`\`
\`\`\`js
document.body.dataset.ready = "yes";
\`\`\`
Let me know if you want another change.`, fallbackFiles);

  assert.match(parsed.files['index.html'], /Fenced output/);
  assert.match(parsed.files['styles.css'], /color: green/);
  assert.match(parsed.files['app.js'], /dataset\.ready/);
});

test('does not silently treat an invalid model response as a simulator edit', () => {
  assert.throws(() => parseAiFileOutput('I could not produce the files.', fallbackFiles), /did not contain usable HTML/);
});

test('retries once when generated JavaScript has a syntax error', async () => {
  const prompts = [];
  const generatedFiles = (js) => `<<<SUMMARY>>>
Updated interface
<<<HTML>>>
${fallbackFiles['index.html']}
<<<CSS>>>
${fallbackFiles['styles.css']}
<<<JS>>>
${js}
<<<END>>>`;
  const fetchImpl = async (_url, options) => {
    const request = JSON.parse(options.body);
    prompts.push(request.messages[1].content);
    const content = generatedFiles(prompts.length === 1 ? 'function {' : 'document.body.dataset.fixed = "true";');
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
  };

  const result = await runByokWebsiteEdit({
    provider: 'groq',
    apiKey: 'test-key',
    model: 'test-model',
    prompt: 'Update the page copy.',
    currentFiles: fallbackFiles,
  }, { fetchImpl });

  assert.equal(prompts.length, 2);
  assert.match(prompts[1], /syntax validation/);
  assert.match(result.files['app.js'], /dataset\.fixed/);
  assert.doesNotThrow(() => new Function(result.files['app.js']));
});

test('rejects generated JavaScript that remains invalid after one repair attempt', async () => {
  let calls = 0;
  const invalidFiles = `<<<HTML>>>
${fallbackFiles['index.html']}
<<<CSS>>>
${fallbackFiles['styles.css']}
<<<JS>>>
function {
<<<END>>>`;
  const fetchImpl = async () => {
    calls += 1;
    return new Response(JSON.stringify({
      choices: [{ message: { content: invalidFiles } }],
    }), { status: 200 });
  };

  await assert.rejects(runByokWebsiteEdit({
    provider: 'groq',
    apiKey: 'test-key',
    model: 'test-model',
    prompt: 'Add a control.',
    currentFiles: fallbackFiles,
  }, { fetchImpl }), /after one retry/);
  assert.equal(calls, 2);
});

test('uses a free OpenRouter default model and the newest Gemini default', () => {
  assert.equal(FREE_PROVIDERS.find((provider) => provider.id === 'openrouter').defaultModel, 'qwen/qwen-2.5-coder-32b-instruct:free');
  assert.equal(FREE_PROVIDERS.find((provider) => provider.id === 'gemini').defaultModel, 'gemini-3.5-flash-lite');
});

test('prompt coach returns validated scores and an improved prompt from the saved key', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url: String(url), options });
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            scores: { clarity: 82, specificity: 74, structure: 91 },
            feedback: ['Name the intended visitor.'],
            improvedPrompt: 'Build a clear website for a specific audience.',
          }),
        },
      }],
    }), { status: 200 });
  };

  const result = await runByokPromptCoach({
    vault: [{
      id: 'groq-key',
      provider: 'groq',
      apiKey: 'saved-groq-key',
      fastModel: 'llama-3.1-8b-instant',
      discoveredModels: ['llama-3.1-8b-instant'],
    }],
    prompt: 'Make a business website.',
  }, { fetchImpl });

  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /api\.groq\.com\/openai\/v1\/chat\/completions/);
  assert.equal(calls[0].options.headers.Authorization, 'Bearer saved-groq-key');
  assert.deepEqual(result.scores, { clarity: 82, specificity: 74, structure: 91 });
  assert.equal(result.improvedPrompt, 'Build a clear website for a specific audience.');
  assert.equal(result.provider, 'groq');
});

test('exposes all built-in provider endpoints for the searchable settings list', () => {
  assert.deepEqual(FREE_PROVIDERS.map(({ id }) => id), [
    'gemini', 'groq', 'openrouter', 'cerebras', 'mistral', 'github', 'nvidia',
    'cohere', 'together', 'fireworks', 'sambanova', 'deepseek', 'xai', 'openai', 'custom',
  ]);
  assert.equal(FREE_PROVIDERS.find((provider) => provider.id === 'cerebras').baseUrl, 'https://api.cerebras.ai/v1');
  assert.equal(FREE_PROVIDERS.find((provider) => provider.id === 'custom').kind, 'custom');
});

test('discovers and routes with any OpenAI-compatible built-in provider', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    if (options.method === 'GET') {
      calls.push({ endpoint, method: options.method });
      return new Response(JSON.stringify({ data: [{ id: 'llama-3.3-70b-instruct' }] }), { status: 200 });
    }
    calls.push({
      endpoint,
      method: options.method,
      model: JSON.parse(options.body).model,
      key: options.headers.Authorization,
    });
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
        },
      }],
    }), { status: 200 });
  };

  try {
    const catalog = await discoverProviderModels({ provider: 'cerebras', apiKey: 'cerebras-key' });
    const result = await routeByokWebsiteEdit({
      vault: [{
        id: 'cerebras-id',
        provider: 'cerebras',
        apiKey: 'cerebras-key',
        label: 'Fast key',
        discoveredModels: catalog.discoveredModels,
        fastModel: catalog.fastModel,
        complexModel: catalog.complexModel,
        selectedModel: catalog.selectedModel,
      }],
      autoRoute: true,
      prompt: 'Change the heading color to blue.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'cerebras');
    assert.equal(result.model, 'llama-3.3-70b-instruct');
    assert.equal(calls[0].endpoint, 'https://api.cerebras.ai/v1/models');
    assert.equal(calls[1].endpoint, 'https://api.cerebras.ai/v1/chat/completions');
    assert.equal(calls[1].key, 'Bearer cerebras-key');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('retries another discovered model on HTTP 402 before provider failover', async () => {
  const originalFetch = globalThis.fetch;
  const editModels = [];
  let discoveryCalls = 0;
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    if (options.method === 'GET') {
      discoveryCalls += 1;
      return new Response(JSON.stringify({ models: [
        { name: 'models/gemini-3.5-flash', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
      ] }), { status: 200 });
    }

    const modelId = decodeURIComponent(endpoint.match(/models\/([^:]+):generateContent/)?.[1] || '');
    editModels.push(modelId);
    if (editModels.length === 1) {
      return new Response(JSON.stringify({ error: { message: 'This model requires a paid plan.' } }), { status: 402 });
    }
    const successText = `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`;
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: successText }] } }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      vault: [{
        id: 'gemini-key',
        provider: 'gemini',
        apiKey: 'gemini-key',
        fastModel: 'old-paid-model',
      }],
      autoRoute: true,
      prompt: 'Change the button copy.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'gemini');
    assert.equal(result.model, 'gemini-3.5-flash-lite');
    assert.deepEqual(editModels, ['old-paid-model', 'gemini-3.5-flash-lite']);
    assert.equal(discoveryCalls, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('verification accepts empty 200 responses from built-in provider pings', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    calls.push({ url: endpoint, options });
    let body;
    if (endpoint.includes('generativelanguage.googleapis.com') && options.method === 'GET') {
      body = { models: [{
        name: 'models/gemini-custom',
        supportedGenerationMethods: ['generateContent'],
      }] };
    } else if (endpoint.includes('groq.com') && options.method === 'GET') {
      body = { data: [{ id: 'groq-custom' }] };
    } else if (endpoint.includes('openrouter.ai') && options.method === 'GET') {
      body = { data: [{ id: 'router-custom' }] };
    } else if (endpoint.includes('generativelanguage.googleapis.com')) {
      body = { candidates: [{ content: { parts: [] } }] };
    } else {
      body = { choices: [{ message: { content: '' } }] };
    }
    return new Response(JSON.stringify(body), { status: 200 });
  };

  try {
    await verifyProviderKey({ provider: 'gemini', apiKey: 'gemini-key', model: 'gemini-custom' });
    await verifyProviderKey({ provider: 'groq', apiKey: 'groq-key', model: 'groq-custom' });
    await verifyProviderKey({ provider: 'openrouter', apiKey: 'router-key', model: 'router-custom' });
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.match(calls[0].url, /models\?key=gemini-key/);
  assert.match(calls[1].url, /models\/gemini-custom:generateContent\?key=gemini-key/);
  assert.equal(JSON.parse(calls[3].options.body).model, 'groq-custom');
  assert.equal(calls[3].options.headers.Authorization, 'Bearer groq-key');
  assert.equal(JSON.parse(calls[3].options.body).max_tokens, 16);
  assert.equal(JSON.parse(calls[3].options.body).messages[1].content, 'Reply with OK');
  assert.equal(JSON.parse(calls[5].options.body).model, 'router-custom');
  assert.equal(calls[5].options.headers.Authorization, 'Bearer router-key');
  assert.equal(JSON.parse(calls[5].options.body).max_tokens, 16);
  assert.equal(JSON.parse(calls[5].options.body).messages[1].content, 'Reply with OK');
});

test('verification falls forward from deprecated Gemini models to the newest working model', async () => {
  const originalFetch = globalThis.fetch;
  const modelCalls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    if (options.method === 'GET') {
      return new Response(JSON.stringify({ models: [
        { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-3.5-flash', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
      ] }), { status: 200 });
    }

    const modelId = endpoint.match(/models\/([^:]+):generateContent/)?.[1];
    modelCalls.push(decodeURIComponent(modelId));
    if (modelId === 'gemini-2.5-flash') {
      return new Response(JSON.stringify({
        error: { message: 'models/gemini-2.5-flash is no longer available to new users.' },
      }), { status: 400 });
    }
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [] } }] }), { status: 200 });
  };

  try {
    const verified = await verifyProviderKey({
      provider: 'gemini',
      apiKey: 'gemini-key',
      model: 'gemini-2.5-flash',
    });

    assert.deepEqual(modelCalls, ['gemini-2.5-flash', 'gemini-3.5-flash-lite']);
    assert.equal(verified.selectedModel, 'gemini-3.5-flash-lite');
    assert.equal(verified.fastModel, 'gemini-3.5-flash-lite');
    assert.equal(verified.complexModel, 'gemini-3.5-flash-lite');
    assert.equal(verified.model, 'gemini-3.5-flash-lite');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('OpenRouter verification tries available free models before paid models', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    calls.push({ endpoint, options });
    if (options.method === 'GET') {
      return new Response(JSON.stringify({ data: [
        { id: 'openai/gpt-4o-mini' },
        { id: 'qwen/qwen-2.5-coder-32b-instruct:free' },
      ] }), { status: 200 });
    }
    return new Response(JSON.stringify({ choices: [{ message: { content: '' } }] }), { status: 200 });
  };

  try {
    const verified = await verifyProviderKey({
      provider: 'openrouter',
      apiKey: 'router-key',
      model: 'openai/gpt-4o-mini',
    });

    assert.equal(verified.selectedModel, 'qwen/qwen-2.5-coder-32b-instruct:free');
    assert.equal(JSON.parse(calls[1].options.body).model, 'qwen/qwen-2.5-coder-32b-instruct:free');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('verification tests at most three ranked chat models for other providers', async () => {
  const originalFetch = globalThis.fetch;
  const testedModels = [];
  globalThis.fetch = async (url, options) => {
    if (options.method === 'GET') {
      return new Response(JSON.stringify({ data: [
        { id: 'llama-3.1-8b-instant' },
        { id: 'llama-3.3-70b-versatile' },
        { id: 'qwen/qwen3-32b' },
        { id: 'llama-4-scout-17b' },
      ] }), { status: 200 });
    }

    const body = JSON.parse(options.body);
    testedModels.push(body.model);
    if (testedModels.length < 3) {
      return new Response(JSON.stringify({ error: { message: 'Model is not available.' } }), { status: 404 });
    }
    return new Response(JSON.stringify({ choices: [{ message: { content: '' } }] }), { status: 200 });
  };

  try {
    const verified = await verifyProviderKey({ provider: 'groq', apiKey: 'groq-key' });
    assert.deepEqual(testedModels, ['llama-4-scout-17b', 'llama-3.3-70b-versatile', 'qwen/qwen3-32b']);
    assert.equal(verified.selectedModel, 'qwen/qwen3-32b');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects credentials when the provider models endpoint returns unauthorized', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(
    JSON.stringify({ error: { message: 'The selected model is not enabled for this API key.' } }),
    { status: 401 },
  );

  try {
    await assert.rejects(
      verifyProviderKey({ provider: 'groq', apiKey: 'bad-key', model: 'private-model' }),
      { message: 'Invalid API key' },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('keeps a discovered key ready when its model ping returns malformed JSON', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (options.method === 'GET') {
      return new Response(JSON.stringify({ data: [{ id: 'groq-model' }] }), { status: 200 });
    }
    return new Response('not valid JSON', { status: 200 });
  };

  try {
    const result = await verifyProviderKey({ provider: 'groq', apiKey: 'groq-key' });
    assert.equal(result.ok, true);
    assert.equal(result.verificationStatus, 'ready');
    assert.equal(result.selectedModel, 'groq-model');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('saves a discovered key as ready when model verification is rate limited', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    if (options.method === 'GET') {
      return new Response(JSON.stringify({ data: [{ id: 'llama-3.3-70b-versatile' }] }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: { message: 'High demand. Try again later.' } }), { status: 503 });
  };

  try {
    const result = await verifyProviderKey({ provider: 'groq', apiKey: 'groq-key' });
    assert.equal(result.ok, true);
    assert.equal(result.verificationStatus, 'ready');
    assert.equal(result.selectedModel, 'llama-3.3-70b-versatile');
    assert.equal(result.fastModel, 'llama-3.3-70b-versatile');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('sends the selected Groq model and key for an AI edit', async () => {
  const originalFetch = globalThis.fetch;
  let call;
  globalThis.fetch = async (url, options) => {
    call = { url: String(url), options };
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
        },
      }],
    }), { status: 200 });
  };

  try {
    await runByokWebsiteEdit({
      provider: 'groq',
      apiKey: 'groq-edit-key',
      model: 'llama-custom',
      prompt: 'Change the title',
      currentFiles: fallbackFiles,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.equal(call.url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(call.options.headers.Authorization, 'Bearer groq-edit-key');
  assert.equal(JSON.parse(call.options.body).model, 'llama-custom');
});

test('classifies short copy and style prompts as fast, and structural work as complex', () => {
  assert.equal(classifyAiTask('Change the heading copy and make the accent color blue.'), 'fast');
  assert.equal(classifyAiTask('Build an animated menu with new responsive sections and interactive JavaScript.'), 'complex');
  assert.equal(classifyAiTask('x'.repeat(181)), 'complex');
});

test('auto routing prefers Groq for fast edits and falls back on rate limits', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    const body = JSON.parse(options.body);
    calls.push({ endpoint, model: body.model });
    if (endpoint.includes('groq.com')) {
      return new Response(JSON.stringify({ error: { message: 'Rate limit reached.' } }), { status: 429 });
    }
    return new Response(JSON.stringify({
      candidates: [{
        content: {
          parts: [{
            text: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
          }],
        },
      }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      keys: { groq: 'groq-key', gemini: 'gemini-key' },
      autoRoute: true,
      prompt: 'Change the heading copy and color to blue.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'gemini');
    assert.equal(result.model, 'gemini-3.5-flash-lite');
    assert.equal(result.task, 'fast');
    assert.equal(calls.length, 3);
    assert.match(calls[0].endpoint, /groq\.com/);
    assert.equal(calls[0].model, 'llama-3.3-70b-versatile');
    assert.match(calls[1].endpoint, /groq\.com/);
    assert.match(calls[2].endpoint, /generativelanguage\.googleapis\.com/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('auto routing chooses Gemini first for complex edits', async () => {
  const originalFetch = globalThis.fetch;
  let firstCall;
  globalThis.fetch = async (url, options) => {
    firstCall = { endpoint: String(url), model: JSON.parse(options.body).model };
    return new Response(JSON.stringify({
      candidates: [{
        content: {
          parts: [{
            text: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
          }],
        },
      }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      keys: { gemini: 'gemini-key', openrouter: 'router-key', groq: 'groq-key' },
      autoRoute: true,
      prompt: 'Build a new responsive section with animated navigation and interactive JavaScript behavior.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'gemini');
    assert.equal(result.task, 'complex');
    assert.match(firstCall.endpoint, /generativelanguage\.googleapis\.com/);
    assert.match(firstCall.endpoint, /models\/gemini-3\.5-flash-lite:generateContent/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('complex routing falls back to the configured OpenRouter coder model', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    const body = JSON.parse(options.body);
    calls.push({ endpoint, model: body.model });
    if (endpoint.includes('generativelanguage.googleapis.com')) {
      return new Response(JSON.stringify({ error: { message: 'Temporary Gemini capacity issue.' } }), { status: 503 });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
        },
      }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      keys: { gemini: 'gemini-key', openrouter: 'router-key', groq: 'groq-key' },
      autoRoute: true,
      prompt: 'Build an animated navigation with a new responsive section and interactive behavior.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'openrouter');
    assert.equal(result.model, 'qwen/qwen-2.5-coder-32b-instruct:free');
    assert.equal(calls.length, 3);
    assert.match(calls[0].endpoint, /generativelanguage\.googleapis\.com/);
    assert.match(calls[1].endpoint, /generativelanguage\.googleapis\.com/);
    assert.match(calls[2].endpoint, /openrouter\.ai/);
    assert.equal(calls[2].model, 'qwen/qwen-2.5-coder-32b-instruct:free');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('auto routing uses a configured provider when preferred providers have no keys', async () => {
  const originalFetch = globalThis.fetch;
  let call;
  globalThis.fetch = async (url, options) => {
    call = { endpoint: String(url), body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
        },
      }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      keys: { openrouter: 'router-key' },
      autoRoute: true,
      prompt: 'Change this button label to Continue.',
      currentFiles: fallbackFiles,
    });
    assert.equal(result.provider, 'openrouter');
    assert.equal(result.model, 'qwen/qwen-2.5-coder-32b-instruct:free');
    assert.match(call.endpoint, /openrouter\.ai/);
    assert.equal(call.body.model, 'qwen/qwen-2.5-coder-32b-instruct:free');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('manual routing honors the selected provider and model override', async () => {
  const originalFetch = globalThis.fetch;
  let call;
  globalThis.fetch = async (url, options) => {
    call = { endpoint: String(url), body: JSON.parse(options.body) };
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
        },
      }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      keys: { gemini: 'gemini-key', groq: 'groq-key' },
      autoRoute: false,
      manualProvider: 'groq',
      manualModel: 'my-groq-model',
      prompt: 'Change the main heading.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'groq');
    assert.equal(result.model, 'my-groq-model');
    assert.match(call.endpoint, /groq\.com/);
    assert.equal(call.body.model, 'my-groq-model');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('discovers and filters live chat models for Gemini, Groq, OpenRouter, and custom APIs', async () => {
  const originalFetch = globalThis.fetch;
  const catalogs = {
    gemini: { models: [
      { name: 'models/gemini-3.5-flash', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-2.0-flash', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/text-embedding-004', supportedGenerationMethods: ['embedContent'] },
    ] },
    groq: { data: [
      { id: 'whisper-large-v3' },
      { id: 'llama-3.1-8b-instant' },
      { id: 'llama-3.3-70b-versatile' },
      { id: 'inactive-chat', active: false },
    ] },
    openrouter: { data: [
      { id: 'openai/gpt-4o-mini', architecture: { output_modalities: ['text'] } },
      { id: 'openai/gpt-4o-mini:free', architecture: { output_modalities: ['text'] } },
      { id: 'qwen/qwen-2.5-coder-32b-instruct:free', architecture: { output_modalities: ['text'] } },
      { id: 'qwen/qwen-2.5-coder-32b-instruct', architecture: { output_modalities: ['text'] } },
      { id: 'provider/audio-model', architecture: { output_modalities: ['audio'] } },
    ] },
  };
  globalThis.fetch = async (url) => new Response(
    JSON.stringify(catalogs[String(url).includes('generativelanguage') ? 'gemini'
      : String(url).includes('groq.com') ? 'groq' : 'openrouter']),
    { status: 200 },
  );
  const customDependencies = {
    resolveHost: async () => [{ address: '93.184.216.34', family: 4 }],
    requestCustom: async ({ endpoint }) => ({
      status: 200,
      data: { data: [{ id: 'custom-chat-model' }, { id: 'custom-embedding' }] },
    }),
  };

  try {
    const gemini = await discoverProviderModels({ provider: 'gemini', apiKey: 'key' });
    const groq = await discoverProviderModels({ provider: 'groq', apiKey: 'key' });
    const openrouter = await discoverProviderModels({ provider: 'openrouter', apiKey: 'key' });
    const custom = await discoverProviderModels({
      provider: 'custom',
      apiKey: 'key',
      customBaseUrl: 'https://api.example.com/v1',
    }, customDependencies);

    assert.equal(gemini.fastModel, 'gemini-3.5-flash-lite');
    assert.deepEqual(gemini.discoveredModels, [
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-2.5-flash',
      'gemini-2.0-flash',
    ]);
    assert.equal(groq.fastModel, 'llama-3.3-70b-versatile');
    assert.deepEqual(groq.discoveredModels, ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']);
    assert.equal(openrouter.complexModel, 'qwen/qwen-2.5-coder-32b-instruct:free');
    assert.deepEqual(openrouter.discoveredModels, [
      'openai/gpt-4o-mini:free',
      'qwen/qwen-2.5-coder-32b-instruct:free',
      'openai/gpt-4o-mini',
      'qwen/qwen-2.5-coder-32b-instruct',
    ]);
    assert.deepEqual(custom.discoveredModels, ['custom-chat-model']);
    assert.equal(custom.selectedModel, 'custom-chat-model');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('uses discovered fast and complex recommendations for automatic routing', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    calls.push({
      endpoint,
      model: endpoint.includes('generativelanguage.googleapis.com')
        ? endpoint.match(/models\/([^:]+):generateContent/)?.[1]
        : JSON.parse(options.body).model,
    });
    const body = endpoint.includes('generativelanguage.googleapis.com')
      ? { candidates: [{ content: { parts: [{ text: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>` }] } }] }
      : { choices: [{ message: { content: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>` } }] };
    return new Response(JSON.stringify(body), { status: 200 });
  };

  try {
    const fast = await routeByokWebsiteEdit({
      keys: { groq: 'groq-key' },
      autoRoute: true,
      prompt: 'Change the button text.',
      modelCatalog: { groq: { fastModel: 'groq-live-fast' } },
      currentFiles: fallbackFiles,
    });
    const complex = await routeByokWebsiteEdit({
      keys: { gemini: 'gemini-key' },
      autoRoute: true,
      prompt: 'Build a responsive section with interactive JavaScript and animated navigation.',
      modelCatalog: { gemini: { complexModel: 'gemini-live-pro' } },
      currentFiles: fallbackFiles,
    });

    assert.equal(fast.model, 'groq-live-fast');
    assert.equal(complex.model, 'gemini-live-pro');
    assert.deepEqual(calls.map((call) => call.model), ['groq-live-fast', 'gemini-live-pro']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('routes edits across multiple saved keys and falls back to another key for the same provider', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  const successText = `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`;
  globalThis.fetch = async (url, options) => {
    const key = options.headers.Authorization;
    calls.push({ endpoint: String(url), key, model: JSON.parse(options.body).model });
    if (key === 'Bearer groq-primary') {
      return new Response(JSON.stringify({ error: { message: 'Rate limit exceeded.' } }), { status: 429 });
    }
    return new Response(JSON.stringify({
      choices: [{ message: { content: successText } }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      vault: [
        {
          id: 'groq-primary-id',
          provider: 'groq',
          apiKey: 'groq-primary',
          label: 'Personal Groq #1',
          fastModel: 'llama-primary',
          complexModel: 'llama-primary',
        },
        {
          id: 'groq-backup-id',
          provider: 'groq',
          apiKey: 'groq-backup',
          label: 'Personal Groq #2',
          fastModel: 'llama-backup',
          complexModel: 'llama-backup',
        },
        {
          id: 'gemini-id',
          provider: 'gemini',
          apiKey: 'gemini-key',
          label: 'Backup Gemini',
          fastModel: 'gemini-2.5-flash',
          complexModel: 'gemini-2.5-flash',
        },
      ],
      autoRoute: true,
      prompt: 'Change the button text to Continue.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.provider, 'groq');
    assert.equal(result.keyId, 'groq-backup-id');
    assert.equal(result.keyLabel, 'Personal Groq #2');
    assert.equal(result.model, 'llama-backup');
    assert.deepEqual(calls.map((call) => call.key), [
      'Bearer groq-primary',
      'Bearer groq-primary',
      'Bearer groq-backup',
    ]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('cascades past rate-limited models on one saved key and succeeds with the next key', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  const successText = `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`;
  globalThis.fetch = async (url, options) => {
    const endpoint = String(url);
    const key = options.headers.Authorization;
    const model = JSON.parse(options.body).model;
    calls.push({ endpoint, key, model });
    if (key === 'Bearer groq-primary') {
      const status = calls.filter((call) => call.key === key).length % 2 ? 503 : 429;
      return new Response(JSON.stringify({ error: { message: 'Provider is busy.' } }), { status });
    }
    return new Response(JSON.stringify({
      choices: [{ message: { content: successText } }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      vault: [
        {
          id: 'groq-primary-id',
          provider: 'groq',
          apiKey: 'groq-primary',
          discoveredModels: ['llama-primary', 'llama-backup'],
          fastModel: 'llama-primary',
          complexModel: 'llama-primary',
        },
        {
          id: 'openai-backup-id',
          provider: 'openai',
          apiKey: 'openai-backup',
          discoveredModels: ['gpt-4o-mini'],
          fastModel: 'gpt-4o-mini',
          complexModel: 'gpt-4o-mini',
        },
      ],
      autoRoute: true,
      prompt: 'Change the button label.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.keyId, 'openai-backup-id');
    assert.equal(result.provider, 'openai');
    assert.ok(calls.filter((call) => call.key === 'Bearer groq-primary').length > 1);
    assert.equal(calls[calls.length - 1].key, 'Bearer openai-backup');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('complex tasks rank Gemini keys before fast-provider keys', async () => {
  const originalFetch = globalThis.fetch;
  let endpoint;
  globalThis.fetch = async (url) => {
    endpoint = String(url);
    return new Response(JSON.stringify({
      candidates: [{
        content: {
          parts: [{
            text: `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`,
          }],
        },
      }],
    }), { status: 200 });
  };

  try {
    const result = await routeByokWebsiteEdit({
      vault: [
        { id: 'groq-id', provider: 'groq', apiKey: 'groq-key', fastModel: 'llama-3.3-70b-versatile' },
        { id: 'gemini-id', provider: 'gemini', apiKey: 'gemini-key', complexModel: 'gemini-2.5-pro' },
      ],
      autoRoute: true,
      prompt: 'Build a full responsive layout with animated JavaScript interactions.',
      currentFiles: fallbackFiles,
    });

    assert.equal(result.keyId, 'gemini-id');
    assert.equal(result.model, 'gemini-2.5-pro');
    assert.match(endpoint, /generativelanguage\.googleapis\.com/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('accepts empty 200 custom verification responses when /models is unavailable', async () => {
  const calls = [];
  const result = await verifyProviderKey({
    provider: 'custom',
    apiKey: 'custom-key',
    model: 'entered-model',
    customBaseUrl: 'https://api.example.com/v1',
  }, {
    resolveHost: async () => [{ address: '93.184.216.34', family: 4 }],
    requestCustom: async ({ endpoint, method, body }) => {
      calls.push({
        endpoint: endpoint.pathname,
        method,
        model: body?.model,
        maxTokens: body?.max_tokens,
        prompt: body?.messages?.[1]?.content,
      });
      if (method === 'GET') {
        return { status: 404, data: { error: { message: 'Not found' } } };
      }
      return { status: 200, data: { choices: [{ message: { content: '' } }] } };
    },
  });

  assert.equal(result.selectedModel, 'entered-model');
  assert.deepEqual(calls, [
    { endpoint: '/v1/models', method: 'GET', model: undefined, maxTokens: undefined, prompt: undefined },
    {
      endpoint: '/v1/chat/completions',
      method: 'POST',
      model: 'entered-model',
      maxTokens: 16,
      prompt: 'Reply with OK',
    },
  ]);
});

test('self-heals stale model IDs by rediscovering and retrying on all providers', async () => {
  const originalFetch = globalThis.fetch;
  const successText = `<<<HTML>>>\n${fallbackFiles['index.html']}\n<<<CSS>>>\n${fallbackFiles['styles.css']}\n<<<JS>>>\n${fallbackFiles['app.js']}\n<<<END>>>`;
  const providerIds = ['gemini', 'groq', 'openrouter', 'custom'];

  for (const provider of providerIds) {
    let editAttempts = 0;
    let discoveryAttempts = 0;
    const freshModel = provider === 'gemini' ? 'gemini-2.5-flash' : `${provider}-fresh-model`;
    const apiResponse = (status, data) => new Response(JSON.stringify(data), { status });
    globalThis.fetch = async (url, options) => {
      if (options.method === 'GET') {
        discoveryAttempts += 1;
        const models = provider === 'gemini'
          ? { models: [{ name: `models/${freshModel}`, supportedGenerationMethods: ['generateContent'] }] }
          : { data: [{ id: freshModel }] };
        return apiResponse(200, models);
      }

      editAttempts += 1;
      if (editAttempts === 1) {
        return apiResponse(404, { error: { message: 'The model old-model does not exist or you do not have access to it.' } });
      }
      if (provider === 'gemini') {
        return apiResponse(200, { candidates: [{ content: { parts: [{ text: successText }] } }] });
      }
      return apiResponse(200, { choices: [{ message: { content: successText } }] });
    };

    const customDependencies = {
      resolveHost: async () => [{ address: '93.184.216.34', family: 4 }],
      requestCustom: async ({ method, body }) => {
        if (method === 'GET') {
          discoveryAttempts += 1;
          return { status: 200, data: { data: [{ id: freshModel }] } };
        }
        editAttempts += 1;
        if (editAttempts === 1) {
          return {
            status: 404,
            data: { error: { message: 'The model old-model does not exist or you do not have access to it.' } },
          };
        }
        return { status: 200, data: { choices: [{ message: { content: successText } }] } };
      },
    };

    try {
      const result = await routeByokWebsiteEdit({
        keys: { [provider]: `${provider}-key` },
        autoRoute: false,
        manualProvider: provider,
        manualModel: 'old-model',
        customBaseUrl: provider === 'custom' ? 'https://api.example.com/v1' : '',
        prompt: 'Change the title',
        currentFiles: fallbackFiles,
      }, provider === 'custom' ? customDependencies : undefined);

      assert.equal(result.provider, provider);
      assert.equal(result.model, freshModel);
      assert.equal(editAttempts, 2);
      assert.equal(discoveryAttempts, 1);
    } finally {
      globalThis.fetch = originalFetch;
    }
  }
});

test('rejects local and non-HTTPS custom provider endpoints before connecting', async () => {
  for (const customBaseUrl of [
    'http://api.example.com/v1',
    'https://localhost/v1',
    'https://0.0.0.0/v1',
    'https://127.0.0.1/v1',
    'https://10.0.0.2/v1',
    'https://172.16.0.1/v1',
    'https://192.168.1.1/v1',
    'https://169.254.1.1/v1',
    'https://[::1]/v1',
    'https://[fc00::1]/v1',
    'https://[fe80::1]/v1',
  ]) {
    await assert.rejects(
      verifyProviderKey({
        provider: 'custom',
        apiKey: 'test-key',
        model: 'test-model',
        customBaseUrl,
      }),
      /HTTPS|private|local|restricted/,
    );
  }
});
