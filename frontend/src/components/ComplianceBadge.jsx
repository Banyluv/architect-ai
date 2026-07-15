const COLORS = {
  high: "var(--chalk)",
  medium: "#B98900",
  low: "var(--redline)",
};

export default function ComplianceBadge({ confidence }) {
  return (
    <span
      className="mono-label"
      style={{
        color: "white",
        background: COLORS[confidence] || "var(--ink-soft)",
        padding: "3px 8px",
        borderRadius: 3,
      }}
    >
      {confidence} confidence
    </span>
  );
}
