import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { EmotionRecord } from '../services/historyService';
import { format } from 'date-fns';

interface MoodChartProps {
    history: EmotionRecord[];
}

const MoodChart = ({ history }: MoodChartProps) => {
    if (!history || history.length === 0) {
        return (
            <div className="text-center text-gray-400 py-8 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                <p>No mood history yet. Start scanning to see your journey!</p>
            </div>
        );
    }

    // Map emotions to a numeric "Vibe Score" for visualization
    // High energy/positive = higher score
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

    const data = history.map(record => ({
        time: record.timestamp ? format(record.timestamp.toDate(), 'h:mm a') : '',
        score: getVibeScore(record.emotion),
        emotion: record.emotion,
        quote: record.quote
    }));

    return (
        <div className="w-full h-[300px] bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm p-4">
            <h3 className="text-xl font-semibold text-white mb-4 pl-2">Your Vibe Journey</h3>
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorVibe" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis
                        dataKey="time"
                        stroke="#9ca3af"
                        tick={{ fill: '#9ca3af', fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                        itemStyle={{ color: '#e5e7eb' }}
                        labelStyle={{ color: '#9ca3af', marginBottom: '4px' }}
                        formatter={(value: any, name: any, props: any) => [props.payload.emotion, 'Emotion']}
                    />
                    <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#818cf8"
                        fillOpacity={1}
                        fill="url(#colorVibe)"
                        strokeWidth={3}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};

export default MoodChart;
