import * as SQLite from "expo-sqlite";
import { DEFAULT_WORKER } from "../constants";
let db = null;
let initPromise = null;

export const initDB = async () => {
  if (db) return db;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const database = await SQLite.openDatabaseAsync("durico_app.db");
    // await database.execAsync(`
    //   PRAGMA foreign_keys = OFF;
    //   DROP TABLE IF EXISTS transaction_details;
    //   DROP TABLE IF EXISTS transactions;
    //   DROP TABLE IF EXISTS worker;
    //   PRAGMA foreign_keys = ON;
    // `);
    await database.execAsync(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS worker (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        year TEXT NOT NULL,
        create_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        name TEXT NOT NULL,
        color TEXT NOT NULL,
        total_weightning INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        is_settle INTEGER NOT NULL DEFAULT 0,
        transaction_types INTEGER NOT NULL,
        total_summary INTEGER NOT NULL DEFAULT 0,
        price INTEGER DEFAULT 0,
        tare INTEGER DEFAULT 0,
        background_color INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS transaction_details (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER NOT NULL,
        column_index INTEGER NOT NULL,
        row_index INTEGER NOT NULL,
        worker_id INTEGER,
        worker_name TEXT,
        worker_color TEXT,
        weight INTEGER NOT NULL DEFAULT 0,
        result INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (transaction_id) REFERENCES transactions (id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_transaction_details_tx_worker
        ON transaction_details (transaction_id, worker_id);

      CREATE INDEX IF NOT EXISTS idx_transaction_details_worker_id
        ON transaction_details (worker_id);

      CREATE INDEX IF NOT EXISTS idx_transactions_types_settle
        ON transactions (transaction_types, is_settle);
    `);

    const existing = await database.getFirstAsync(
      `SELECT id FROM worker WHERE id = ? OR name = ?;`,
      [DEFAULT_WORKER.id, DEFAULT_WORKER.name],
    );

    if (!existing) {
      await database.runAsync(
        `INSERT INTO worker (year, name, color, total_weightning) VALUES (?, ?, ?, ?);`,
        [
          DEFAULT_WORKER.year,
          DEFAULT_WORKER.name,
          DEFAULT_WORKER.color,
          DEFAULT_WORKER.total_weightning,
        ],
      );
    }

    db = database;
    return db;
  })();

  return initPromise;
};

export const getDB = async () => {
  if (!db) {
    return await initDB();
  }
  return db;
};
