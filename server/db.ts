import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { MongoClient, type Db } from 'mongodb';
import type {
  CustomEnquiryRecord,
  FeedbackRecord,
  InvitationRecord,
  OrderRecord,
  RatingRecord,
  RsvpRecord,
  SiteContentConfig,
  TemplateConfig,
  UserProfile,
} from '../src/types/index.ts';
import {
  INITIAL_SITE_CONTENT,
  TEMPLATES_SEED,
  buildDemoContent,
  isFreeTemplateSlug,
} from '../src/config/templates.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface StoredSession {
  id: string;
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

interface LocalDatabaseShape {
  users: StoredUser[];
  sessions: StoredSession[];
  templates: TemplateConfig[];
  invitations: InvitationRecord[];
  rsvps: RsvpRecord[];
  orders: OrderRecord[];
  enquiries: CustomEnquiryRecord[];
  ratings: RatingRecord[];
  feedback: FeedbackRecord[];
  siteContent: SiteContentConfig;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LOCAL_DB_PATH = path.resolve(DATA_DIR, 'omtecho-db.json');

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let initPromise: Promise<void> | null = null;
let useMongo = false;

function buildInitialSeed(): LocalDatabaseShape {
  const now = new Date().toISOString();
  const sampleTemplate = TEMPLATES_SEED[0];
  const sampleContent = buildDemoContent(sampleTemplate.slug);

  const sampleInvitation: InvitationRecord = {
    id: 'inv-sample-madhavan-priya',
    userId: 'system-studio',
    templateId: sampleTemplate.id,
    templateSlug: sampleTemplate.slug,
    slug: 'madhavan-priya',
    language: 'en',
    status: 'published',
    isPaid: true,
    packageTier: 'premium',
    content: sampleContent,
    theme: {
      backgroundColor: sampleTemplate.palette.background,
      textColor: sampleTemplate.palette.text,
      accentColor: sampleTemplate.palette.accent,
      headingFont: sampleTemplate.headingFont,
      bodyFont: sampleTemplate.bodyFont,
    },
    views: 128,
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
  };

  const sampleRsvps: RsvpRecord[] = [
    {
      id: 'rsvp-seed-1',
      invitationId: sampleInvitation.id,
      invitationSlug: sampleInvitation.slug,
      guestName: 'Aravind & Meera Subramanian',
      attendanceStatus: 'attending',
      guestCount: 4,
      eventResponses: { 'ev-1': true, 'ev-2': true, 'ev-3': true },
      dietaryPreferences: 'Vegetarian',
      message: 'Wishing Madhavan and Priya a lifetime of laughter, harmony, and blessings.',
      wishApproved: true,
      createdAt: now,
    },
    {
      id: 'rsvp-seed-2',
      invitationId: sampleInvitation.id,
      invitationSlug: sampleInvitation.slug,
      guestName: 'Dr. Lakshmi Narayanan',
      attendanceStatus: 'attending',
      guestCount: 2,
      eventResponses: { 'ev-1': false, 'ev-2': true, 'ev-3': true },
      dietaryPreferences: 'Vegetarian',
      message: 'Looking forward to celebrating this auspicious morning with both families.',
      wishApproved: true,
      createdAt: now,
    },
  ];

  return {
    users: [],
    sessions: [],
    templates: TEMPLATES_SEED.map((t) => ({ ...t })),
    invitations: [sampleInvitation],
    rsvps: sampleRsvps,
    orders: [],
    enquiries: [],
    ratings: [],
    feedback: [],
    siteContent: structuredClone(INITIAL_SITE_CONTENT),
  };
}

function readLocalDb(): LocalDatabaseShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const seed = buildInitialSeed();
    writeLocalDb(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(LOCAL_DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDatabaseShape>;
    return {
      users: parsed.users || [],
      sessions: parsed.sessions || [],
      templates: parsed.templates && parsed.templates.length > 0 ? parsed.templates : TEMPLATES_SEED,
      invitations: parsed.invitations || [],
      rsvps: parsed.rsvps || [],
      orders: parsed.orders || [],
      enquiries: parsed.enquiries || [],
      ratings: parsed.ratings || [],
      feedback: parsed.feedback || [],
      siteContent: parsed.siteContent || structuredClone(INITIAL_SITE_CONTENT),
    };
  } catch {
    const seed = buildInitialSeed();
    writeLocalDb(seed);
    return seed;
  }
}

function writeLocalDb(db: LocalDatabaseShape): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${LOCAL_DB_PATH}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, LOCAL_DB_PATH);
}

export async function ensureDbReady(): Promise<void> {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const uri = process.env.MONGODB_URI?.trim();
    const dbName = process.env.MONGODB_DB_NAME?.trim() || 'omtecho_wedding_cards';

    if (uri) {
      try {
        mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
        await mongoClient.connect();
        mongoDb = mongoClient.db(dbName);
        useMongo = true;

        await Promise.all([
          mongoDb.collection('users').createIndex({ email: 1 }, { unique: true }),
          mongoDb.collection('users').createIndex({ id: 1 }, { unique: true }),
          mongoDb.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
          mongoDb.collection('templates').createIndex({ slug: 1 }, { unique: true }),
          mongoDb.collection('invitations').createIndex({ slug: 1 }, { unique: true }),
          mongoDb.collection('invitations').createIndex({ userId: 1 }),
          mongoDb.collection('rsvps').createIndex({ invitationId: 1 }),
          mongoDb.collection('orders').createIndex({ userId: 1 }),
          mongoDb.collection('orders').createIndex({ gatewayOrderId: 1 }),
        ]);

        const existingIds = new Set(
          (await mongoDb.collection<TemplateConfig>('templates').find({}, { projection: { id: 1, _id: 0 } }).toArray()).map((t) => t.id)
        );
        const missing = TEMPLATES_SEED.filter((t) => !existingIds.has(t.id));
        if (existingIds.size === 0) {
          const seed = buildInitialSeed();
          await mongoDb.collection<TemplateConfig>('templates').insertMany(seed.templates);
          await mongoDb.collection<InvitationRecord>('invitations').insertMany(seed.invitations);
          await mongoDb.collection<RsvpRecord>('rsvps').insertMany(seed.rsvps);
          await mongoDb.collection('site_content').updateOne(
            { _id: 'primary' as unknown as never },
            { $set: { content: seed.siteContent } },
            { upsert: true }
          );
        } else if (missing.length > 0) {
          await mongoDb.collection<TemplateConfig>('templates').insertMany(missing.map((t) => ({ ...t })));
        }
        await mongoDb.collection<TemplateConfig>('templates').updateMany(
          { slug: { $in: TEMPLATES_SEED.filter((t) => isFreeTemplateSlug(t.slug)).map((t) => t.slug) }, price: { $ne: 0 } },
          { $set: { price: 0 } }
        );
        return;
      } catch (err) {
        console.error('MongoDB connection unavailable; falling back to local document store:', err instanceof Error ? err.message : 'unknown error');
        useMongo = false;
      }
    }

    // Initialize local JSON document store when MONGODB_URI is unset and backfill any newly added templates
    const localDb = readLocalDb();
    const localIds = new Set(localDb.templates.map((t) => t.id));
    const missingLocal = TEMPLATES_SEED.filter((t) => !localIds.has(t.id));
    let localDirty = false;
    if (missingLocal.length > 0) {
      localDb.templates = [...localDb.templates, ...missingLocal.map((t) => ({ ...t }))];
      localDb.siteContent = {
        ...localDb.siteContent,
        heroSubtitle: INITIAL_SITE_CONTENT.heroSubtitle,
      };
      localDirty = true;
    }
    localDb.templates = localDb.templates.map((t) => {
      if (isFreeTemplateSlug(t.slug) && t.price !== 0) {
        localDirty = true;
        return { ...t, price: 0 };
      }
      return t;
    });
    if (localDirty) {
      writeLocalDb(localDb);
    }
  })();

  return initPromise;
}

export function getDatabaseEngine(): 'mongodb' | 'local' {
  return useMongo ? 'mongodb' : 'local';
}

export function toPublicUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

// ---------- USERS ----------
export async function listUsers(): Promise<StoredUser[]> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<StoredUser>('users').find({}, { projection: { _id: 0 } }).toArray();
  }
  return readLocalDb().users;
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  await ensureDbReady();
  const normalized = email.trim().toLowerCase();
  if (useMongo && mongoDb) {
    return mongoDb.collection<StoredUser>('users').findOne({ email: normalized }, { projection: { _id: 0 } });
  }
  return readLocalDb().users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<StoredUser>('users').findOne({ id }, { projection: { _id: 0 } });
  }
  return readLocalDb().users.find((u) => u.id === id) || null;
}

export async function createUser(user: StoredUser): Promise<StoredUser> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<StoredUser>('users').insertOne({ ...user });
    return user;
  }
  const db = readLocalDb();
  db.users.push(user);
  writeLocalDb(db);
  return user;
}

export async function updateUser(id: string, patch: Partial<StoredUser>): Promise<StoredUser | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<StoredUser>('users').updateOne({ id }, { $set: patch });
    return findUserById(id);
  }
  const db = readLocalDb();
  const idx = db.users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  db.users[idx] = { ...db.users[idx], ...patch };
  writeLocalDb(db);
  return db.users[idx];
}

export async function hasAnyAdmin(): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const count = await mongoDb.collection('users').countDocuments({ role: 'admin' });
    return count > 0;
  }
  return readLocalDb().users.some((u) => u.role === 'admin');
}

// ---------- SESSIONS ----------
export async function createSession(session: StoredSession): Promise<void> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<StoredSession>('sessions').insertOne({ ...session });
    return;
  }
  const db = readLocalDb();
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
  db.sessions.push(session);
  writeLocalDb(db);
}

export async function findSessionByTokenHash(tokenHash: string): Promise<StoredSession | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<StoredSession>('sessions').findOne({ tokenHash }, { projection: { _id: 0 } });
  }
  return readLocalDb().sessions.find((s) => s.tokenHash === tokenHash) || null;
}

export async function deleteSessionByTokenHash(tokenHash: string): Promise<void> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection('sessions').deleteOne({ tokenHash });
    return;
  }
  const db = readLocalDb();
  db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
  writeLocalDb(db);
}

// ---------- TEMPLATES ----------
export async function listTemplates(includeInactive = false): Promise<TemplateConfig[]> {
  await ensureDbReady();
  let items: TemplateConfig[];
  if (useMongo && mongoDb) {
    const filter = includeInactive ? {} : { isActive: true };
    items = await mongoDb.collection<TemplateConfig>('templates').find(filter, { projection: { _id: 0 } }).toArray();
  } else {
    items = readLocalDb().templates;
    if (!includeInactive) {
      items = items.filter((t) => t.isActive);
    }
  }
  return items.sort((a, b) => a.number.localeCompare(b.number));
}

export async function findTemplateBySlug(slug: string): Promise<TemplateConfig | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<TemplateConfig>('templates').findOne({ slug }, { projection: { _id: 0 } });
  }
  return readLocalDb().templates.find((t) => t.slug === slug) || null;
}

export async function upsertTemplate(tpl: TemplateConfig): Promise<TemplateConfig> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<TemplateConfig>('templates').updateOne(
      { id: tpl.id },
      { $set: tpl },
      { upsert: true }
    );
    return tpl;
  }
  const db = readLocalDb();
  const idx = db.templates.findIndex((t) => t.id === tpl.id);
  if (idx === -1) db.templates.push(tpl);
  else db.templates[idx] = tpl;
  writeLocalDb(db);
  return tpl;
}

export async function deleteTemplateById(id: string): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const res = await mongoDb.collection('templates').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readLocalDb();
  const before = db.templates.length;
  db.templates = db.templates.filter((t) => t.id !== id);
  writeLocalDb(db);
  return db.templates.length < before;
}

// ---------- INVITATIONS ----------
export async function listInvitations(filter?: { userId?: string }): Promise<InvitationRecord[]> {
  await ensureDbReady();
  let items: InvitationRecord[];
  if (useMongo && mongoDb) {
    const query = filter?.userId ? { userId: filter.userId } : {};
    items = await mongoDb.collection<InvitationRecord>('invitations').find(query, { projection: { _id: 0 } }).toArray();
  } else {
    items = readLocalDb().invitations;
    if (filter?.userId) items = items.filter((i) => i.userId === filter.userId);
  }
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function findInvitationById(id: string): Promise<InvitationRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<InvitationRecord>('invitations').findOne({ id }, { projection: { _id: 0 } });
  }
  return readLocalDb().invitations.find((i) => i.id === id) || null;
}

export async function findInvitationBySlug(slug: string): Promise<InvitationRecord | null> {
  await ensureDbReady();
  const normalized = slug.trim().toLowerCase();
  if (useMongo && mongoDb) {
    return mongoDb.collection<InvitationRecord>('invitations').findOne({ slug: normalized }, { projection: { _id: 0 } });
  }
  return readLocalDb().invitations.find((i) => i.slug.toLowerCase() === normalized) || null;
}

export async function createInvitation(record: InvitationRecord): Promise<InvitationRecord> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<InvitationRecord>('invitations').insertOne({ ...record });
    return record;
  }
  const db = readLocalDb();
  db.invitations.push(record);
  writeLocalDb(db);
  return record;
}

export async function updateInvitation(id: string, patch: Partial<InvitationRecord>): Promise<InvitationRecord | null> {
  await ensureDbReady();
  const nextPatch = { ...patch, updatedAt: new Date().toISOString() };
  if (useMongo && mongoDb) {
    await mongoDb.collection<InvitationRecord>('invitations').updateOne({ id }, { $set: nextPatch });
    return findInvitationById(id);
  }
  const db = readLocalDb();
  const idx = db.invitations.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  db.invitations[idx] = { ...db.invitations[idx], ...nextPatch };
  writeLocalDb(db);
  return db.invitations[idx];
}

export async function incrementInvitationViews(id: string): Promise<void> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection('invitations').updateOne({ id }, { $inc: { views: 1 } });
    return;
  }
  const db = readLocalDb();
  const idx = db.invitations.findIndex((i) => i.id === id);
  if (idx !== -1) {
    db.invitations[idx].views = (db.invitations[idx].views || 0) + 1;
    writeLocalDb(db);
  }
}

export async function deleteInvitationById(id: string): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const res = await mongoDb.collection('invitations').deleteOne({ id });
    await mongoDb.collection('rsvps').deleteMany({ invitationId: id });
    return res.deletedCount > 0;
  }
  const db = readLocalDb();
  const before = db.invitations.length;
  db.invitations = db.invitations.filter((i) => i.id !== id);
  db.rsvps = db.rsvps.filter((r) => r.invitationId !== id);
  writeLocalDb(db);
  return db.invitations.length < before;
}

// ---------- RSVPS ----------
export async function listRsvps(filter?: { invitationId?: string }): Promise<RsvpRecord[]> {
  await ensureDbReady();
  let items: RsvpRecord[];
  if (useMongo && mongoDb) {
    const query = filter?.invitationId ? { invitationId: filter.invitationId } : {};
    items = await mongoDb.collection<RsvpRecord>('rsvps').find(query, { projection: { _id: 0 } }).toArray();
  } else {
    items = readLocalDb().rsvps;
    if (filter?.invitationId) items = items.filter((r) => r.invitationId === filter.invitationId);
  }
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRsvp(record: RsvpRecord): Promise<RsvpRecord> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<RsvpRecord>('rsvps').insertOne({ ...record });
    return record;
  }
  const db = readLocalDb();
  db.rsvps.push(record);
  writeLocalDb(db);
  return record;
}

export async function updateRsvp(id: string, patch: Partial<RsvpRecord>): Promise<RsvpRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<RsvpRecord>('rsvps').updateOne({ id }, { $set: patch });
    return mongoDb.collection<RsvpRecord>('rsvps').findOne({ id }, { projection: { _id: 0 } });
  }
  const db = readLocalDb();
  const idx = db.rsvps.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.rsvps[idx] = { ...db.rsvps[idx], ...patch };
  writeLocalDb(db);
  return db.rsvps[idx];
}

export async function deleteRsvpById(id: string): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const res = await mongoDb.collection('rsvps').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readLocalDb();
  const before = db.rsvps.length;
  db.rsvps = db.rsvps.filter((r) => r.id !== id);
  writeLocalDb(db);
  return db.rsvps.length < before;
}

// ---------- ORDERS ----------
export async function listOrders(filter?: { userId?: string }): Promise<OrderRecord[]> {
  await ensureDbReady();
  let items: OrderRecord[];
  if (useMongo && mongoDb) {
    const query = filter?.userId ? { userId: filter.userId } : {};
    items = await mongoDb.collection<OrderRecord>('orders').find(query, { projection: { _id: 0 } }).toArray();
  } else {
    items = readLocalDb().orders;
    if (filter?.userId) items = items.filter((o) => o.userId === filter.userId);
  }
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findOrderById(id: string): Promise<OrderRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<OrderRecord>('orders').findOne({ id }, { projection: { _id: 0 } });
  }
  return readLocalDb().orders.find((o) => o.id === id) || null;
}

export async function findOrderByGatewayOrderId(gatewayOrderId: string): Promise<OrderRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb.collection<OrderRecord>('orders').findOne({ gatewayOrderId }, { projection: { _id: 0 } });
  }
  return readLocalDb().orders.find((o) => o.gatewayOrderId === gatewayOrderId) || null;
}

export async function createOrder(order: OrderRecord): Promise<OrderRecord> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<OrderRecord>('orders').insertOne({ ...order });
    return order;
  }
  const db = readLocalDb();
  db.orders.push(order);
  writeLocalDb(db);
  return order;
}

export async function updateOrder(id: string, patch: Partial<OrderRecord>): Promise<OrderRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<OrderRecord>('orders').updateOne({ id }, { $set: patch });
    return findOrderById(id);
  }
  const db = readLocalDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  db.orders[idx] = { ...db.orders[idx], ...patch };
  writeLocalDb(db);
  return db.orders[idx];
}

// ---------- SITE CONTENT ----------
export async function getSiteContent(): Promise<SiteContentConfig> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const doc = await mongoDb
      .collection<{ _id: string; content: SiteContentConfig }>('site_content')
      .findOne({ _id: 'primary' });
    return doc?.content || structuredClone(INITIAL_SITE_CONTENT);
  }
  return readLocalDb().siteContent;
}

export async function saveSiteContent(content: SiteContentConfig): Promise<SiteContentConfig> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<{ _id: string; content: SiteContentConfig }>('site_content').updateOne(
      { _id: 'primary' },
      { $set: { content } },
      { upsert: true }
    );
    return content;
  }
  const db = readLocalDb();
  db.siteContent = content;
  writeLocalDb(db);
  return content;
}

// ---------- CUSTOM ENQUIRIES ----------
export async function listEnquiries(): Promise<CustomEnquiryRecord[]> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb
      .collection<CustomEnquiryRecord>('enquiries')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return [...readLocalDb().enquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createEnquiry(record: CustomEnquiryRecord): Promise<CustomEnquiryRecord> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<CustomEnquiryRecord>('enquiries').insertOne({ ...record });
    return record;
  }
  const db = readLocalDb();
  db.enquiries.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function updateEnquiry(
  id: string,
  patch: Partial<CustomEnquiryRecord>
): Promise<CustomEnquiryRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<CustomEnquiryRecord>('enquiries').updateOne({ id }, { $set: patch });
    return mongoDb
      .collection<CustomEnquiryRecord>('enquiries')
      .findOne({ id }, { projection: { _id: 0 } });
  }
  const db = readLocalDb();
  const idx = db.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  db.enquiries[idx] = { ...db.enquiries[idx], ...patch };
  writeLocalDb(db);
  return db.enquiries[idx];
}

export async function deleteEnquiryById(id: string): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const res = await mongoDb.collection<CustomEnquiryRecord>('enquiries').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readLocalDb();
  const before = db.enquiries.length;
  db.enquiries = db.enquiries.filter((e) => e.id !== id);
  if (db.enquiries.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ---------- RATINGS & REVIEWS ----------
export async function listRatings(): Promise<RatingRecord[]> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb
      .collection<RatingRecord>('ratings')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return [...readLocalDb().ratings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRating(record: RatingRecord): Promise<RatingRecord> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<RatingRecord>('ratings').insertOne({ ...record });
    return record;
  }
  const db = readLocalDb();
  db.ratings.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function deleteRatingById(id: string): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const res = await mongoDb.collection<RatingRecord>('ratings').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readLocalDb();
  const before = db.ratings.length;
  db.ratings = db.ratings.filter((r) => r.id !== id);
  if (db.ratings.length === before) return false;
  writeLocalDb(db);
  return true;
}

// ---------- CUSTOMER FEEDBACK ----------
export async function listFeedback(): Promise<FeedbackRecord[]> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    return mongoDb
      .collection<FeedbackRecord>('feedback')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return [...readLocalDb().feedback].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createFeedback(record: FeedbackRecord): Promise<FeedbackRecord> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<FeedbackRecord>('feedback').insertOne({ ...record });
    return record;
  }
  const db = readLocalDb();
  db.feedback.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function updateFeedback(
  id: string,
  patch: Partial<FeedbackRecord>
): Promise<FeedbackRecord | null> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    await mongoDb.collection<FeedbackRecord>('feedback').updateOne({ id }, { $set: patch });
    return mongoDb
      .collection<FeedbackRecord>('feedback')
      .findOne({ id }, { projection: { _id: 0 } });
  }
  const db = readLocalDb();
  const idx = db.feedback.findIndex((f) => f.id === id);
  if (idx === -1) return null;
  db.feedback[idx] = { ...db.feedback[idx], ...patch };
  writeLocalDb(db);
  return db.feedback[idx];
}

export async function deleteFeedbackById(id: string): Promise<boolean> {
  await ensureDbReady();
  if (useMongo && mongoDb) {
    const res = await mongoDb.collection<FeedbackRecord>('feedback').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const db = readLocalDb();
  const before = db.feedback.length;
  db.feedback = db.feedback.filter((f) => f.id !== id);
  if (db.feedback.length === before) return false;
  writeLocalDb(db);
  return true;
}



