import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";

import { getRandomColor } from "@/constants";
import {
  createTransactionWithDetails,
  deleteWorker,
  getDetailsByTypeAndWorker,
  getTotalWeight,
  getTransactionsByID,
  getTransactionsByTypes,
  getTransactionsDetailsByID,
  getWorkersByYear,
  initDB,
  insertWorker,
  updateWorkerName,
} from "../database";
import { columnDataRef } from "./ColumnDataRef";
import {
  useColumnSumStore,
  useTransactionTypeStore,
  useWorkerStore,
} from "./ColumnStore";
import { useDuricoAlert } from "./DuricoAlertContext";

const StateContext = createContext(null);

export const StateProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [isTabActive, setIsTabActive] = useState(false);
  const alert = useDuricoAlert();

  const setCurrentWorker = useWorkerStore((state) => state.setCurrentWorker);
  const setColorArray = useWorkerStore((state) => state.setColorArray);

  const columnGettersRef = useRef({});

  const registerGetter = (key, getterFn) => {
    columnGettersRef.current[key] = getterFn;
  };

  const unregisterGetter = (key) => {
    delete columnGettersRef.current[key];
  };

  const collectAllData = () => {
    const allData = Object.values(columnGettersRef.current)
      .map((fn) => fn())
      .filter(Boolean);
    return allData;
  };
  const cacheRef = useRef({
    totalSummary: 0,
    transaction_types: 0,
  });
  useEffect(() => {
    setLoading(true);
    (async () => {
      await initDB();
      const rows = await getWorkersByYear();
      setColorArray(rows);
      setCurrentWorker(rows[0]);
      setLoading(false);
    })();
  }, []);

  const addWorker = async (name, color, totalWeightning) => {
    try {
      if (!name || name.trim() === "") {
        alert.toast("Vui lòng nhập tên");
      } else {
        await insertWorker(name.trim(), color, totalWeightning);
        const rows = await getWorkersByYear();
        setColorArray(rows);
        alert.toast("Thêm thành công");
      }
    } catch (error) {
      alert.toast("Xảy ra lỗi, thêm thất bại");
      console.log("sateContext.js addWorker", error);
    }
  };

  const updateWorker = async (id, name) => {
    try {
      if (!name || name.trim() === "") {
        alert.toast("Vui lòng nhập tên");
      } else {
        await updateWorkerName(id, name.trim());
        const rows = await getWorkersByYear();
        setColorArray(rows);
        alert.toast("Cập nhập thành công");
      }
    } catch (error) {
      alert.toast("Xảy ra lỗi, cập nhập thất bại");
      console.log("sateContext.js updateworker", error);
    }
  };
  const removeWorker = async (id) => {
    try {
      await deleteWorker(id);
      const rows = await getWorkersByYear();
      setColorArray(rows);
      alert.toast("Xoá thành công");
    } catch (error) {
      alert.toast("Xảy ra lỗi, xoá thất bại");
      console.log("sateContext.js removeWorker", error);
    }
  };

  const createTransaction = async () => {
    try {
      const allColumnsData = Object.values(columnDataRef).map((getData) =>
        getData(),
      );
      const selectedType = useTransactionTypeStore.getState().selectedType;
      const { tare, price } = useColumnSumStore.getState().formSum;
      const grandTotal = allColumnsData.reduce(
        (acc, col) => acc + Number(col.result || 0),
        0,
      );
      if (grandTotal > 0) {
        const isChanged =
          cacheRef.current.totalSummary !== grandTotal ||
          cacheRef.current.transaction_types !== selectedType;
        if (isChanged) {
          const randomValue = getRandomColor();
          await createTransactionWithDetails(
            allColumnsData,
            grandTotal,
            price,
            tare,
            selectedType,
            randomValue,
          );
          alert.toast("Thêm giao dịch thành công");
          cacheRef.current.totalSummary = grandTotal;
          cacheRef.current.transaction_types = selectedType;
        } else {
          alert.toast("Giao dịch đã được thêm");
        }
      } else {
        alert.toast("Vui lòng nhập đầy đủ thông tin");
      }
    } catch (error) {
      alert.toast("Xảy ra lỗi, thêm thất bại");
      console.log("sateContext.js createTransatioin", error);
    }
  };
  const getTransactions = async (types) => {
    if (types === undefined || types === null) {
      return [];
    }
    try {
      const rows = await getTransactionsByTypes(types);
      return rows ?? [];
    } catch (error) {
      console.log("getTransByTypes stateContext", error);
      return [];
    }
  };

  const getTransactionsID = async (transaction_id) => {
    if (
      transaction_id === undefined ||
      transaction_id === null ||
      transaction_id === ""
    ) {
      return null;
    }
    try {
      const rows = await getTransactionsByID(transaction_id);
      console.log(rows);
      return rows ?? null;
    } catch (error) {
      console.log("getTransID stateContext", error);
      return null;
    }
  };

  const getTransactionsDetails = async (transaction_id) => {
    if (
      transaction_id === undefined ||
      transaction_id === null ||
      transaction_id === ""
    ) {
      return [];
    }
    try {
      const rows = await getTransactionsDetailsByID(transaction_id);
      return rows ?? [];
    } catch (error) {
      console.log("getTransDetails stateContext", error);
      return [];
    }
  };

  const getDetailsByWorker = async (types, worker_id, year) => {
    if (
      types === undefined ||
      types === null ||
      worker_id === undefined ||
      worker_id === null ||
      !year
    ) {
      return [];
    }
    try {
      const rows = await getDetailsByTypeAndWorker(types, worker_id, year);
      return rows ?? [];
    } catch (error) {
      console.log("getTransByTypes&Worker stateContext", error);
      return [];
    }
  };

  const getTotalWeightByYear = async (
    worker_id,
    year = new Date().getFullYear(),
  ) => {
    if (worker_id === undefined || worker_id === null || !year) {
      return null;
    }
    try {
      const rows = await getTotalWeight(worker_id, year);
      console.log("getTotal stateContext", worker_id, rows);
      return rows ?? null;
    } catch (error) {
      console.log("getTotal stateContext", error);
      return null;
    }
  };
  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }
  return (
    <StateContext.Provider
      value={{
        addWorker,
        updateWorker,
        removeWorker,
        createTransaction,
        getTransactions,
        getTransactionsDetails,
        registerGetter,
        unregisterGetter,
        collectAllData,
        isTabActive,
        setIsTabActive,
        getDetailsByWorker,
        getTransactionsID,
        getTotalWeightByYear,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export const useGlobalState = () => {
  const ctx = useContext(StateContext);
  if (!ctx) {
    throw new Error("useGlobalState must be used inside StateProvider");
  }
  return ctx;
};
