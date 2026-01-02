import { Habit, Entry, UserStats, AppData } from '../types';
import { INITIAL_HABITS } from '../constants';

const LS_KEYS = {
  HABITS: 'bloom_habits_v2',
  ENTRIES: 'bloom_entries_v2',
  STATS: 'bloom_stats_v2',
};

// --- IndexedDB Wrapper for File Handle Persistence ---
const DB_NAME = 'bloom_fs_db';
const STORE_NAME = 'handles';

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const getFileHandle = async (): Promise<FileSystemFileHandle | undefined> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get('main_file');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const saveFileHandle = async (handle: FileSystemFileHandle): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.put(handle, 'main_file');
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

const clearFileHandle = async (): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const request = store.delete('main_file');
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

// --- Storage Service Implementation ---

let cachedHandle: FileSystemFileHandle | null = null;
let isUsingFileSystem = false;

export const StorageService = {
  // Initialize: Check if we have a file handle stored
  init: async () => {
    try {
      const handle = await getFileHandle();
      if (handle) {
        cachedHandle = handle;
        // We cannot verify permission automatically without user gesture in some browsers,
        // but we know we have a handle. We'll mark it as available.
        // The actual read will trigger the permission prompt if needed.
        isUsingFileSystem = true; 
        console.log("File handle restored from IDB");
      }
    } catch (e) {
      console.error("Failed to restore file handle", e);
    }
  },

  getMode: () => isUsingFileSystem ? 'filesystem' : 'localstorage',

  // Prompt user to pick a file to save/sync to
  connectToFileSystem: async (): Promise<boolean> => {
    try {
      // @ts-ignore - types for showSaveFilePicker might be missing in older TS
      const handle = await window.showSaveFilePicker({
        suggestedName: 'bloom-data.json',
        types: [{
          description: 'JSON Data',
          accept: { 'application/json': ['.json'] },
        }],
      });
      
      cachedHandle = handle;
      isUsingFileSystem = true;
      await saveFileHandle(handle);
      
      // Immediately write current LS data to this new file to sync it up
      const currentData = await StorageService.loadAll();
      await StorageService.saveAll(currentData);
      
      return true;
    } catch (e) {
      console.error("User cancelled or API not supported", e);
      return false;
    }
  },

  // Switch back to LocalStorage only
  disconnectFileSystem: async () => {
    cachedHandle = null;
    isUsingFileSystem = false;
    await clearFileHandle();
  },

  // Load all data (tries File first, falls back to LS)
  loadAll: async (): Promise<AppData> => {
    let data: AppData | null = null;

    if (isUsingFileSystem && cachedHandle) {
      try {
        // Verify permission
        const opts = { mode: 'readwrite' };
        // @ts-ignore
        if ((await cachedHandle.queryPermission(opts)) !== 'granted') {
           // @ts-ignore
           if ((await cachedHandle.requestPermission(opts)) !== 'granted') {
             throw new Error("Permission denied");
           }
        }

        const file = await cachedHandle.getFile();
        const text = await file.text();
        data = JSON.parse(text);
      } catch (e) {
        console.warn("Could not read from file system, falling back to LocalStorage", e);
        // Fallthrough to LS
      }
    }

    if (!data) {
      // Load from LocalStorage
      const habits = localStorage.getItem(LS_KEYS.HABITS);
      const entries = localStorage.getItem(LS_KEYS.ENTRIES);
      const stats = localStorage.getItem(LS_KEYS.STATS);
      
      data = {
        habits: habits ? JSON.parse(habits) : INITIAL_HABITS,
        entries: entries ? JSON.parse(entries) : [],
        userStats: stats ? JSON.parse(stats) : { xp: 0, level: 1, totalTime: 0, totalItems: 0 },
      };
    }

    // Ensure initial habits are set if empty (first run logic)
    if (!data.habits || data.habits.length === 0) {
      data.habits = INITIAL_HABITS;
    }

    return data;
  },

  // Save all data (writes to File AND LS for backup)
  saveAll: async (data: AppData) => {
    // 1. Always save to LocalStorage (as cache/backup)
    localStorage.setItem(LS_KEYS.HABITS, JSON.stringify(data.habits));
    localStorage.setItem(LS_KEYS.ENTRIES, JSON.stringify(data.entries));
    localStorage.setItem(LS_KEYS.STATS, JSON.stringify(data.userStats));

    // 2. If File System is active, write to file
    if (isUsingFileSystem && cachedHandle) {
      try {
        // @ts-ignore
        const writable = await cachedHandle.createWritable();
        await writable.write(JSON.stringify(data, null, 2));
        await writable.close();
      } catch (e) {
        console.error("Failed to write to file system", e);
      }
    }
  },

  // Legacy individual save wrappers calling saveAll
  saveEntry: async (entry: Entry, currentHabits: Habit[], currentStats: UserStats, currentEntries: Entry[]) => {
    // Logic moved to App level or here? 
    // To keep it simple, we'll assume the App passes the NEW state to saveAll, 
    // OR we re-read. Let's re-read to be safe, or accept passed state.
    // For this refactor, let's change the pattern: App manages state, Storage just saves state.
    
    // We will append the entry to the provided list and save
    const updatedEntries = [...currentEntries, entry];
    await StorageService.saveAll({
        habits: currentHabits,
        entries: updatedEntries,
        userStats: currentStats
    });
    return updatedEntries;
  },
  
  updateUserStats: async (newStats: UserStats, currentHabits: Habit[], currentEntries: Entry[]) => {
      await StorageService.saveAll({
          habits: currentHabits,
          entries: currentEntries,
          userStats: newStats
      });
  }
};
