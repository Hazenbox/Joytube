/**
 * IndexedDB Storage Utility
 * Provides a localStorage-like API using IndexedDB for better performance and storage capacity
 */

const DB_NAME = "joytube-db"
const DB_VERSION = 1
const STORE_NAME = "keyvalue"

interface IDBInstance {
  db: IDBDatabase | null
  initPromise: Promise<IDBDatabase> | null
}

let idbInstance: IDBInstance = {
  db: null,
  initPromise: null,
}

/**
 * Initialize IndexedDB database
 */
function initDB(): Promise<IDBDatabase> {
  if (idbInstance.db) {
    return Promise.resolve(idbInstance.db)
  }

  if (idbInstance.initPromise) {
    return idbInstance.initPromise
  }

  idbInstance.initPromise = new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is not available"))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => {
      idbInstance.initPromise = null
      reject(request.error)
    }

    request.onsuccess = () => {
      idbInstance.db = request.result
      idbInstance.initPromise = null
      resolve(idbInstance.db)
    }

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result

      // Create object store if it doesn't exist
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
  })

  return idbInstance.initPromise
}

/**
 * Get a value from IndexedDB
 */
export async function getItem(key: string): Promise<string | null> {
  try {
    const db = await initDB()
    const transaction = db.transaction([STORE_NAME], "readonly")
    const store = transaction.objectStore(STORE_NAME)
    const request = store.get(key)

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const value = request.result
        resolve(value !== undefined ? String(value) : null)
      }
      request.onerror = () => reject(request.error)
    })
  } catch (error) {
    console.error("[IDB] Error getting item:", error)
    // Fallback to localStorage if IndexedDB fails
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
}

/**
 * Set a value in IndexedDB
 */
export async function setItem(key: string, value: string): Promise<void> {
  try {
    const db = await initDB()
    const transaction = db.transaction([STORE_NAME], "readwrite")
    const store = transaction.objectStore(STORE_NAME)
    const request = store.put(value, key)

    return new Promise((resolve, reject) => {
      // Wait for transaction completion, not just request success
      // This ensures data is actually persisted to disk
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => {
        const error = transaction.error || new Error("Transaction failed")
        console.error("[IDB] Transaction error:", error)
        reject(error)
      }
      request.onerror = () => {
        const error = request.error || new Error("Request failed")
        console.error("[IDB] Request error:", error)
        reject(error)
      }
    })
  } catch (error) {
    console.error("[IDB] Error setting item:", error)
    // Fallback to localStorage if IndexedDB is unavailable
    // This handles cases where IndexedDB is not supported or blocked
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        localStorage.setItem(key, value)
        console.log("[IDB] Fallback to localStorage successful for key:", key)
        return // Resolve successfully with localStorage fallback
      } catch (e) {
        console.error("[IDB] Fallback to localStorage also failed:", e)
        throw new Error("Both IndexedDB and localStorage failed")
      }
    }
    throw error
  }
}

/**
 * Remove a value from IndexedDB
 */
export async function removeItem(key: string): Promise<void> {
  try {
    const db = await initDB()
    const transaction = db.transaction([STORE_NAME], "readwrite")
    const store = transaction.objectStore(STORE_NAME)
    const request = store.delete(key)

    return new Promise((resolve, reject) => {
      // Wait for transaction completion to ensure deletion is persisted
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => {
        const error = transaction.error || new Error("Transaction failed")
        console.error("[IDB] Transaction error:", error)
        reject(error)
      }
      request.onerror = () => {
        const error = request.error || new Error("Request failed")
        console.error("[IDB] Request error:", error)
        reject(error)
      }
    })
  } catch (error) {
    console.error("[IDB] Error removing item:", error)
    // Fallback to localStorage if IndexedDB is unavailable
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        localStorage.removeItem(key)
        return // Resolve successfully with localStorage fallback
      } catch (e) {
        console.error("[IDB] Fallback to localStorage also failed:", e)
        throw new Error("Both IndexedDB and localStorage failed")
      }
    }
    throw error
  }
}

/**
 * Clear all values from IndexedDB
 */
export async function clear(): Promise<void> {
  try {
    const db = await initDB()
    const transaction = db.transaction([STORE_NAME], "readwrite")
    const store = transaction.objectStore(STORE_NAME)
    const request = store.clear()

    return new Promise((resolve, reject) => {
      // Wait for transaction completion to ensure clear is persisted
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => {
        const error = transaction.error || new Error("Transaction failed")
        console.error("[IDB] Transaction error:", error)
        reject(error)
      }
      request.onerror = () => {
        const error = request.error || new Error("Request failed")
        console.error("[IDB] Request error:", error)
        reject(error)
      }
    })
  } catch (error) {
    console.error("[IDB] Error clearing store:", error)
    // Fallback to localStorage if IndexedDB is unavailable
    if (typeof window !== "undefined" && window.localStorage) {
      try {
        localStorage.clear()
        return // Resolve successfully with localStorage fallback
      } catch (e) {
        console.error("[IDB] Fallback to localStorage also failed:", e)
        throw new Error("Both IndexedDB and localStorage failed")
      }
    }
    throw error
  }
}

/**
 * Migrate data from localStorage to IndexedDB
 */
export async function migrateFromLocalStorage(keys: string[]): Promise<void> {
  if (typeof window === "undefined" || !window.localStorage) {
    return
  }

  try {
    for (const key of keys) {
      const value = localStorage.getItem(key)
      if (value !== null) {
        await setItem(key, value)
        // Optionally remove from localStorage after migration
        // localStorage.removeItem(key)
      }
    }
    console.log("[IDB] Migration completed for", keys.length, "keys")
  } catch (error) {
    console.error("[IDB] Error during migration:", error)
  }
}

/**
 * Synchronous getItem (for compatibility, uses localStorage as fallback)
 * Note: This is not recommended for large data, use async getItem instead
 */
export function getItemSync(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/**
 * Synchronous setItem (for compatibility, uses localStorage as fallback)
 * Note: This is not recommended for large data, use async setItem instead
 */
export function setItemSync(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch (error) {
    console.error("[IDB] Error in sync setItem:", error)
  }
}

