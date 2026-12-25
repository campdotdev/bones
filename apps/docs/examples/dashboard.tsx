import { useId, useState } from "react";
import { ArrowUpRightIcon, CalendarIcon } from "hairline-icons";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Identity, type Person } from "./shared";

const periods = [
  { label: "Last 7 days", ticks: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] },
  { label: "Last 30 days", ticks: ["1", "6", "11", "16", "21", "26", "30"] },
];

function RevenueChart({
  period,
  points,
  growth,
  ...marker
}: {
  period: (typeof periods)[number];
  points?: number[];
  growth?: string;
  "data-field"?: string;
}) {
  const fillId = useId();
  const line = points
    ?.map((value, i) => {
      const x = (i * 420) / (points.length - 1);
      const y = 145 - value * 1.4;
      if (i === 0) return `M 0 ${y}`;
      const mid = x - 210 / (points.length - 1);
      return `C ${mid} ${145 - points[i - 1] * 1.4} ${mid} ${y} ${x} ${y}`;
    })
    .join(" ");
  return (
    <div data-check="Revenue chart">
      <div className="plot" {...marker} data-bone="block">
        {line && (
          <svg
            viewBox="0 0 420 150"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Revenue trend${growth ? ", up " + growth : ""} over the ${period.label.toLowerCase()}`}
          >
            <defs>
              <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".32" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
              </linearGradient>
            </defs>
            {[10, 52, 94, 136].map((y) => (
              <path key={y} d={`M0 ${y}h420`} stroke="var(--line)" strokeDasharray="3 4" />
            ))}
            <path d={line + " L420 150 H0 Z"} fill={`url(#${fillId})`} />
            <path
              d={line}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
      </div>
      <div className="ticks">
        {period.ticks.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
    </div>
  );
}

export function Dashboard({
  metrics,
  history,
  sales,
}: {
  metrics?: { revenue: string; orders: string; growth: string[] }[];
  history?: number[][];
  sales?: (Person & { email: string; amount: string })[];
}) {
  const [index, setIndex] = useState(0);
  const period = metrics?.[index];
  const [all, setAll] = useState(false);
  const rows = sales ?? Array.from<undefined>({ length: 4 });
  return (
    <Card className="dashboard example-card">
      <div className="between">
        <h2>Overview</h2>
        <Select
          className="date-range"
          label="Reporting period"
          icon={<CalendarIcon size={16} />}
          value={index}
          options={periods.map((_, i) => i)}
          format={(i) => periods[i].label}
          onValueChange={setIndex}
        />
      </div>
      <div className="metrics">
        {["Total revenue", "Orders"].map((label, i) => (
          <div key={label}>
            <div className="muted">{label}</div>
            <div className="metric">
              <span data-field="Metric" data-bone-width={i ? "4.3ch" : "5.8ch"}>
                {i ? period?.orders : period?.revenue}
              </span>
              <span data-field="Growth" className="growth" data-bone-width="6ch">
                {period && (
                  <>
                    <ArrowUpRightIcon size={13} />
                    {period.growth[i]}
                  </>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>
      <RevenueChart
        data-field="Revenue chart"
        period={periods[index]}
        points={history?.[index]}
        growth={period?.growth[0]}
      />
      <div className="sales" data-check="Recent sales">
        <div className="between">
          <h3>Recent sales</h3>
          <button type="button" onClick={() => setAll(!all)}>
            {all ? "Show less" : "View all"}
          </button>
        </div>
        {rows.slice(0, all ? 4 : 3).map((person, i) => (
          <div className="between sale" data-check={`Sale ${i + 1}`} key={person?.id ?? i}>
            <Identity data-field="Customer" person={person} detail={person?.email} />
            <span data-field="Amount" className="amount" data-bone-width={i ? "6ch" : "7ch"}>
              {person?.amount}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
