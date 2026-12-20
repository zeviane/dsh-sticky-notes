/**
 * Sticky notes host half.
 *
 * Owns the durable notes store (the `sticky_notes_wall` storage domain), the
 * same-origin JSON route the Web UI calls, and the `sticky_notes` agent tool.
 * The UI route and the tool both operate on the store created here.
 */
import { randomUUID } from 'node:crypto';

export const name = 'sticky-notes';
export const inject = ['storageDomain'];

const COLORS = ['amber', 'rose', 'sky', 'mint', 'violet'];
const DEFAULT_COLOR = 'amber';
const MAX_TEXT = 4000;
const MAX_TOOL_LIMIT = 100;
const DEFAULT_TOOL_LIMIT = 20;
const MAX_BODY_BYTES = 16 * 1024;
const DOMAIN_NAME = 'sticky_notes_wall';
const TABLE_NAME = 'notes';
const ROUTE_PATH = '/sticky-notes/api';
const TOOL_NAME = 'sticky_notes';

class NotesError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'NotesError';
    this.status = status;
  }
}

function normalizeText(value) {
  if (typeof value !== 'string') throw new NotesError(400, 'Note text is required.');
  const text = value.replace(/\r\n/g, '\n').trim();
  if (text.length === 0) throw new NotesError(400, 'Note text cannot be empty.');
  if (text.length > MAX_TEXT) {
    throw new NotesError(400, `Note text cannot exceed ${MAX_TEXT} characters.`);
  }
  return text;
}

function normalizeColor(value) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !COLORS.includes(value)) {
    throw new NotesError(400, `Note color must be one of: ${COLORS.join(', ')}.`);
  }
  return value;
}

function normalizeId(value) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new NotesError(400, 'Note id is required.');
  }
  return value.trim();
}

/** Validates one stored record when the domain opens the unit. */
const noteSchema = {
  parse(raw) {
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('stored note must be an object');
    }
    const { id, text, color, createdAt, updatedAt } = raw;
    if (typeof id !== 'string' || id.length === 0) throw new Error('stored note has an invalid id');
    if (typeof text !== 'string' || text.length === 0 || text.length > MAX_TEXT) {
      throw new Error('stored note has invalid text');
    }
    if (typeof color !== 'string' || !COLORS.includes(color)) throw new Error('stored note has an invalid color');
    if (!Number.isFinite(createdAt) || !Number.isFinite(updatedAt)) {
      throw new Error('stored note has invalid timestamps');
    }
    return { id, text, color, createdAt, updatedAt };
  },
};

const notesDomainSpec = {
  name: DOMAIN_NAME,
  version: 1,
  layout: 'single',
  tables: {
    [TABLE_NAME]: { valueSchema: noteSchema },
  },
};

function createStore(table) {
  const sorted = (notes) =>
    notes.sort((left, right) => right.createdAt - left.createdAt || right.updatedAt - left.updatedAt);

  return {
    async list() {
      return sorted([...table.entries()].map(([, note]) => note));
    },

    async create(input) {
      const text = normalizeText(input?.text);
      const color = normalizeColor(input?.color) ?? DEFAULT_COLOR;
      const now = Date.now();
      const note = { id: randomUUID(), text, color, createdAt: now, updatedAt: now };
      await table.put(note.id, note);
      return note;
    },

    async update(input) {
      const id = normalizeId(input?.id);
      const hasText = input?.text !== undefined;
      const hasColor = input?.color !== undefined;
      if (!hasText && !hasColor) throw new NotesError(400, 'Provide text or color to update a note.');
      const text = hasText ? normalizeText(input.text) : undefined;
      const color = normalizeColor(input.color);
      if (table.get(id) === undefined) throw new NotesError(404, `Note ${JSON.stringify(id)} was not found.`);
      return table.update(id, (current) => ({
        ...current,
        ...(hasText ? { text } : {}),
        ...(hasColor ? { color } : {}),
        updatedAt: Math.max(Date.now(), current.updatedAt + 1),
      }));
    },

    async remove(idInput) {
      const id = normalizeId(idInput);
      const deleted = await table.delete(id);
      if (!deleted) throw new NotesError(404, `Note ${JSON.stringify(id)} was not found.`);
      return { id };
    },
  };
}

function sendJson(response, status, payload, headers = {}) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) throw new NotesError(413, 'Request body is too large.');
    chunks.push(buffer);
  }
  if (size === 0) throw new NotesError(400, 'Request body is required.');
  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new NotesError(400, 'Request body must be valid JSON.');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new NotesError(400, 'Request body must be a JSON object.');
  }
  return parsed;
}

function isLoopbackHostname(hostname) {
  return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '[::1]' || hostname === '::1';
}

/** Blocks cross-site browser requests; an absent Origin means a non-browser caller. */
function isSameOrigin(request) {
  if (request.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = request.headers.origin;
  if (origin === undefined) return true;
  const host = request.headers.host;
  if (typeof host !== 'string') return false;
  try {
    const originUrl = new URL(origin);
    if (originUrl.host === host) return true;
    // Recent loopback browsers can omit the port from Origin.
    if (originUrl.port === '') {
      const hostUrl = new URL(`http://${host}`);
      return originUrl.hostname === hostUrl.hostname && isLoopbackHostname(hostUrl.hostname);
    }
    return false;
  } catch {
    return false;
  }
}

function requestRejection(ctx, request) {
  const connection = ctx.get('connection');
  const gate = connection?.requestRejection;
  if (typeof gate !== 'function') return undefined;
  try {
    return gate.call(connection, request);
  } catch {
    return 403;
  }
}

function createRouteHandler(ctx, store) {
  return async (request, response) => {
    try {
      const rejection = requestRejection(ctx, request);
      if (rejection !== undefined) {
        sendJson(response, rejection, {
          ok: false,
          error:
            rejection === 401
              ? 'Authentication is required. Reopen the DeepSeek Harness page to sign in.'
              : 'This request was refused by the host connection policy.',
        });
        return;
      }

      const method = request.method ?? 'GET';
      if (method === 'GET') {
        sendJson(response, 200, { ok: true, notes: await store.list() });
        return;
      }
      if (method !== 'POST') {
        sendJson(response, 405, { ok: false, error: 'Use GET to list notes or POST to change them.' }, { allow: 'GET, POST' });
        return;
      }
      if (!isSameOrigin(request)) {
        sendJson(response, 403, { ok: false, error: 'Cross-origin requests are not allowed.' });
        return;
      }

      const body = await readJsonBody(request);
      switch (body.action) {
        case 'create': {
          const note = await store.create(body);
          sendJson(response, 200, { ok: true, note });
          return;
        }
        case 'update': {
          const note = await store.update(body);
          sendJson(response, 200, { ok: true, note });
          return;
        }
        case 'delete': {
          const removed = await store.remove(body.id);
          sendJson(response, 200, { ok: true, deleted: removed.id });
          return;
        }
        default:
          throw new NotesError(400, 'Unknown action. Use create, update, or delete.');
      }
    } catch (error) {
      const status = error instanceof NotesError ? error.status : 500;
      if (status === 500) {
        ctx.logger?.warn?.(`sticky-notes: request failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
      }
      if (!response.headersSent) {
        sendJson(response, status, {
          ok: false,
          error:
            error instanceof NotesError
              ? error.message
              : 'The notes service could not complete the request.',
        });
      } else {
        response.end();
      }
    }
  };
}

function createTool(store) {
  return {
    name: TOOL_NAME,
    description:
      "Read and change the notes on the user's sticky-note wall, which appears as a sidebar panel in DeepSeek Harness. Use it to look at existing notes, save an idea the user wants to keep, update a note, or delete a note.",
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['list', 'create', 'update', 'delete'],
          description: 'Operation to perform.',
        },
        id: {
          type: 'string',
          description: 'Note id. Required for update and delete.',
        },
        text: {
          type: 'string',
          description: `Note text. Required for create; optional for update. Maximum ${MAX_TEXT} characters.`,
        },
        color: {
          type: 'string',
          enum: COLORS,
          description: 'Note color. Optional for create (default amber) and update.',
        },
        query: {
          type: 'string',
          description: 'Case-insensitive text filter for list.',
        },
        limit: {
          type: 'integer',
          description: `Maximum notes returned by list, from 1 to ${MAX_TOOL_LIMIT}. Defaults to ${DEFAULT_TOOL_LIMIT}.`,
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
    output: {
      schema: { type: 'object', additionalProperties: true },
      render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }],
    },
    async execute(rawArgs) {
      const args = rawArgs !== null && typeof rawArgs === 'object' && !Array.isArray(rawArgs) ? rawArgs : {};
      switch (args.action) {
        case 'list': {
          const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
          const requested = Number.isInteger(args.limit) ? args.limit : DEFAULT_TOOL_LIMIT;
          const limit = Math.min(Math.max(requested, 1), MAX_TOOL_LIMIT);
          let notes = await store.list();
          if (query.length > 0) notes = notes.filter((note) => note.text.toLowerCase().includes(query));
          return {
            ok: true,
            total: notes.length,
            returned: Math.min(notes.length, limit),
            notes: notes.slice(0, limit),
          };
        }
        case 'create': {
          return { ok: true, note: await store.create(args) };
        }
        case 'update': {
          return { ok: true, note: await store.update(args) };
        }
        case 'delete': {
          const removed = await store.remove(args.id);
          return { ok: true, deleted: removed.id };
        }
        default:
          throw new NotesError(400, 'Unknown action. Use list, create, update, or delete.');
      }
    },
  };
}

export async function apply(ctx) {
  const domain = await ctx.storageDomain.open(notesDomainSpec);
  ctx.effect(() => () => domain.close(), 'sticky-notes: close notes domain');
  const store = createStore(domain.table(TABLE_NAME));

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(
      () => webCtx.webServer.register({ kind: 'exact', path: ROUTE_PATH, handler: createRouteHandler(ctx, store) }),
      'sticky-notes: API route',
    );
  });

  ctx.inject(['tools'], (toolCtx) => {
    toolCtx.effect(
      () => toolCtx.tools.register(createTool(store)),
      'sticky-notes: agent tool',
    );
  });
}
