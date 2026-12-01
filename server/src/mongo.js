import mongoose from 'mongoose';
import dotenv from 'dotenv';
import dns from 'node:dns';

dotenv.config();

// On Windows, local ISPs sometimes refuse SRV queries; on Linux/cloud (Render) use native DNS
if (process.platform === 'win32') {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
  } catch {
    // Ignore in environments where setting DNS servers is restricted
  }
}

let isConnected = false;
let connectionPromise = null;

// User schema for MongoDB Atlas (Central Auth & User Identity)
const UserSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // DevBrain user ID format: 'user-...'
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true },
    institution: { type: String, default: '' },
    role: { type: String, default: 'Learner' },
    grade_or_level: { type: String, default: 'General' },
    college: { type: String, default: '' },
    branch: { type: String, default: '' },
    semester: { type: Number, default: 1 },
    trial_ends_at: { type: Date, default: () => new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) },
    subscription_tier: { type: String, default: 'free_trial' }, // 'free_trial' | 'student_pro' | 'researcher_pro' | 'lifetime'
    subscription_status: { type: String, default: 'trialing' }, // 'trialing' | 'active' | 'expired' | 'cancelled'
    subscription_expires_at: { type: Date, default: null },
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

export const MongoUser = mongoose.models.User || mongoose.model('User', UserSchema);

// Subject schema for MongoDB Atlas (Persistent Notebooks/Subjects across redeploys)
const SubjectSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    user_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    code: { type: String, default: '' },
    category: { type: String, default: 'General' },
    icon: { type: String, default: 'BookOpen' },
    color: { type: String, default: '#38bdf8' },
    description: { type: String, default: '' },
    created_at: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);
export const MongoSubject = mongoose.models.Subject || mongoose.model('Subject', SubjectSchema);

// Note schema for MongoDB Atlas (Persistent Notes & Attachments metadata across redeploys)
const NoteSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    user_id: { type: String, required: true, index: true },
    subject_id: { type: String, default: null },
    title: { type: String, required: true },
    content: { type: String, default: '' },
    summary: { type: String, default: '' },
    tags: { type: String, default: '[]' },
    difficulty: { type: String, default: 'Intermediate' },
    status: { type: String, default: 'Draft' },
    starred: { type: Number, default: 0 },
    pinned: { type: Number, default: 0 },
    is_public: { type: Number, default: 0 },
    share_id: { type: String, default: null },
    attachments: { type: String, default: '[]' },
    code_snippets: { type: String, default: '[]' },
    resource_links: { type: String, default: '[]' },
    flashcards: { type: String, default: '[]' },
    created_at: { type: String, default: () => new Date().toISOString() },
    updated_at: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);
export const MongoNote = mongoose.models.Note || mongoose.model('Note', NoteSchema);

// Settings schema for MongoDB Atlas
const SettingSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // `${user_id}:${key}`
    user_id: { type: String, required: true, index: true },
    key: { type: String, required: true },
    value: { type: String, default: '' },
  },
  { versionKey: false }
);
export const MongoSetting = mongoose.models.Setting || mongoose.model('Setting', SettingSchema);

// File binary schema for MongoDB Atlas (Persistent Document/Photo fallback if Supabase unavailable)
const FileSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    user_id: { type: String, default: '' },
    original_name: { type: String, required: true },
    mime_type: { type: String, default: 'application/octet-stream' },
    size: { type: Number, default: 0 },
    data: { type: Buffer, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);
export const MongoFile = mongoose.models.UploadedFile || mongoose.model('UploadedFile', FileSchema);

// Reminder schema for MongoDB Atlas (Persistent Study Reminders across redeploys)
const ReminderSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    user_id: { type: String, required: true, index: true },
    note_id: { type: String, default: null },
    title: { type: String, required: true },
    message: { type: String, default: '' },
    remind_at: { type: String, required: true },
    is_completed: { type: Number, default: 0 },
    notified: { type: Number, default: 0 },
    created_at: { type: String, default: () => new Date().toISOString() },
  },
  { versionKey: false }
);
export const MongoReminder = mongoose.models.Reminder || mongoose.model('Reminder', ReminderSchema);

/**
 * Clean and normalize MongoDB URI (removing angle brackets if accidentally left in password)
 */
export function formatMongoUri(rawUri) {
  if (!rawUri) return '';
  let uri = rawUri.trim().replace(/^["']|["']$/g, '');
  const match = uri.match(/^mongodb(\+srv)?:\/\/([^:]+):<([^>]+)>@(.*)$/);
  if (match) {
    const proto = match[1] || '';
    const user = match[2];
    const pass = match[3];
    const rest = match[4];
    uri = `mongodb${proto}://${user}:${encodeURIComponent(pass)}@${rest}`;
  }
  uri = uri.replace(/(\.mongodb\.net)\/\/+/, '$1/');
  return uri;
}

/**
 * Sync all SQLite users into MongoDB Atlas to ensure no existing accounts are lost
 */
export async function syncUsersFromSQLiteToMongo(sqliteDb) {
  if (!sqliteDb || !isMongoConnected()) return;
  try {
    const rows = sqliteDb.prepare('SELECT * FROM users').all();
    if (!rows || rows.length === 0) return;

    let syncedCount = 0;
    for (const u of rows) {
      const existing = await MongoUser.findById(u.id).lean();
      if (!existing) {
        await MongoUser.updateOne(
          { _id: u.id },
          {
            $set: {
              _id: u.id,
              name: u.name,
              email: u.email.toLowerCase().trim(),
              password: u.password,
              institution: u.institution || u.college || '',
              role: u.role || 'Learner',
              grade_or_level: u.grade_or_level || u.branch || 'General',
              college: u.college || '',
              branch: u.branch || '',
              semester: u.semester || 1,
              trial_ends_at: u.trial_ends_at ? new Date(u.trial_ends_at) : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
              subscription_tier: u.subscription_tier || 'free_trial',
              subscription_status: u.subscription_status || 'trialing',
              subscription_expires_at: u.subscription_expires_at ? new Date(u.subscription_expires_at) : null,
              created_at: u.created_at ? new Date(u.created_at) : new Date(),
            },
          },
          { upsert: true }
        );
        syncedCount++;
      }
    }
      if (syncedCount > 0) {
      console.log(`☁️ [MongoDB Atlas] Synced ${syncedCount} existing user account(s) into MongoDB.`);
    }
  } catch (err) {
    console.warn('⚠️ [MongoDB Atlas] Sync from SQLite notice:', err.message);
  }
}

/**
 * Restore all cloud Users, Subjects, Notes, and Settings from MongoDB Atlas into local SQLite on boot
 * (Prevents data loss & logouts when ephemeral containers like Render redeploy)
 */
export async function syncAllFromMongoToSQLite(sqliteDb) {
  if (!sqliteDb || !isMongoConnected()) return;
  try {
    // 1. Restore Users
    const mongoUsers = await MongoUser.find({}).lean();
    const insertUser = sqliteDb.prepare(`
      INSERT OR REPLACE INTO users (id, name, email, password, institution, role, grade_or_level, created_at, trial_ends_at, subscription_tier, subscription_status, subscription_expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const u of mongoUsers) {
      try {
        insertUser.run(
          u._id,
          u.name,
          u.email.toLowerCase().trim(),
          u.password,
          u.institution || u.college || '',
          u.role || 'Learner',
          u.grade_or_level || u.branch || 'General',
          u.created_at ? new Date(u.created_at).toISOString() : new Date().toISOString(),
          u.trial_ends_at ? new Date(u.trial_ends_at).toISOString() : null,
          u.subscription_tier || 'free_trial',
          u.subscription_status || 'trialing',
          u.subscription_expires_at ? new Date(u.subscription_expires_at).toISOString() : null
        );
      } catch {}
    }

    // 2. Restore Subjects
    const mongoSubjects = await MongoSubject.find({}).lean();
    const insertSub = sqliteDb.prepare(`
      INSERT OR REPLACE INTO subjects (id, user_id, name, code, category, icon, color, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of mongoSubjects) {
      try {
        insertSub.run(
          s._id,
          s.user_id,
          s.name,
          s.code || '',
          s.category || 'General',
          s.icon || 'BookOpen',
          s.color || '#38bdf8',
          s.description || '',
          s.created_at || new Date().toISOString()
        );
      } catch {}
    }

    // 3. Restore Notes
    const mongoNotes = await MongoNote.find({}).lean();
    const insertNote = sqliteDb.prepare(`
      INSERT OR REPLACE INTO notes (id, user_id, subject_id, title, content, summary, tags, difficulty, status, starred, pinned, is_public, share_id, attachments, code_snippets, resource_links, flashcards, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const n of mongoNotes) {
      try {
        insertNote.run(
          n._id,
          n.user_id,
          n.subject_id || null,
          n.title,
          n.content || '',
          n.summary || '',
          n.tags || '[]',
          n.difficulty || 'Intermediate',
          n.status || 'Draft',
          n.starred ? 1 : 0,
          n.pinned ? 1 : 0,
          n.is_public ? 1 : 0,
          n.share_id || null,
          n.attachments || '[]',
          n.code_snippets || '[]',
          n.resource_links || '[]',
          n.flashcards || '[]',
          n.created_at || new Date().toISOString(),
          n.updated_at || new Date().toISOString()
        );
      } catch {}
    }

    // 4. Restore Settings
    const mongoSettings = await MongoSetting.find({}).lean();
    const insertSetting = sqliteDb.prepare(`
      INSERT OR REPLACE INTO settings (user_id, key, value)
      VALUES (?, ?, ?)
    `);
    for (const st of mongoSettings) {
      try {
        insertSetting.run(st.user_id, st.key, st.value || '');
      } catch {}
    }

    // 4b. Restore Reminders
    const mongoReminders = await MongoReminder.find({}).lean();
    const insertRem = sqliteDb.prepare(`
      INSERT OR REPLACE INTO reminders (id, user_id, note_id, title, message, remind_at, is_completed, notified, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const r of mongoReminders) {
      try {
        insertRem.run(
          r._id,
          r.user_id,
          r.note_id || null,
          r.title,
          r.message || '',
          r.remind_at,
          r.is_completed ? 1 : 0,
          r.notified ? 1 : 0,
          r.created_at || new Date().toISOString()
        );
      } catch {}
    }

    // 5. Push any local-only SQLite subjects/notes up to MongoDB Atlas
    const localSubs = sqliteDb.prepare('SELECT * FROM subjects').all();
    for (const ls of localSubs) {
      const exists = mongoSubjects.some((ms) => ms._id === ls.id);
      if (!exists) {
        await MongoSubject.updateOne({ _id: ls.id }, { $set: { ...ls, _id: ls.id } }, { upsert: true });
      }
    }
    const localNotes = sqliteDb.prepare('SELECT * FROM notes').all();
    for (const ln of localNotes) {
      const exists = mongoNotes.some((mn) => mn._id === ln.id);
      if (!exists) {
        await MongoNote.updateOne({ _id: ln.id }, { $set: { ...ln, _id: ln.id } }, { upsert: true });
      }
    }

    console.log(
      `☁️ [MongoDB Atlas] Restored ${mongoUsers.length} user(s), ${mongoSubjects.length} subject(s), ${mongoNotes.length} note(s) into runtime.`
    );
  } catch (err) {
    console.warn('⚠️ [MongoDB Atlas] Restore to SQLite notice:', err.message);
  }
}

/**
 * Initialize connection to MongoDB Atlas
 */
export async function initMongo(sqliteDb = null) {
  if (isConnected && mongoose.connection.readyState === 1) {
    return true;
  }
  if (connectionPromise) {
    return connectionPromise;
  }

  const rawUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!rawUri) {
    console.log('[Database] MONGODB_URI not set. Running in local SQLite mode.');
    return false;
  }

  const cleanUri = formatMongoUri(rawUri);

  connectionPromise = (async () => {
    try {
      console.log('[Database] Connecting to MongoDB Atlas for Authentication & Authorization...');
      await mongoose.connect(cleanUri, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
      });
      isConnected = true;
      console.log('✅ [Database] Successfully connected to MongoDB Atlas! Users & Auth stored in MongoDB.');

      // Sync existing accounts & restore cloud subjects/notes/settings if sqliteDb provided
      if (sqliteDb) {
        await syncUsersFromSQLiteToMongo(sqliteDb);
        await syncAllFromMongoToSQLite(sqliteDb);
      }

      return true;
    } catch (err) {
      isConnected = false;
      console.warn('⚠️ [Database] MongoDB Atlas connection failed:', err.message);
      return false;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
}

export function isMongoConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}
