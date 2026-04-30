import { formatMoney, moneyTone } from "../../lib/format";

type Props = {
  value: number | null | undefined;
  showPlus?: boolean;
  className?: string;
};

export function MoneyValue({ value, showPlus = false, className = "" }: Props) {
  return <span className={`${moneyTone(value)} ${className}`}>{formatMoney(value, showPlus)}</span>;
}
