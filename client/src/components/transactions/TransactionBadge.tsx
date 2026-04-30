import { typeBadgeClasses, typeLabels } from "../../lib/constants";

export function TransactionBadge({ type }: { type: string }) {
  return <span className={`chip-badge ${typeBadgeClasses[type] ?? typeBadgeClasses.adjustment}`}>{typeLabels[type] ?? type}</span>;
}
