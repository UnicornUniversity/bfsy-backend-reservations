import { existsSync, readFileSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';

export function seed(now = Date.now()) {
  const day = new Date(now);
  day.setUTCHours(10, 0, 0, 0);
  day.setUTCDate(day.getUTCDate() + 1);
  const topics = ['Project consultation', 'Code review', 'API design', 'Testing strategy'];
  const slots = Array.from({ length: 16 }, (_, i) => {
    const start = day.getTime() + Math.floor(i / 4) * 86400000 + (i % 4) * 1800000;
    return {
      id: `s${i + 1}`, title: topics[i % topics.length],
      startsAt: new Date(start).toISOString(), endsAt: new Date(start + 1800000).toISOString(),
      location: i % 2 ? 'Online' : 'Room 201'
    };
  });
  return { slots, bookings: [
    { id: 'b-alice', slotId: 's1', userId: 'alice', note: 'Architecture review', createdAt: new Date(now).toISOString() },
    { id: 'b-bob', slotId: 's2', userId: 'bob', note: '', createdAt: new Date(now).toISOString() },
    { id: 'b-viewer', slotId: 's3', userId: 'viewer', note: 'Read-only example', createdAt: new Date(now).toISOString() },
    { id: 'b-alice-2', slotId: 's9', userId: 'alice', note: 'Discuss component responsibilities and shared state.', createdAt: new Date(now).toISOString() },
    { id: 'b-bob-2', slotId: 's10', userId: 'bob', note: 'Review the handling of API errors.', createdAt: new Date(now).toISOString() },
    { id: 'b-viewer-2', slotId: 's11', userId: 'viewer', note: '', createdAt: new Date(now).toISOString() }
  ] };
}

export class DataStore {
  constructor({ storagePath, now = Date.now } = {}) {
    this.storagePath = storagePath;
    this.state = storagePath && existsSync(storagePath) ? JSON.parse(readFileSync(storagePath, 'utf8')) : seed(now());
  }
  replaceBookings(bookings) {
    const next = { ...this.state, bookings: structuredClone(bookings) };
    if (this.storagePath) {
      mkdirSync(dirname(this.storagePath), { recursive: true });
      writeFileSync(`${this.storagePath}.tmp`, JSON.stringify(next, null, 2));
      renameSync(`${this.storagePath}.tmp`, this.storagePath);
    }
    this.state = next;
  }
}
