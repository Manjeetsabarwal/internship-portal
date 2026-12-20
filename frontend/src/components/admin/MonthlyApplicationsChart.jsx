import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const MONTH_ORDER = [
    "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

function getMonthIndex(monthKey) {
    if (!monthKey) return 99;
    const str = String(monthKey).toUpperCase().trim();

    // Check numeric string (1-12 or 01-12)
    const num = parseInt(str, 10);
    if (!isNaN(num) && num >= 1 && num <= 12) {
        return num - 1;
    }

    // Check 3-letter month code
    const shortName = str.substring(0, 3);
    const index = MONTH_ORDER.indexOf(shortName);
    if (index !== -1) return index;

    // Check full month name
    const fullMonths = [
        "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
        "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
    ];
    return fullMonths.indexOf(str);
}

function MonthlyApplicationsChart({ data }) {
    // Build a map of 12 months initialized to 0
    const countsMap = Array(12).fill(0);

    if (data && typeof data === "object") {
        if (Array.isArray(data)) {
            data.forEach(item => {
                const monthKey = item.month || item.name || item.date;
                const val = Number(item.applications || item.count || item.value || 0);
                const idx = getMonthIndex(monthKey);
                if (idx >= 0 && idx < 12) {
                    countsMap[idx] = val;
                }
            });
        } else {
            Object.entries(data).forEach(([monthKey, val]) => {
                const idx = getMonthIndex(monthKey);
                if (idx >= 0 && idx < 12) {
                    countsMap[idx] = Number(val || 0);
                }
            });
        }
    }

    // Construct chartData strictly ordered JAN -> DEC
    const chartData = MONTH_ORDER.map((monthCode, idx) => ({
        month: monthCode,
        applications: countsMap[idx]
    }));

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm h-[320px]">
            <h3 className="text-xs font-bold text-slate-900 mb-3 uppercase tracking-wider">
                Monthly Submissions Trend
            </h3>
            <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ left: -25 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis
                            dataKey="month"
                            stroke="#94A3B8"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#94A3B8"
                            fontSize={10}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            cursor={{ fill: '#F8FAFC', opacity: 0.8 }}
                            contentStyle={{
                                backgroundColor: "#ffffff",
                                borderRadius: "8px",
                                border: "1px solid #E2E8F0",
                                fontSize: "11px",
                                fontWeight: "600",
                                color: "#0F172A"
                            }}
                        />
                        <Bar
                            dataKey="applications"
                            fill="#2563EB"
                            radius={[4, 4, 0, 0]}
                            maxBarSize={24}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export default MonthlyApplicationsChart;