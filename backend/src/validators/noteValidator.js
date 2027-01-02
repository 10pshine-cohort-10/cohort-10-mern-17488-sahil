import { z } from 'zod';

const MAX_CONTENT_BYTES = 50 * 1024;
const MAX_DEPTH = 20;
const MAX_VALUE_DEPTH = 64;
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

function hasUnstorableChars(value) {
  return value.includes('\u0000') || LONE_SURROGATE.test(value);
}

const ALLOWED_NODE_TYPES = new Set([
  'paragraph',
  'heading',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'codeBlock',
  'hardBreak',
  'text',
]);

const ALLOWED_MARK_TYPES = new Set(['bold', 'italic', 'underline', 'strike', 'code']);

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidNode(node, depth = 0) {
  if (depth > MAX_DEPTH || !isPlainObject(node)) {
    return false;
  }

  if (!ALLOWED_NODE_TYPES.has(node.type)) {
    return false;
  }

  if (node.type === 'text' && typeof node.text !== 'string') {
    return false;
  }

  if (node.marks !== undefined) {
    if (!Array.isArray(node.marks)) {
      return false;
    }
    const validMarks = node.marks.every(
      (mark) => isPlainObject(mark) && ALLOWED_MARK_TYPES.has(mark.type),
    );
    if (!validMarks) {
      return false;
    }
  }

  if (node.content !== undefined) {
    if (!Array.isArray(node.content)) {
      return false;
    }
    return node.content.every((child) => isValidNode(child, depth + 1));
  }

  return true;
}

function isStorable(value, depth = 0) {
  if (typeof value === 'string') {
    return !hasUnstorableChars(value);
  }
  if (value === null || typeof value !== 'object') {
    return true;
  }
  if (depth > MAX_VALUE_DEPTH) {
    return false;
  }
  return Object.entries(value).every(
    ([key, nested]) => !hasUnstorableChars(key) && isStorable(nested, depth + 1),
  );
}

function isValidDocument(doc) {
  if (!isPlainObject(doc) || doc.type !== 'doc') {
    return false;
  }

  if (!Array.isArray(doc.content)) {
    return false;
  }

  if (!doc.content.every((node) => isValidNode(node))) {
    return false;
  }

  if (!isStorable(doc)) {
    return false;
  }

  return Buffer.byteLength(JSON.stringify(doc), 'utf8') <= MAX_CONTENT_BYTES;
}

const titleSchema = z
  .string()
  .trim()
  .min(1, 'Title is required')
  .max(255, 'Title must be at most 255 characters')
  .refine((title) => !hasUnstorableChars(title), 'Title contains unsupported characters');

const contentSchema = z.custom(isValidDocument, {
  message: 'Invalid or oversized note content',
});

const createNoteSchema = z.object({
  title: titleSchema,
  content: contentSchema,
});

const updateNoteSchema = z
  .object({
    title: titleSchema.optional(),
    content: contentSchema.optional(),
  })
  .refine(
    (data) => data.title !== undefined || data.content !== undefined,
    'Provide a title or content to update',
  );

export { createNoteSchema, updateNoteSchema };
