import axios from "axios";
import { getPendingRecords, clearSyncedRecords } from "./offlineService";

const API_BASE_URL = `http://${window.location.hostname}:5000`;


/**
 * Sync Service to handle background synchronization of offline records
 */
class SyncService {
  constructor() {
    this.isSyncing = false;
    this.retryCount = 0;
  }

  async sync() {
    if (this.isSyncing) return;
    
    const records = await getPendingRecords();
    if (records.length === 0) return;

    console.log(`📡 Attempting to sync ${records.length} records...`);
    this.isSyncing = true;

    try {
      // Prepare records for batch submission
      const payload = {
        records: records.map(r => ({
          sessionId: r.sessionId,
          studentId: r.studentId,
          token: r.token,
          deviceId: r.deviceId,
          location: r.location,
          timestamp: r.timestamp
        }))
      };

      const response = await axios.post(`${API_BASE_URL}/attendance/bulk`, payload);
      
      if (response.data.success) {
        // Find IDs of successfully synced records to delete from IndexedDB
        const syncedIds = records
          .filter(r => response.data.success.includes(r.studentId))
          .map(r => r.id);
        
        await clearSyncedRecords(syncedIds);
        console.log(`✓ Synced ${syncedIds.length} records successfully.`);
      }

      this.retryCount = 0; // Reset retry count on success
    } catch (error) {
      console.error("✗ Sync failed:", error.message);
      this.scheduleRetry();
    } finally {
      this.isSyncing = false;
    }
  }

  scheduleRetry() {
    const delay = Math.min(Math.pow(2, this.retryCount) * 1000, 30000); // Exponential backoff up to 30s
    console.log(`🔄 Retrying sync in ${delay / 1000}s...`);
    setTimeout(() => {
      this.retryCount++;
      this.sync();
    }, delay);
  }

  init() {
    // Listen for online event
    window.addEventListener("online", () => {
      console.log("🌐 Internet connection restored. Triggering sync...");
      this.sync();
    });

    // Initial sync check
    if (navigator.onLine) {
      this.sync();
    }

    // Periodic sync check every 1 minute
    setInterval(() => {
      if (navigator.onLine) this.sync();
    }, 60000);
  }
}

export const syncService = new SyncService();
