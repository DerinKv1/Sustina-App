import type { IncomingMessage, ServerResponse } from 'node:http';
import { createCompanySuggestionsHandler } from '../../server/companySuggestions.ts';

const handleCompanySuggestions = createCompanySuggestionsHandler(
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_MODEL ?? 'gemini-flash-latest',
);

export default async function handler(request: IncomingMessage, response: ServerResponse) {
  return handleCompanySuggestions(request, response);
}
