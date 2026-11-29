const MAX_AMOUNT = 999_999_999_999;

function formatShortAmount(num) {
  const raw = Number(num);
  if (!Number.isFinite(raw)) return "0";
  if (raw > MAX_AMOUNT) return "Số tiền quá lớn";
  if (raw <= 0) return "0";

  // Chỉ làm tròn lên theo nghìn khi phần dư sau nghìn > 500
  const remainderAfterThousand = raw % 1000;
  const value =
    raw >= 1000 && remainderAfterThousand > 500
      ? Math.floor(raw / 1000) * 1000 + 1000
      : Math.floor(raw);

  // Tránh trường hợp 999.999.999.999 làm tròn lên thành 1000ty
  if (value > MAX_AMOUNT) return "Số tiền quá lớn";

  if (value >= 1_000_000_000) {
    const billions = Math.floor(value / 1_000_000_000);
    const remAfterBillion = value % 1_000_000_000;
    const millions = Math.floor(remAfterBillion / 1_000_000);
    const remAfterMillion = remAfterBillion % 1_000_000;
    const thousands = Math.floor(remAfterMillion / 1_000);

    let result = `${billions}ty`;
    if (millions > 0) {
      result += `${String(millions).padStart(3, "0")}tr`;
    }
    if (thousands > 0) {
      result += `${millions > 0 ? String(thousands).padStart(3, "0") : thousands}nghin`;
    }

    return result;
  }

  if (value >= 1_000_000) {
    const millions = Math.floor(value / 1_000_000);
    const remAfterMillion = value % 1_000_000;
    const thousands = Math.floor(remAfterMillion / 1_000);

    let result = `${millions}tr`;
    if (thousands > 0) {
      result += `${String(thousands).padStart(3, "0")}nghin`;
    }

    return result;
  }

  if (value >= 1_000) {
    const thousands = Math.floor(value / 1_000);
    return `${thousands}nghin`;
  }

  return String(value);
}

export default formatShortAmount;
