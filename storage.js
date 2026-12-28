/**
 * MBU Cloud Computing & Data Science Student Portal - Storage Engine
 *
 * Architecture:
 * - Local Persistent Store: IndexedDB ('MBU_CloudPortal_DB') for large PDFs, images, and records
 *   so data persists across page refreshes without hitting LocalStorage's 5MB limit.
 * - Optional Production Backend: Supabase Storage + PostgREST ('portal_records' table).
 *   When configured in Storage Settings, files upload to Supabase Storage and records sync to Postgres,
 *   with automatic local IndexedDB caching/fallback.
 */

(function (global) {
  'use strict';

  const DB_NAME = 'MBU_CloudPortal_DB';
  const DB_VERSION = 1;
  const STORE_RECORDS = 'records';
  const STORE_FILES = 'files';

  const LS_THEME_KEY = 'mbu_portal_theme';
  const LS_SUPABASE_KEY = 'mbu_portal_supabase_cfg';

  const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB
  const MAX_IMG_BYTES = 10 * 1024 * 1024; // 10 MB
  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_RECORDS)) {
          const recStore = db.createObjectStore(STORE_RECORDS, { keyPath: 'id' });
          recStore.createIndex('collection', 'collection', { unique: false });
          recStore.createIndex('parentId', 'parentId', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_FILES)) {
          db.createObjectStore(STORE_FILES, { keyPath: 'fileId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
    });
    return dbPromise;
  }

  function uid(prefix = 'id') {
    if (crypto && crypto.randomUUID) {
      return `${prefix}_${crypto.randomUUID()}`;
    }
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function validateFile(file, kind) {
    if (!file) throw new Error('No file selected.');
    if (kind === 'pdf') {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) throw new Error('Invalid file type. Please upload a PDF (.pdf) file.');
      if (file.size > MAX_PDF_BYTES) {
        throw new Error(`PDF exceeds the 25 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
      }
    } else if (kind === 'image') {
      const isImg = ALLOWED_IMAGE_TYPES.includes(file.type) || /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name);
      if (!isImg) throw new Error('Invalid image format. Use PNG, JPG, WEBP, GIF, or SVG.');
      if (file.size > MAX_IMG_BYTES) {
        throw new Error(`Image exceeds the 10 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
      }
    }
  }

  function getSupabaseConfig() {
    try {
      const raw = localStorage.getItem(LS_SUPABASE_KEY);
      if (!raw) return null;
      const cfg = JSON.parse(raw);
      if (cfg && cfg.url && cfg.anonKey && cfg.bucket) return cfg;
      return null;
    } catch {
      return null;
    }
  }

  function saveSupabaseConfig(cfg) {
    if (!cfg || !cfg.url || !cfg.anonKey) {
      localStorage.removeItem(LS_SUPABASE_KEY);
      return;
    }
    localStorage.setItem(LS_SUPABASE_KEY, JSON.stringify({
      url: cfg.url.replace(/\/+$/, ''),
      anonKey: cfg.anonKey.trim(),
      bucket: (cfg.bucket || 'mbu-portal-files').trim()
    }));
  }

  async function uploadToSupabaseIfConfigured(fileId, file) {
    const cfg = getSupabaseConfig();
    if (!cfg) return null;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectPath = `${fileId}_${safeName}`;
    const uploadUrl = `${cfg.url}/storage/v1/object/${cfg.bucket}/${objectPath}`;
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cfg.anonKey}`,
        apikey: cfg.anonKey,
        'Content-Type': file.type || 'application/octet-stream',
        'x-upsert': 'true'
      },
      body: file
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Supabase upload failed: ${res.status} ${errText}`);
    }
    return {
      path: objectPath,
      publicUrl: `${cfg.url}/storage/v1/object/public/${cfg.bucket}/${objectPath}`
    };
  }

  async function syncRecordToSupabaseIfConfigured(record) {
    const cfg = getSupabaseConfig();
    if (!cfg) return;
    try {
      await fetch(`${cfg.url}/rest/v1/portal_records`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.anonKey}`,
          apikey: cfg.anonKey,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        },
        body: JSON.stringify({
          id: record.id,
          collection: record.collection,
          parent_id: record.parentId || null,
          payload: record.data || {},
          file_path: record.fileMeta ? record.fileMeta.remotePath || null : null,
          file_url: record.fileMeta ? record.fileMeta.remoteUrl || null : null,
          file_name: record.fileMeta ? record.fileMeta.name : null,
          file_size: record.fileMeta ? record.fileMeta.size : null,
          mime_type: record.fileMeta ? record.fileMeta.type : null,
          updated_at: new Date().toISOString()
        })
      });
    } catch (err) {
      console.warn('Supabase metadata sync skipped (saved locally in IndexedDB):', err);
    }
  }

  async function deleteRecordFromSupabaseIfConfigured(id) {
    const cfg = getSupabaseConfig();
    if (!cfg) return;
    try {
      await fetch(`${cfg.url}/rest/v1/portal_records?id=eq.${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${cfg.anonKey}`,
          apikey: cfg.anonKey
        }
      });
    } catch (err) {
      console.warn('Supabase delete sync skipped:', err);
    }
  }

  // Save binary file into IndexedDB (+ optional Supabase Storage)
  async function saveFile(file, kind) {
    validateFile(file, kind);
    const fileId = uid('file');
    let remote = null;
    if (getSupabaseConfig()) {
      remote = await uploadToSupabaseIfConfigured(fileId, file);
    }

    const db = await openDB();
    const arrayBuffer = await file.arrayBuffer();
    const fileEntry = {
      fileId,
      name: file.name,
      type: file.type || (kind === 'pdf' ? 'application/pdf' : 'image/png'),
      size: file.size,
      data: arrayBuffer,
      remotePath: remote ? remote.path : null,
      remoteUrl: remote ? remote.publicUrl : null,
      createdAt: Date.now()
    };

    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FILES, 'readwrite');
      tx.objectStore(STORE_FILES).put(fileEntry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    return {
      fileId,
      name: fileEntry.name,
      type: fileEntry.type,
      size: fileEntry.size,
      remotePath: fileEntry.remotePath,
      remoteUrl: fileEntry.remoteUrl
    };
  }

  async function getFileBlobUrl(fileId) {
    if (!fileId) return null;
    const db = await openDB();
    const entry = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FILES, 'readonly');
      const req = tx.objectStore(STORE_FILES).get(fileId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (!entry) return null;
    if (entry.data) {
      const blob = new Blob([entry.data], { type: entry.type || 'application/octet-stream' });
      return URL.createObjectURL(blob);
    }
    return entry.remoteUrl || null;
  }

  async function deleteFile(fileId) {
    if (!fileId) return;
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FILES, 'readwrite');
      tx.objectStore(STORE_FILES).delete(fileId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function putRecord(collection, record) {
    const db = await openDB();
    const full = {
      id: record.id || uid(collection),
      collection,
      parentId: record.parentId || null,
      data: record.data || {},
      fileMeta: record.fileMeta || null,
      createdAt: record.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_RECORDS, 'readwrite');
      tx.objectStore(STORE_RECORDS).put(full);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    await syncRecordToSupabaseIfConfigured(full);
    return full;
  }

  async function getRecord(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_RECORDS, 'readonly');
      const req = tx.objectStore(STORE_RECORDS).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function listRecords(collection, parentId = null) {
    const db = await openDB();
    const all = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_RECORDS, 'readonly');
      const idx = tx.objectStore(STORE_RECORDS).index('collection');
      const req = idx.getAll(collection);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    const filtered = parentId ? all.filter((r) => r.parentId === parentId) : all;
    return filtered.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  }

  async function deleteRecord(id) {
    const existing = await getRecord(id);
    if (existing && existing.fileMeta && existing.fileMeta.fileId) {
      await deleteFile(existing.fileMeta.fileId);
    }
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_RECORDS, 'readwrite');
      tx.objectStore(STORE_RECORDS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    await deleteRecordFromSupabaseIfConfigured(id);
  }

  function getTheme() {
    return localStorage.getItem(LS_THEME_KEY) || 'dark';
  }

  function setTheme(theme) {
    localStorage.setItem(LS_THEME_KEY, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  global.PortalStorage = {
    uid,
    saveFile,
    getFileBlobUrl,
    deleteFile,
    putRecord,
    getRecord,
    listRecords,
    deleteRecord,
    getTheme,
    setTheme,
    getSupabaseConfig,
    saveSupabaseConfig
  };
})(window);
