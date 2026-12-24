import { useId, useState } from "react";
import { ArrowUpRight, Calendar } from "iconoir-react";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { fields, Identity, people, type Props } from "./shared";

const periods = [
  {
    label: "Last 7 days",
    revenue: "$24,780",
    orders: "1,429",
    growth: ["12.4%", "8.2%"],
    ticks: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    points: [
      22, 33, 30, 42, 37, 45, 53, 47, 52, 45, 37, 40, 58, 65, 61, 69, 74, 66, 60, 62, 77, 89, 81,
      85, 94,
    ],
  },
  {
    label: "Last 30 days",
    revenue: "$92,658",
    orders: "5,074",
    growth: ["9.8%", "5.1%"],
    ticks: ["1", "6", "11", "16", "21", "26", "30"],
    points: [
      40, 45, 48, 36, 30, 37, 51, 46, 55, 64, 60, 53, 66, 69, 65, 72, 68, 84, 94, 78, 83, 80, 76,
      89, 86,
    ],
  },
];

function RevenueChart({
  period,
  ready,
  ...marker
}: {
  period: (typeof periods)[number];
  ready: boolean;
  "data-field"?: string;
}) {
  const fillId = useId();
  const line = period.points
    .map((value, i) => {
      const x = (i * 420) / (period.points.length - 1);
      const y = 145 - value * 1.4;
      if (i === 0) return `M 0 ${y}`;
      const mid = x - 210 / (period.points.length - 1);
      return `C ${mid} ${145 - period.points[i - 1] * 1.4} ${mid} ${y} ${x} ${y}`;
    })
    .join(" ");
  return (
    <div data-check="Revenue chart">
      <div className="plot" {...marker} data-bone="block">
        {ready && (
          <svg
            viewBox="0 0 420 150"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Revenue trend, up ${period.growth[0]} over the ${period.label.toLowerCase()}`}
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

export function Dashboard({ state }: Props) {
  const { partial, ready } = fields(state);
  const [index, setIndex] = useState(0);
  const period = periods[index];
  const [all, setAll] = useState(false);
  return (
    <Card className="dashboard example-card">
      <div className="between">
        <h2>Overview</h2>
        <Select
          className="date-range"
          label="Reporting period"
          icon={<Calendar className="size-3.5" />}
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
                {partial && (i ? period.orders : period.revenue)}
              </span>
              <span data-field="Growth" className="growth" data-bone-width="6ch">
                {partial && (
                  <>
                    <ArrowUpRight className="size-[13px]" />
                    {period.growth[i]}
                  </>
                )}
              </span>
            </div>
          </div>
        ))}
      </div>
      <RevenueChart data-field="Revenue chart" period={period} ready={ready} />
      <div className="sales" data-check="Recent sales">
        <div className="between">
          <h3>Recent sales</h3>
          <button type="button" onClick={() => setAll(!all)}>
            {all ? "Show less" : "View all"}
          </button>
        </div>
        {people.slice(0, all ? 4 : 3).map((person, i) => (
          <div className="between sale" data-check={`Sale ${i + 1}`} key={person.id}>
            <Identity
              data-field="Customer"
              person={ready ? person : undefined}
              detail={ready ? person.email : undefined}
            />
            <span data-field="Amount" className="amount" data-bone-width={i ? "6ch" : "7ch"}>
              {ready && person.amount}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
