import { DEFAULT_WORKER_COLOR } from "@/constants";
import { getDB } from "./database";

export const createTransactionWithDetails = async (
  details,
  totalSummary,
  price,
  tare,
  selectedType,
  randomValue,
) => {
  try {
    const db = await getDB();
    if (!db) {
      throw new Error("DB not ready");
    }

    await db.withTransactionAsync(async () => {
      const results = await db.runAsync(
        `INSERT INTO transactions (is_settle, created_at, total_summary, price , tare , transaction_types, background_color) 
         VALUES (0, CURRENT_TIMESTAMP, ?, ?, ?, ?, ?);`,
        [
          Number(totalSummary) || 0,
          Number(price) || 0,
          Number(tare) || 0,
          Number(selectedType) || 0,
          Number(randomValue) || 0,
        ],
      );

      const transactionId = results.lastInsertRowId;

      if (!Array.isArray(details)) {
        return;
      }

      for (let colIdx = 0; colIdx < details.length; colIdx++) {
        const columnItem = details[colIdx];
        const columnIndex = colIdx + 1;
        const columnResult = Number(columnItem.result) || 0;

        if (columnItem.inputs && Array.isArray(columnItem.inputs)) {
          for (let rowIdx = 0; rowIdx < columnItem.inputs.length; rowIdx++) {
            const inputItem = columnItem.inputs[rowIdx];
            const weightValue = Number(inputItem.weight) || 0;
            const rowIndex = rowIdx + 1;

            await db.runAsync(
              `INSERT INTO transaction_details (transaction_id, column_index, row_index, worker_id, worker_name, worker_color, weight, result)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
              [
                transactionId,
                columnIndex,
                rowIndex,
                inputItem.worker_id || "none",
                inputItem.worker_name || "none",
                inputItem.worker_color || DEFAULT_WORKER_COLOR,
                weightValue,
                columnResult,
              ],
            );
          }
        }
      }
    });
  } catch (error) {
    console.log("transactionRepo/createTransactionWithDetails:", error);
    throw error;
  }
};

export const toggleTransactionHidden = async (transactionId, isHidden) => {
  try {
    const db = await getDB();
    if (!db) {
      throw new Error("DB not ready");
    }

    const hiddenVal = isHidden ? 1 : 0;
    await db.runAsync(
      `UPDATE transactions 
       SET is_hidden = ? 
       WHERE id = ?;`,
      [hiddenVal, transactionId],
    );
  } catch (error) {
    console.log("transactionRepo/toggleTransactionHidden:", error);
    throw error;
  }
};

export const getTransactionsByTypes = async (types) => {
  try {
    const db = await getDB();
    if (!db) {
      return [];
    }

    const rows = await db.getAllAsync(
      `SELECT * 
       FROM transactions 
       WHERE transaction_types = ?;`,
      [types],
    );

    return rows || [];
  } catch (error) {
    console.log("transactionRepo/getTransactionsByTypes:", { types, error });
    return [];
  }
};

export const getTransactionsByID = async (transaction_id) => {
  try {
    if (transaction_id === undefined || transaction_id === null) {
      console.log(
        "transactionRepo/getTransactionsByID: invalid id",
        transaction_id,
      );
      return null;
    }

    const db = await getDB();
    if (!db) {
      return null;
    }

    const row = await db.getFirstAsync(
      `SELECT * 
       FROM transactions 
       WHERE id = ?;`,
      [transaction_id],
    );

    return row || null;
  } catch (error) {
    console.log("transactionRepo/getTransactionsByID:", {
      transaction_id,
      error,
    });
    return null;
  }
};

export const getTransactionsDetailsByID = async (transaction_id) => {
  try {
    if (transaction_id === undefined || transaction_id === null) {
      console.log(
        "transactionRepo/getTransactionsDetailsByID: invalid id",
        transaction_id,
      );
      return [];
    }

    const db = await getDB();
    if (!db) {
      return [];
    }

    const rows = await db.getAllAsync(
      `SELECT * 
       FROM transaction_details 
       WHERE transaction_id = ?;`,
      [transaction_id],
    );

    return rows || [];
  } catch (error) {
    console.log("transactionRepo/getTransactionsDetailsByID:", {
      transaction_id,
      error,
    });
    return [];
  }
};

export const getDetailsByTypeAndWorker = async (types, worker_id, year) => {
  try {
    const db = await getDB();
    if (!db) return [];

    const rows = await db.getAllAsync(
      `SELECT
        td.*,
        t.transaction_types,
        t.is_settle,
        t.created_at AS transaction_created_at
      FROM transaction_details td
      INNER JOIN transactions t
        ON td.transaction_id = t.id
      WHERE t.transaction_types = ?
        AND td.worker_id = ?
        AND strftime('%Y', t.created_at) = ?;`,
      [types, worker_id, String(year)],
    );
    console.log("getDetailsByTypeAndWorker", types, worker_id, year, rows);
    return rows || [];
  } catch (error) {
    console.log("transactionRepo/getDetailsByTypeAndWorker:", {
      types,
      worker_id,
      year,
      error,
    });
    return [];
  }
};
