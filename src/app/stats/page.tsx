"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import {
  Activity,
  ChevronDown,
  Globe,
  RefreshCw,
  TrendingUp,
  Users,
  MousePointerClick,
  Award,
  Zap,
  BarChart3,
  PieChart,
  Monitor,
  Smartphone,
  ArrowLeft,
  CheckCircle2,
  Clock,
} from "lucide-react";

interface StatsData {
  range: string;
  granularity: string;
  startDate: string;
  onlineVisitors: number;
  totalVisitors: number;
  totalClicks: number;
  totalBids: number;
  conversionRate: string;
  bounceRate: string;
  avgSessionDuration: string;
  chartData: { time: string; visitors: number; clicks: number }[];
  channels: { name: string; count: number; color: string }[];
  topPages: { path: string; name: string; count: number }[];
  countries: { country: string; code: string; flag: string; count: number; percentage: number }[];
  browsers: { name: string; count: number; percentage: number; icon: string }[];
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("Last 24 hours");
  const [granularity, setGranularity] = useState("Hourly");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchStats = async () => {
    setIsRefreshing(true);
    try {
      const rangeKey =
        timeRange === "Last 7 days"
          ? "7d"
          : timeRange === "Last 30 days"
          ? "30d"
          : timeRange === "All time"
          ? "all"
          : "24h";

      const granKey = granularity.toLowerCase();
      const res = await fetch(`/api/stats?range=${rangeKey}&granularity=${granKey}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Failed to load stats:", err);
    } finally {
      setLoading(false);
      setTimeout(() => setIsRefreshing(false), 400);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, [timeRange, granularity]);

  const totalChannelCount = stats?.channels.reduce((acc, c) => acc + c.count, 0) || 1;
  const maxPageViews = stats?.topPages.reduce((max, p) => Math.max(max, p.count), 0) || 1;
  const maxChartVisitors = stats?.chartData.reduce((max, d) => Math.max(max, d.visitors), 0) || 10;

  return (
    <div className="min-h-screen bg-[#0d0d0f] text-zinc-100 flex flex-col font-sans selection:bg-peach selection:text-white">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* TOP BAR / CONTROLS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141418] border border-zinc-800 rounded-2xl p-3.5 sm:px-5 shadow-xl font-mono text-xs">
          {/* Left: Domain & Back Link */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-peach/10 border border-peach/30 text-peach font-bold">
              <Globe className="w-3.5 h-3.5" />
              <span>takemyspot.lol</span>
            </div>
          </div>

          {/* Right: Timeframe, Granularity & Refresh */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <select
                value={timeRange}
                onChange={(e) => {
                  const newRange = e.target.value;
                  setTimeRange(newRange);
                  if (newRange === "All time" || newRange === "Last 30 days" || newRange === "Last 7 days") {
                    if (granularity === "Hourly") setGranularity("Daily");
                  }
                }}
                className="appearance-none bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 pr-7 text-xs font-mono text-zinc-300 focus:border-peach outline-none cursor-pointer"
              >
                <option>Last 24 hours</option>
                <option>Last 7 days</option>
                <option>Last 30 days</option>
                <option>All time</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={granularity}
                onChange={(e) => setGranularity(e.target.value)}
                className="appearance-none bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 pr-7 text-xs font-mono text-zinc-300 focus:border-peach outline-none cursor-pointer"
              >
                <option>Hourly</option>
                <option>Daily</option>
                <option>Monthly</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            <button
              onClick={fetchStats}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="Refresh Stats"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-peach" : ""}`} />
            </button>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-800/60 text-emerald-400 font-bold shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Online {stats?.onlineVisitors ?? 1}</span>
            </div>
          </div>
        </div>

        {/* CORE METRICS GRID */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-1 shadow-lg">
            <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Visitors</span>
              <Users className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {(stats?.totalVisitors ?? 0).toLocaleString()}
            </div>
            <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> Real DB Total
            </div>
          </div>

          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-1 shadow-lg">
            <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Outbound Clicks</span>
              <MousePointerClick className="w-3.5 h-3.5 text-peach" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {(stats?.totalClicks ?? 0).toLocaleString()}
            </div>
            <div className="text-[10px] font-mono text-peach flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> Live Listing Clicks
            </div>
          </div>

          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-1 shadow-lg">
            <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Conversion</span>
              <Zap className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {stats?.conversionRate || "0.0%"}
            </div>
            <div className="text-[10px] font-mono text-zinc-500">
              Clicks per view
            </div>
          </div>

          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-1 shadow-lg">
            <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Bounce Rate</span>
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {stats?.bounceRate || "0.0%"}
            </div>
            <div className="text-[10px] font-mono text-emerald-400">
              Single-page visits
            </div>
          </div>

          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-1 shadow-lg">
            <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Session Time</span>
              <Clock className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {stats?.avgSessionDuration || "0m 0s"}
            </div>
            <div className="text-[10px] font-mono text-zinc-500">
              Avg time on site
            </div>
          </div>

          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-4 space-y-1 shadow-lg">
            <div className="text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Confirmed Bids</span>
              <Award className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {(stats?.totalBids ?? 0).toLocaleString()}
            </div>
            <div className="text-[10px] font-mono text-emerald-400">
              Active Outbids
            </div>
          </div>
        </div>

        {/* DYNAMIC VISITOR TREND CHART */}
        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between font-mono text-xs">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-peach" />
              <span className="font-bold text-sm text-white">
                Traffic & Visitors ({timeRange} · {granularity})
              </span>
            </div>

            <div className="flex items-center gap-4 text-zinc-400 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-peach" />
                <span>Visitors</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span>Clicks</span>
              </div>
            </div>
          </div>

          {/* SVG Line / Area Graph */}
          <div className="h-56 w-full relative pt-2">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 800 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="visitorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="0" x2="800" y2="0" stroke="#27272a" strokeDasharray="3 3" />
              <line x1="0" y1="50" x2="800" y2="50" stroke="#27272a" strokeDasharray="3 3" />
              <line x1="0" y1="100" x2="800" y2="100" stroke="#27272a" strokeDasharray="3 3" />
              <line x1="0" y1="150" x2="800" y2="150" stroke="#27272a" strokeDasharray="3 3" />
              <line x1="0" y1="200" x2="800" y2="200" stroke="#27272a" />

              {/* Area & Line path for Visitors */}
              {stats?.chartData && stats.chartData.length > 0 && (
                <>
                  <path
                    d={`M 0 200 ${stats.chartData
                      .map((d, i) => {
                        const count = stats.chartData.length;
                        const x = count > 1 ? (i / (count - 1)) * 800 : 400;
                        const y = 200 - (d.visitors / maxChartVisitors) * 180;
                        return `L ${x} ${y}`;
                      })
                      .join(" ")} L 800 200 Z`}
                    fill="url(#visitorGradient)"
                  />

                  <path
                    d={`M ${stats.chartData
                      .map((d, i) => {
                        const count = stats.chartData.length;
                        const x = count > 1 ? (i / (count - 1)) * 800 : 400;
                        const y = 200 - (d.visitors / maxChartVisitors) * 180;
                        return `${x} ${y}`;
                      })
                      .join(" L ")}`}
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Line path for Clicks */}
                  <path
                    d={`M ${stats.chartData
                      .map((d, i) => {
                        const count = stats.chartData.length;
                        const x = count > 1 ? (i / (count - 1)) * 800 : 400;
                        const y = 200 - (d.clicks / maxChartVisitors) * 180;
                        return `${x} ${y}`;
                      })
                      .join(" L ")}`}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                </>
              )}
            </svg>

            {/* Dynamic X-Axis Labels */}
            {stats?.chartData && stats.chartData.length > 0 && (
              <div className="flex justify-between text-[10px] font-mono text-zinc-500 mt-2 px-1">
                <span>{stats.chartData[0]?.time}</span>
                {stats.chartData.length > 2 && (
                  <span>{stats.chartData[Math.floor((stats.chartData.length - 1) / 2)]?.time}</span>
                )}
                <span>{stats.chartData[stats.chartData.length - 1]?.time}</span>
              </div>
            )}
          </div>
        </div>

        {/* TWO-COLUMN ANALYTICS BREAKDOWN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* TRAFFIC CHANNELS BREAKDOWN */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between font-mono">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-orange-400" />
                <span className="font-bold text-sm text-white">Traffic Sources</span>
              </div>
              <span className="text-xs text-zinc-500 font-mono">Channel Share</span>
            </div>

            <div className="space-y-3 pt-1">
              {stats?.channels.map((ch) => {
                const percent = Math.round((ch.count / totalChannelCount) * 100);
                return (
                  <div key={ch.name} className="space-y-1 font-mono text-xs">
                    <div className="flex items-center justify-between text-zinc-300">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ch.color }} />
                        <span>{ch.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-400">{ch.count}</span>
                        <span className="font-bold text-white w-10 text-right">{percent}%</span>
                      </div>
                    </div>

                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%`, backgroundColor: ch.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TOP PAGES & ROUTES */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between font-mono">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-400" />
                <span className="font-bold text-sm text-white">Top Pages & Routes</span>
              </div>
              <span className="text-xs text-zinc-500 font-mono">Pageviews</span>
            </div>

            <div className="space-y-3 pt-1">
              {stats?.topPages.map((page) => {
                const percent = Math.round((page.count / maxPageViews) * 100);
                return (
                  <div key={page.path} className="space-y-1 font-mono text-xs">
                    <div className="flex items-center justify-between text-zinc-300">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400">
                          {page.path}
                        </span>
                        <span className="truncate text-zinc-300">{page.name}</span>
                      </div>
                      <span className="font-bold text-white shrink-0">{page.count} views</span>
                    </div>

                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* TWO-COLUMN GEOGRAPHIC & BROWSER BREAKDOWN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* TOP COUNTRIES */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between font-mono">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm text-white">Top Countries</span>
              </div>
              <span className="text-xs text-zinc-500 font-mono">Geographic Split</span>
            </div>

            <div className="space-y-2.5 font-mono text-xs pt-1">
              {stats?.countries.map((c) => (
                <div key={c.code} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base leading-none">{c.flag}</span>
                    <span className="text-zinc-300 truncate">{c.country}</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-24 sm:w-32 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${c.percentage}%` }}
                      />
                    </div>
                    <span className="font-bold text-white w-10 text-right">{c.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DEVICES & BROWSERS */}
          <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between font-mono">
              <div className="flex items-center gap-2">
                <Monitor className="w-4 h-4 text-purple-400" />
                <span className="font-bold text-sm text-white">Devices & Browsers</span>
              </div>
              <span className="text-xs text-zinc-500 font-mono">Client Info</span>
            </div>

            <div className="space-y-2.5 font-mono text-xs pt-1">
              {stats?.browsers.map((b) => (
                <div key={b.name} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {b.icon === "safari" ? (
                      <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                    ) : (
                      <Monitor className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                    <span className="text-zinc-300 truncate">{b.name}</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="w-24 sm:w-32 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${b.percentage}%` }}
                      />
                    </div>
                    <span className="font-bold text-white w-10 text-right">{b.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* OUTBID CONVERSION PIPELINE GOALS */}
        <div className="bg-[#141418] border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl font-mono">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-peach" />
              <span className="font-bold text-sm text-white">Conversion & Outbid Goals</span>
            </div>
            <span className="text-xs text-zinc-500">Performance Funnel</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 space-y-1">
              <div className="text-zinc-400 flex items-center justify-between">
                <span>1. Views ({timeRange})</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-lg font-bold text-white">{(stats?.totalVisitors ?? 0).toLocaleString()}</div>
              <div className="text-[10px] text-zinc-500">Top of Funnel</div>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 space-y-1">
              <div className="text-zinc-400 flex items-center justify-between">
                <span>2. Outbound Clicks</span>
                <MousePointerClick className="w-3.5 h-3.5 text-peach" />
              </div>
              <div className="text-lg font-bold text-white">{(stats?.totalClicks ?? 0).toLocaleString()}</div>
              <div className="text-[10px] text-peach font-bold">{stats?.conversionRate || "0.0%"} Click-through</div>
            </div>

            <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 space-y-1">
              <div className="text-zinc-400 flex items-center justify-between">
                <span>3. Confirmed Outbids</span>
                <Zap className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-lg font-bold text-white">{(stats?.totalBids ?? 0).toLocaleString()}</div>
              <div className="text-[10px] text-amber-400 font-bold">Paid Leaderboard Claims</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
