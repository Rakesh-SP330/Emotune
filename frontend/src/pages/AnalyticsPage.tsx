import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User } from 'firebase/auth';
import { getHistory, type EmotionRecord } from '../services/historyService';
import MoodChart from '../components/MoodChart';
import { ArrowLeft, BarChart2, Calendar, Clock, Activity, LogOut } from 'lucide-react';
import { format } from 'date-fns';
import { signOut } from 'firebase/auth';
import { auth } from '../firebaseConfig';

interface AnalyticsPageProps {
    user: User;
}

export default function AnalyticsPage({ user }: AnalyticsPageProps) {
    const navigate = useNavigate();
    const [history, setHistory] = useState<EmotionRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            if (user) {
                try {
                    const data = await getHistory(user.uid);
                    setHistory(data);
                } catch (error) {
                    console.error("Failed to load history", error);
                } finally {
                    setLoading(false);
                }
            }
        };
        fetchHistory();
    }, [user]);

    const handleSignOut = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-950 text-white p-4 md:p-8">
            <div className="w-[95%] mx-auto max-w-7xl">
                {/* Header */}
                <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <ArrowLeft size={24} />
                        </button>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            <BarChart2 className="text-indigo-400" />
                            Analytics Dashboard
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:block text-right border-l border-white/10 pl-4">
                            <p className="text-xs text-gray-400">Logged in as</p>
                            <p className="text-sm font-semibold">{user.displayName || user.email?.split('@')[0]}</p>
                        </div>
                        <button
                            onClick={handleSignOut}
                            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors text-gray-300 hover:text-white"
                            title="Sign Out"
                        >
                            <LogOut size={20} />
                        </button>
                    </div>
                </header>

                {loading ? (
                    <div className="flex justify-center items-center h-[50vh]">
                        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

                        {/* Chart Section */}
                        <section className="bg-gray-900/50 border border-white/10 rounded-3xl p-6 shadow-xl backdrop-blur-md">
                            <h2 className="text-xl font-semibold mb-6">Mood Trend (Last 50 Scans)</h2>
                            <div className="h-[400px]">
                                <MoodChart history={history} />
                            </div>
                        </section>

                        {/* History Table */}
                        <section className="bg-gray-900/50 border border-white/10 rounded-3xl p-6 shadow-xl backdrop-blur-md overflow-hidden">
                            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                                <Activity size={20} className="text-indigo-400" />
                                Recent History
                            </h2>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-white/10 text-gray-400 text-sm uppercase tracking-wider">
                                            <th className="p-4 font-medium">Date</th>
                                            <th className="p-4 font-medium">Time</th>
                                            <th className="p-4 font-medium">Emotion</th>
                                            <th className="p-4 font-medium">Confidence</th>
                                            <th className="p-4 font-medium hidden md:table-cell">Quote</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {history.slice().reverse().map((record) => (
                                            <tr key={record.id} className="hover:bg-white/5 transition-colors">
                                                <td className="p-4 flex items-center gap-2">
                                                    <Calendar size={16} className="text-gray-500" />
                                                    {record.timestamp ? format(record.timestamp.toDate(), 'MMM d, yyyy') : '-'}
                                                </td>
                                                <td className="p-4 text-gray-300">
                                                    <div className="flex items-center gap-2">
                                                        <Clock size={16} className="text-gray-500" />
                                                        {record.timestamp ? format(record.timestamp.toDate(), 'h:mm:ss a') : '-'}
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase
                             ${record.emotion === 'happy' ? 'bg-green-500/20 text-green-300 border-green-500/30 border' :
                                                            record.emotion === 'sad' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30 border' :
                                                                record.emotion === 'angry' ? 'bg-red-500/20 text-red-300 border-red-500/30 border' :
                                                                    'bg-gray-500/20 text-gray-300 border-gray-500/30 border'
                                                        }
                           `}>
                                                        {record.emotion}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-indigo-500 rounded-full"
                                                                style={{ width: `${(record.confidence * 100).toFixed(0)}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-gray-400">{(record.confidence * 100).toFixed(0)}%</span>
                                                    </div>
                                                </td>
                                                <td className="p-4 text-sm text-gray-500 italic hidden md:table-cell truncate max-w-[300px]">
                                                    "{record.quote}"
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {history.length === 0 && (
                                    <div className="p-8 text-center text-gray-500">
                                        No history found. Start scanning your emotions!
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>
                )}
            </div>
        </div>
    );
}
