import {
    AreaChart, Area,
    BarChart, Bar,
    LineChart, Line,
    ComposedChart,
    PieChart, Pie,
    XAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import type { EmotionRecord } from '../services/historyService';
import { format } from 'date-fns';

interface AnalyticsChartsProps {
    history: EmotionRecord[];
}

const getVibeScore = (emotion: string) => {
    const scores: { [key: string]: number } = {
        'happy': 100,
        'surprise': 85,
        'neutral': 60,
        'calm': 50,
        'sad': 30,
        'fear': 20,
        'angry': 10,
        'disgust': 5
    };
    return scores[emotion.toLowerCase()] || 50;
};

const getColor = (score: number) => {
    if (score >= 80) return '#4ade80'; // Green
    if (score >= 50) return '#60a5fa'; // Blue
    if (score >= 30) return '#fbbf24'; // Yellow
    return '#f87171'; // Red
};

// Helper for emotion colors
const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
        'happy': '#4ade80',    // Green
        'surprise': '#facc15', // Yellow
        'neutral': '#9ca3af',  // Gray
        'calm': '#60a5fa',     // Blue
        'sad': '#818cf8',      // Indigo
        'fear': '#c084fc',     // Purple
        'angry': '#f87171',    // Red
        'disgust': '#fbbf24'   // Amber
    };
    return colors[emotion.toLowerCase()] || '#94a3b8';
};

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        // Handle Pie Chart tooltip which has different structure
        const data = payload[0].payload;
        const name = payload[0].name;

        // Check if it's Pie data (we use 'name' for emotion in pie data)
        if (name && !label) {
            return (
                <div className="bg-gray-900 border border-white/10 p-4 rounded-xl shadow-xl backdrop-blur-sm">
                    <p className="text-white font-semibold capitalize flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].fill }}></span>
                        {name}
                    </p>
                    <p className="text-gray-400 text-xs mt-1">Count: {payload[0].value}</p>
                </div>
            );
        }

        return (
            <div className="bg-gray-900 border border-white/10 p-4 rounded-xl shadow-xl backdrop-blur-sm">
                <p className="text-gray-400 text-xs mb-1">{label}</p>
                <p className="text-white font-semibold capitalize flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: payload[0].stroke || payload[0].fill }}></span>
                    {payload[0].payload.emotion}
                </p>
                <p className="text-indigo-400 text-xs mt-1">Vibe Score: {payload[0].value}</p>
            </div>
        );
    }
    return null;
};

export default function AnalyticsCharts({ history }: AnalyticsChartsProps) {
    if (!history || history.length === 0) {
        return (
            <div className="text-center text-gray-400 py-12 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
                <p>No mood history available for charts.</p>
            </div>
        );
    }

    // Prepare data
    // history comes in sorted Oldest -> Newest (from historyService)
    const chartData = history.map(record => ({
        time: record.timestamp ? format(record.timestamp.toDate(), 'h:mm a') : '',
        date: record.timestamp ? format(record.timestamp.toDate(), 'MMM d') : '',
        score: getVibeScore(record.emotion),
        emotion: record.emotion,
        quote: record.quote
    }));

    // Slice for different views
    // We want the LATEST N records => take from the END of the array
    const last5Raw = chartData.slice(-5);
    const last10 = chartData.slice(-10);
    const last20 = chartData.slice(-20);

    // Aggregate data for Pie Chart (Last 5)
    const emotionCounts: { [key: string]: number } = {};
    last5Raw.forEach(item => {
        const emotion = item.emotion;
        emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });

    const pieData = Object.keys(emotionCounts).map(key => ({
        name: key,
        value: emotionCounts[key]
    }));

    return (
        <div className="space-y-8">

            {/* Top Row: Snapshot (Pie) & Short Trend (Bar) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Last 5 - Pie Chart (Emotion Mix) */}
                <div className="bg-gray-900/50 border border-white/10 rounded-3xl p-6 shadow-xl backdrop-blur-md">
                    <h3 className="text-xl font-semibold mb-2 flex items-center gap-2 text-white">
                        <span className="p-1.5 bg-blue-500/20 rounded-lg text-blue-400 text-xs font-bold">LATEST 5</span>
                        Emotion Mix
                    </h3>
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={110}
                                    paddingAngle={0}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={getEmotionColor(entry.name)} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Last 10 - Bar Chart (Short Term Trend) */}
                <div className="bg-gray-900/50 border border-white/10 rounded-3xl p-6 shadow-xl backdrop-blur-md">
                    <h3 className="text-xl font-semibold mb-2 flex items-center gap-2 text-white">
                        <span className="p-1.5 bg-pink-500/20 rounded-lg text-pink-400 text-xs font-bold">LAST 10</span>
                        Short Term Trend
                    </h3>
                    <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={last10}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                                <XAxis dataKey="time" stroke="#9ca3af" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'white', opacity: 0.05 }} />
                                <Bar dataKey="score" radius={[8, 8, 8, 8]}>
                                    {last10.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={getColor(entry.score)} fillOpacity={0.8} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Bottom Row: Vibe Equalizer (Composed "Audio Visualizer") */}
            <div className="bg-gray-900/50 border border-white/10 rounded-3xl p-6 shadow-xl backdrop-blur-md">
                <h3 className="text-xl font-semibold mb-2 flex items-center gap-2 text-white">
                    <span className="p-1.5 bg-purple-500/20 rounded-lg text-purple-400 text-xs font-bold">LAST 20</span>
                    Vibe Equalizer (Long Term)
                </h3>
                <div className="h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={last20}>
                            <defs>
                                <linearGradient id="colorScorePurple" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#c084fc" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                            <XAxis
                                dataKey="time"
                                stroke="#9ca3af"
                                tick={{ fontSize: 10 }}
                                tickLine={false}
                                axisLine={false}
                                minTickGap={30}
                            />
                            <Tooltip content={<CustomTooltip />} />

                            {/* Visualizer Effect: Bars + Area + Line */}
                            <Bar dataKey="score" barSize={8} fill="#c084fc" fillOpacity={0.3} radius={[4, 4, 0, 0]} />
                            <Area
                                type="monotone"
                                dataKey="score"
                                stroke="#d8b4fe"
                                strokeWidth={0}
                                fillOpacity={1}
                                fill="url(#colorScorePurple)"
                            />
                            <Line
                                type="monotone"
                                dataKey="score"
                                stroke="#ffffff"
                                strokeWidth={2}
                                dot={{ r: 4, fill: '#1f2937', stroke: '#fff', strokeWidth: 2 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
