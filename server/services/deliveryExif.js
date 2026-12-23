function emptyMetadata() {
  return {
    metadata_available: false,
    photo_taken_at: null,
    exif_latitude: null,
    exif_longitude: null,
    exif_device: null,
    exif_orientation: null,
  };
}

function normalizeMime(mimeType) {
  return String(mimeType || '').split(';')[0].trim().toLowerCase();
}

function hasSignature(buffer, bytes) {
  if (!buffer || buffer.length < bytes.length) return false;
  return bytes.every((byte, index) => buffer[index] === byte);
}

export function validateImageBuffer(buffer, mimeType) {
  const mime = normalizeMime(mimeType);
  if (!buffer || !buffer.length) return { ok: false, error: 'Empty file' };
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return hasSignature(buffer, [0xff, 0xd8, 0xff])
      ? { ok: true, error: null }
      : { ok: false, error: 'Invalid JPEG signature' };
  }
  if (mime === 'image/png') {
    return hasSignature(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      ? { ok: true, error: null }
      : { ok: false, error: 'Invalid PNG signature' };
  }
  if (mime === 'image/webp') {
    const ok = buffer.length >= 12
      && buffer.toString('ascii', 0, 4) === 'RIFF'
      && buffer.toString('ascii', 8, 12) === 'WEBP';
    return ok ? { ok: true, error: null } : { ok: false, error: 'Invalid WebP signature' };
  }
  return { ok: false, error: 'Unsupported image type' };
}

function findExif(buffer) {
  if (!hasSignature(buffer, [0xff, 0xd8])) return null;
  let offset = 2;
  while (offset + 4 <= buffer.length) {
    if (buffer[offset] !== 0xff) return null;
    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const length = buffer.readUInt16BE(offset + 2);
    if (length < 2 || offset + 2 + length > buffer.length) return null;
    if (marker === 0xe1) {
      const payload = buffer.subarray(offset + 4, offset + 2 + length);
      if (payload.length >= 6 && payload.toString('latin1', 0, 6) === 'Exif\0\0') {
        return { tiff: payload.subarray(6), base: 0 };
      }
    }
    if (marker === 0xda) return null;
    offset += 2 + length;
  }
  return null;
}

function reader(tiff, littleEndian) {
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const u16 = (offset) => (offset >= 0 && offset + 2 <= view.byteLength ? view.getUint16(offset, littleEndian) : null);
  const u32 = (offset) => (offset >= 0 && offset + 4 <= view.byteLength ? view.getUint32(offset, littleEndian) : null);
  const i32 = (offset) => (offset >= 0 && offset + 4 <= view.byteLength ? view.getInt32(offset, littleEndian) : null);
  return { view, u16, u32, i32 };
}

function typeSize(type) {
  return { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 }[type] || 0;
}

function readTag(tiff, r, entry) {
  const type = r.u16(entry + 2);
  const count = r.u32(entry + 4);
  const size = typeSize(type);
  if (!size || !count || count > 100000) return null;
  const total = size * count;
  let offset = entry + 8;
  if (total > 4) {
    const pointer = r.u32(entry + 8);
    if (pointer == null || pointer + total > r.view.byteLength) return null;
    offset = pointer;
  }
  if (offset + total > r.view.byteLength) return null;
  if (type === 2) {
    const bytes = [];
    for (let i = 0; i < count; i++) bytes.push(r.view.getUint8(offset + i));
    return String.fromCharCode(...bytes).replace(/\0+$/, '').trim();
  }
  if (type === 3 && count === 1) return r.u16(offset);
  if ((type === 4 || type === 9) && count === 1) return type === 4 ? r.u32(offset) : r.i32(offset);
  if (type === 5 || type === 10) {
    const values = [];
    for (let i = 0; i < Math.min(count, 3); i++) {
      const numerator = type === 5 ? r.u32(offset + i * 8) : r.i32(offset + i * 8);
      const denominator = type === 5 ? r.u32(offset + i * 8 + 4) : r.i32(offset + i * 8 + 4);
      values.push(numerator == null || denominator == null || denominator === 0 ? 0 : numerator / denominator);
    }
    return values;
  }
  return null;
}

function readIfd(tiff, r, ifdOffset) {
  const tags = new Map();
  if (ifdOffset == null || ifdOffset + 2 > r.view.byteLength) return tags;
  const count = r.u16(ifdOffset);
  if (count == null) return tags;
  for (let i = 0; i < count; i++) {
    const entry = ifdOffset + 2 + i * 12;
    if (entry + 12 > r.view.byteLength) break;
    const tag = r.u16(entry);
    if (tag == null) continue;
    tags.set(tag, readTag(tiff, r, entry));
  }
  return tags;
}

function formatDate(value) {
  const match = typeof value === 'string' && value.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (!match) return null;
  return `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}`;
}

function signedDegrees(values, ref) {
  if (!Array.isArray(values) || values.length < 3) return null;
  const degrees = values[0] + values[1] / 60 + values[2] / 3600;
  if (!Number.isFinite(degrees)) return null;
  const sign = String(ref || '').toUpperCase().startsWith('S') || String(ref || '').toUpperCase().startsWith('W') ? -1 : 1;
  return Math.round(sign * degrees * 1e7) / 1e7;
}

export function extractImageMetadata(buffer, mimeType) {
  try {
    const mime = normalizeMime(mimeType);
    if (mime !== 'image/jpeg' && mime !== 'image/jpg') return emptyMetadata();
    const exif = findExif(buffer);
    if (!exif || exif.tiff.length < 8) return emptyMetadata();
    const header = exif.tiff.toString('latin1', 0, 2);
    if (header !== 'II' && header !== 'MM') return emptyMetadata();
    const r = reader(exif.tiff, header === 'II');
    if (r.u16(2) !== 42) return emptyMetadata();
    const ifd0Offset = r.u32(4);
    const ifd0 = readIfd(exif.tiff, r, ifd0Offset);
    if (!ifd0.size) return emptyMetadata();
    const exifIfd = readIfd(exif.tiff, r, Number(ifd0.get(0x8769)) || null);
    const gpsIfd = readIfd(exif.tiff, r, Number(ifd0.get(0x8825)) || null);
    const date = formatDate(exifIfd.get(0x9003)) || formatDate(exifIfd.get(0x9004));
    const latitude = signedDegrees(gpsIfd.get(2), gpsIfd.get(1));
    const longitude = signedDegrees(gpsIfd.get(4), gpsIfd.get(3));
    const make = String(ifd0.get(0x010f) || '').trim();
    const model = String(ifd0.get(0x0110) || '').trim();
    const device = [make, model].filter(Boolean).join(' ').trim();
    const orientation = Number(ifd0.get(0x0112));
    const result = {
      metadata_available: !!(date || latitude != null || longitude != null || device || Number.isFinite(orientation)),
      photo_taken_at: date,
      exif_latitude: latitude,
      exif_longitude: longitude,
      exif_device: device || null,
      exif_orientation: Number.isFinite(orientation) ? orientation : null,
    };
    return result;
  } catch (error) {
    return emptyMetadata();
  }
}

export default extractImageMetadata;
