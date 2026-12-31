import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI, Type } from '@google/genai';
import type { Plugin } from 'vite';
import { DEMO_BY_PRODUCT_STREAMS } from '../src/features/by-product-market/data/byProductDemo.ts';
import { catalogCandidates, COMPANY_LIMIT, validCompanyIds } from '../src/features/by-product-market/data/byProductCompanies.ts';

export function createCompanySuggestionsHandler(apiKey: string | undefined, model: string) {
  const ai = apiKey && apiKey !== 'MY_GEMINI_API_KEY' ? new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: 10000 },
  }) : null;

  function send(response: ServerResponse, status: number, payload: object) {
    response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(JSON.stringify(payload));
  }

  return async function handleCompanySuggestions(request: IncomingMessage, response: ServerResponse) {
    if (request.method !== 'POST') return send(response, 405, { error: 'method' });
    const origin = request.headers.origin;
    if (origin && origin !== `http://${request.headers.host}` && origin !== `https://${request.headers.host}`) {
      return send(response, 403, { error: 'origin' });
    }
    const url = new URL(request.url ?? '/', 'http://localhost');
    const stream = DEMO_BY_PRODUCT_STREAMS.find(({ id }) => id === url.searchParams.get('stream'));
    if (!stream) return send(response, 400, { error: 'stream' });
    const candidates = catalogCandidates(stream.material, stream.facility.region);
    const fallback = { ids: candidates.slice(0, COMPANY_LIMIT).map(({ id }) => id), method: 'catalog' };
    if (!ai || candidates.length === 0) return send(response, 200, fallback);

    try {
      const result = await ai.models.generateContent({
        model,
        contents: JSON.stringify({
          material: stream.material,
          region: stream.facility.region,
          weeklyQuantityKg: stream.weeklyQuantityKg,
          candidates: candidates.map(({ id, location, reason }) => ({ id, location, reason })),
        }),
        config: {
          systemInstruction: 'Select and order up to five candidate IDs from the supplied catalog for an initial business conversation. Use material relevance and location. Return fewer when appropriate. Never infer confirmed demand or invent companies.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            required: ['ids'],
            properties: { ids: { type: Type.ARRAY, items: { type: Type.STRING }, maxItems: COMPANY_LIMIT } },
          },
        },
      });
      const ids = validCompanyIds(JSON.parse(result.text ?? '{}').ids, candidates);
      return send(response, 200, { ids, method: 'ai' });
    } catch {
      return send(response, 200, fallback);
    }
  };
}

export function companySuggestions(apiKey: string | undefined, model: string): Plugin {
  const suggest = createCompanySuggestionsHandler(apiKey, model);
  const endpoint = '/api/byproduct/company-suggestions';
  return {
    name: 'sustina-company-suggestions',
    configureServer(server) { server.middlewares.use(endpoint, suggest); },
    configurePreviewServer(server) { server.middlewares.use(endpoint, suggest); },
  };
}
