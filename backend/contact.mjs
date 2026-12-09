import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dataDirectory = process.env.MADDS_INQUIRY_DIRECTORY
  ? resolve(process.env.MADDS_INQUIRY_DIRECTORY)
  : fileURLToPath(new URL('./data/', import.meta.url));
const sizeLimit = 24_576;
const fields = { name: 120, email: 254, company: 160, inquiry: 80, service: 160, budget: 80, message: 5000 };

function respond(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

export async function contact(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return respond(response, 405, { error: 'Method not allowed.' });
  }
  if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    request.resume();
    return respond(response, 415, { error: 'Expected JSON.' });
  }
  let payload;
  try {
    let size = 0;
    const chunks = [];
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > sizeLimit) {
        request.resume();
        return respond(response, 413, { error: 'Inquiry is too large.' });
      }
      chunks.push(chunk);
    }
    payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return respond(response, 400, { error: 'Invalid inquiry.' });
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return respond(response, 400, { error: 'Invalid inquiry.' });
  }
  const inquiry = {};
  for (const [field, maxLength] of Object.entries(fields)) {
    const value = typeof payload[field] === 'string' ? payload[field].trim() : '';
    if ((!value && field !== 'company') || value.length > maxLength) {
      return respond(response, 400, { error: 'Check the inquiry fields and try again.' });
    }
    inquiry[field] = value;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inquiry.email)) {
    return respond(response, 400, { error: 'Enter a valid email address.' });
  }
  try {
    await mkdir(dataDirectory, { recursive: true, mode: 0o700 });
    const name = randomUUID() + '.json';
    const record = { receivedAt: new Date().toISOString(), ...inquiry };
    await writeFile(resolve(dataDirectory, name), JSON.stringify(record), { flag: 'wx', mode: 0o600 });
    return respond(response, 201, { accepted: true });
  } catch {
    return respond(response, 500, { error: 'The inquiry could not be saved. Please try again.' });
  }
}
