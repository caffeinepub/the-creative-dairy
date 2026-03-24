import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, IndianRupee, TrendingUp, Truck, Users } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { PageType } from "../App";
import { useActor } from "../hooks/useActor";
import {
  useGetAllMCC,
  useGetAllVLCC,
  useGetDashboardStats,
} from "../hooks/useQueries";
import {
  SAMPLE_FARMERS,
  SAMPLE_MCC_RECORDS,
  SAMPLE_PAYMENTS,
  SAMPLE_VLCC_RECORDS,
} from "../utils/seedData";

interface DashboardProps {
  onNavigate: (page: PageType) => void;
}

function useSeedOnce() {
  const { actor, isFetching } = useActor();
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!actor || isFetching || seeded) return;

    const doSeed = async () => {
      try {
        const farmers = await actor.getAllFarmers();
        if (farmers.length > 0) {
          setSeeded(true);
          return;
        }
        // Seed data
        await Promise.all(
          SAMPLE_FARMERS.map((f) => actor.createFarmer({ ...f, id: 0n })),
        );
        await Promise.all(
          SAMPLE_VLCC_RECORDS.map((r) =>
            actor.createVLCCRecord({ ...r, id: 0n, createdAt: 0n }),
          ),
        );
        await Promise.all(
          SAMPLE_MCC_RECORDS.map((r) =>
            actor.createMCCRecord({ ...r, id: 0n, createdAt: 0n }),
          ),
        );
        await Promise.all(
          SAMPLE_PAYMENTS.map((p) =>
            actor.createPaymentRecord({ ...p, id: 0n, createdAt: 0n }),
          ),
        );
        setSeeded(true);
      } catch (_e) {
        setSeeded(true);
      }
    };

    doSeed();
  }, [actor, isFetching, seeded]);
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  useSeedOnce();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: vlcc = [] } = useGetAllVLCC();
  const { data: mcc = [] } = useGetAllMCC();

  // Build weekly trend data from last 7 days
  const weekTrendData = (() => {
    const days: { date: string; VLCC: number; MCC: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
      });
      const vlccQty = vlcc
        .filter((r) => r.date === dateStr)
        .reduce((s, r) => s + r.quantityLiters, 0);
      const mccQty = mcc
        .filter((r) => r.date === dateStr)
        .reduce((s, r) => s + r.quantityLiters, 0);
      days.push({
        date: label,
        VLCC: Math.round(vlccQty * 10) / 10,
        MCC: Math.round(mccQty * 10) / 10,
      });
    }
    return days;
  })();

  // Fat/SNF bar data
  const fatSnfData = [
    {
      name: "Avg Fat %",
      VLCC:
        vlcc.length > 0
          ? Math.round(
              (vlcc.reduce((s, r) => s + r.fatPercent, 0) / vlcc.length) * 100,
            ) / 100
          : 0,
      MCC:
        mcc.length > 0
          ? Math.round(
              (mcc.reduce((s, r) => s + r.fatPercent, 0) / mcc.length) * 100,
            ) / 100
          : 0,
    },
    {
      name: "Avg SNF %",
      VLCC:
        vlcc.length > 0
          ? Math.round(
              (vlcc.reduce((s, r) => s + r.snfPercent, 0) / vlcc.length) * 100,
            ) / 100
          : 0,
      MCC:
        mcc.length > 0
          ? Math.round(
              (mcc.reduce((s, r) => s + r.snfPercent, 0) / mcc.length) * 100,
            ) / 100
          : 0,
    },
  ];

  // Recent collections (last 5 combined)
  const recentRecords = [
    ...vlcc.map((r) => ({ ...r, type: "VLCC" })),
    ...mcc.map((r) => ({ ...r, type: "MCC" })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const kpiCards = [
    {
      title: "Total Farmers",
      value: stats ? Number(stats.totalFarmers) : "—",
      icon: Users,
      highlight: false,
      action: () => onNavigate("farmers"),
    },
    {
      title: "VLCC Collections",
      value: stats ? Number(stats.totalVLCCCollections) : "—",
      icon: Truck,
      highlight: false,
      action: () => onNavigate("vlcc"),
    },
    {
      title: "MCC Collections",
      value: stats ? Number(stats.totalMCCCollections) : "—",
      icon: Building2,
      highlight: false,
      action: () => onNavigate("mcc"),
    },
    {
      title: "Payments Paid",
      value: stats
        ? `₹${stats.totalNetAmount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
        : "—",
      icon: IndianRupee,
      highlight: true,
      action: () => onNavigate("payments"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <button
              type="button"
              key={card.title}
              data-ocid={`dashboard.card.${idx + 1}`}
              onClick={card.action}
              className={`text-left rounded-xl p-5 border transition-shadow hover:shadow-md cursor-pointer ${
                card.highlight
                  ? "bg-success-bg border-success/20"
                  : "bg-card border-border shadow-card"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {card.title}
                  </p>
                  <div className="mt-2">
                    {statsLoading ? (
                      <Skeleton className="h-8 w-16" />
                    ) : (
                      <p
                        className={`text-2xl font-bold ${
                          card.highlight ? "text-success" : "text-foreground"
                        }`}
                      >
                        {card.value}
                      </p>
                    )}
                  </div>
                </div>
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    card.highlight ? "bg-success/10" : "bg-primary/10"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      card.highlight ? "text-success" : "text-primary"
                    }`}
                  />
                </div>
              </div>
              {stats && (
                <p className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> View details →
                </p>
              )}
            </button>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Weekly Trend */}
        <Card className="border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">
              Weekly Milk Collection Trend (Litres)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart
                data={weekTrendData}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.92 0.008 252)"
                />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="VLCC"
                  stroke="oklch(0.495 0.126 248)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="MCC"
                  stroke="oklch(0.585 0.135 145)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fat vs SNF */}
        <Card className="border-border shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-foreground">
              VLCC vs MCC — Fat & SNF Averages
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={fatSnfData}
                margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.92 0.008 252)"
                />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="VLCC"
                  fill="oklch(0.495 0.126 248)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="MCC"
                  fill="oklch(0.585 0.135 145)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Collections */}
      <Card className="border-border shadow-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-foreground">
            Recent Collections
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recentRecords.length === 0 ? (
            <div
              data-ocid="dashboard.collections.empty_state"
              className="py-10 text-center text-muted-foreground text-sm"
            >
              No collection records yet. Add VLCC or MCC records to see them
              here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Farmer ID
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Center
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Type
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Date
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Qty (L)
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Fat %
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentRecords.map((r, i) => (
                    <tr
                      key={`${r.type}-${Number(r.id)}`}
                      data-ocid={`dashboard.recent.item.${i + 1}`}
                      className="border-b border-border/60 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium">{r.farmerId}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {r.centerName}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            r.type === "VLCC"
                              ? "bg-primary/10 text-primary"
                              : "bg-success/10 text-success"
                          }`}
                        >
                          {r.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {r.date}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {r.quantityLiters.toFixed(1)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {r.fatPercent.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
