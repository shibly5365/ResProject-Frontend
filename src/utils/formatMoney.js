export const formatMoney = (value) => {
  const amount =
    typeof value === "object" && value !== null
      ? value.$numberDecimal
      : value;

  const number = Number(amount);

  if (!Number.isFinite(number)) {
    return "₹0.00";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(number);
};