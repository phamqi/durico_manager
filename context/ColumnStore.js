import { create } from "zustand";

export const useColumnStore = create((set, get) => ({
  prevKeyMode: "add",
  keyMode: "add",
  setKeyMode: (nextMode) =>
    set((state) =>
      state.keyMode === nextMode
        ? state
        : { prevKeyMode: state.keyMode, keyMode: nextMode },
    ),
  activeColumnIndex: 0,

  setActiveColumn: (colIdx) => {
    const state = get();
    if (state.activeColumnIndex === colIdx) {
      return;
    }
    set({
      activeColumnIndex: colIdx,
    });
  },
  shouldAnimateKeypad: true,
  setShouldAnimateKeypad: (value) =>
    set({ shouldAnimateKeypad: Boolean(value) }),
}));

export const useTransactionTypeStore = create((set) => ({
  selectedType: 0,
  setSelectedType: (type) => set({ selectedType: type }),
}));

export const useColumnSumStore = create((set, get) => ({
  sumsByCol: {},

  setColumnSum: (idColumn, sum) =>
    set((state) => ({
      sumsByCol: {
        ...state.sumsByCol,
        [idColumn]: sum,
      },
    })),

  resetColumnSum: (idColumn) =>
    set((state) => {
      const next = { ...state.sumsByCol };
      delete next[idColumn];
      return { sumsByCol: next };
    }),

  resetAllSums: () => set({ sumsByCol: {} }),
  formSum: { tare: "", price: "" },
  setFormSumField: (key, value) =>
    set((state) => ({
      formSum: { ...state.formSum, [key]: value },
    })),
  resetFormSum: () =>
    set({
      formSum: { tare: "", price: "" },
    }),
}));
export const useWorkerStore = create((set) => ({
  currentWorker: null,
  setCurrentWorker: (worker) => set({ currentWorker: worker }),
  colorArray: [],
  setColorArray: (colorArray) => set({ colorArray: colorArray ?? [] }),
}));
export const useColumnDetailStore = create((set, get) => ({
  activeColumnIndex: 0,
  setActiveColumn: (colIdx) => {
    const state = get();
    if (state.activeColumnIndex === colIdx) return;
    set({ activeColumnIndex: colIdx });
  },

  shouldAnimateKeypad: true,
  setShouldAnimateKeypad: (value) =>
    set({ shouldAnimateKeypad: Boolean(value) }),

  // Lưu bản gốc lấy từ DB theo từng column id
  initialByCol: {},

  // Lưu tổng từng cột đang hiển thị/chỉnh sửa
  sumsByCol: {},

  // Lưu tare, price, total đang chỉnh sửa
  formSum: { tare: "", price: "", total: 0 },

  // Gọi khi mới load data từ DB cho 1 cột (hoặc khi load transaction mới)
  setInitialColumnDetail: (colId, payload) =>
    set((state) => {
      const safeTare = payload?.tare ?? "";
      const safePrice = payload?.price ?? "";
      const safeTotal = payload?.total ?? 0;

      return {
        initialByCol: {
          ...state.initialByCol,
          [colId]: {
            tare: safeTare,
            price: safePrice,
            total: safeTotal,
          },
        },
        formSum: {
          tare: safeTare,
          price: safePrice,
          total: safeTotal,
        },
        sumsByCol: {
          ...state.sumsByCol,
          [colId]: safeTotal,
        },
      };
    }),

  // Sửa tare / price (tự tính lại total nếu cần)
  setFormSumField: (key, value) =>
    set((state) => {
      const nextForm = { ...state.formSum, [key]: value };
      const tareNum = parseFloat(nextForm.tare) || 0;
      const priceNum = parseFloat(nextForm.price) || 0;
      const colId = state.activeColumnIndex;
      const colSum = Number(state.sumsByCol[colId]) || 0;

      const nextTotal = Math.max(0, colSum - tareNum) * priceNum;

      return {
        formSum: {
          ...nextForm,
          total: nextTotal,
        },
        sumsByCol: {
          ...state.sumsByCol,
          [colId]: nextTotal,
        },
      };
    }),

  setColumnSum: (idColumn, sum) =>
    set((state) => ({
      sumsByCol: {
        ...state.sumsByCol,
        [idColumn]: sum,
      },
    })),

  resetColumnToInitial: (colId) => {
    const initial = get().initialByCol[colId];
    if (!initial) return;

    set((state) => ({
      formSum: { ...initial },
      sumsByCol: {
        ...state.sumsByCol,
        [colId]: initial.total,
      },
    }));
  },

  resetColumnSum: (idColumn) =>
    set((state) => {
      const next = { ...state.sumsByCol };
      delete next[idColumn];
      return { sumsByCol: next };
    }),

  resetAllSums: () => set({ sumsByCol: {}, initialByCol: {} }),

  resetFormSum: () =>
    set({
      formSum: { tare: "", price: "", total: 0 },
    }),
}));
