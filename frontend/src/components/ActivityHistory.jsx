import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Activity, Flame, Clock, Dumbbell, Filter, History } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ActivityHistory() {
    const [activities, setActivities] = useState([]);
    const [timeFilter, setTimeFilter] = useState('1 Week');
    const [viewMode, setViewMode] = useState('history');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivities = async () => {
            try {
                const res = await api.get('/activities/my-activities');
                setActivities(res.data);
            } catch (err) {
                console.error("Failed to fetch activities", err);
            } finally {
                setLoading(false);
            }
        };

        fetchActivities();
    }, []);

    const getFilteredActivities = () => {
        if (timeFilter === 'All Time') return activities;

        const now = new Date();
        const pastDate = new Date();

        switch (timeFilter) {
            case 'Today':
                break;
            case '1 Day':
                pastDate.setDate(now.getDate() - 1);
                break;
            case '3 Days':
                pastDate.setDate(now.getDate() - 3);
                break;
            case '1 Week':
                pastDate.setDate(now.getDate() - 7);
                break;
            case '1 Month':
                pastDate.setMonth(now.getMonth() - 1);
                break;
            default:
                break;
        }

        pastDate.setHours(0, 0, 0, 0);
        return activities.filter(act => new Date(act.activityDate) >= pastDate);
    };

    const filteredActivities = getFilteredActivities();

    // Group activities by date for the chart
    const chartDataMap = {};
    filteredActivities.forEach(act => {
        const dateObj = new Date(act.activityDate);
        const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        if (!chartDataMap[dateStr]) {
            chartDataMap[dateStr] = { date: dateStr, calories: 0, duration: 0 };
        }
        chartDataMap[dateStr].calories += (act.caloriesBurned || 0);
        chartDataMap[dateStr].duration += (act.durationMinutes || 0);
    });

    // Convert map to sorted array
    const chartData = Object.values(chartDataMap).sort((a, b) => {
        return new Date(a.date) - new Date(b.date);
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3 mb-2">
                            <History className="text-primary" size={28} />
                            Activity History
                        </h2>
                        <p className="text-gray-500 font-medium">Review your past performance and metrics.</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Filter size={16} className="text-gray-500" />
                        <select
                            value={timeFilter}
                            onChange={(e) => setTimeFilter(e.target.value)}
                            className="bg-white border text-gray-700 text-sm font-bold rounded-xl focus:ring-2 focus:ring-primary focus:border-primary block p-2.5 outline-none shadow-sm cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                            <option value="Today">Today</option>
                            <option value="1 Day">Last 1 Day</option>
                            <option value="3 Days">Last 3 Days</option>
                            <option value="1 Week">Last 1 Week</option>
                            <option value="1 Month">Last 1 Month</option>
                            <option value="All Time">All Time</option>
                        </select>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                    <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20 transform hover:-translate-y-1 transition-all duration-300">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-orange-100 text-sm font-bold tracking-wide mb-1 uppercase">Total Calories</p>
                                <h3 className="text-4xl font-black tracking-tight">
                                    {filteredActivities.reduce((sum, act) => sum + (act.caloriesBurned || 0), 0)} <span className="text-lg font-bold opacity-80">kcal</span>
                                </h3>
                            </div>
                            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                                <Flame size={28} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20 transform hover:-translate-y-1 transition-all duration-300">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-blue-100 text-sm font-bold tracking-wide mb-1 uppercase">Total Duration</p>
                                <h3 className="text-4xl font-black tracking-tight">
                                    {filteredActivities.reduce((sum, act) => sum + (act.durationMinutes || 0), 0)} <span className="text-lg font-bold opacity-80">min</span>
                                </h3>
                            </div>
                            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                                <Clock size={28} />
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-primary to-primary-hover rounded-2xl p-6 text-white shadow-lg shadow-primary/20 transform hover:-translate-y-1 transition-all duration-300">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-blue-50 text-sm font-bold tracking-wide mb-1 uppercase">Total Workouts</p>
                                <h3 className="text-4xl font-black tracking-tight">
                                    {filteredActivities.length} <span className="text-lg font-bold opacity-80">sessions</span>
                                </h3>
                            </div>
                            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                                <Dumbbell size={28} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* View Toggle */}
                <div className="flex bg-gray-100 p-1 rounded-xl w-fit mb-6">
                    <button
                        onClick={() => setViewMode('history')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'history' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Show History
                    </button>
                    <button
                        onClick={() => setViewMode('graph')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'graph' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Graph Based History
                    </button>
                </div>

                {/* Content Section */}
                {viewMode === 'graph' ? (
                    chartData.length > 0 ? (
                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                                <Activity size={18} className="text-primary" />
                                Calories Burned Over Time
                            </h3>
                            <div style={{ width: '100%', height: 350 }}>
                                <ResponsiveContainer>
                                    <BarChart
                                        data={chartData}
                                        margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                        <XAxis
                                            dataKey="date"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#6B7280', fontSize: 12, fontWeight: 600 }}
                                            dx={-10}
                                        />
                                        <Tooltip
                                            cursor={{ fill: '#F3F4F6' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', fontWeight: 'bold' }}
                                        />
                                        <Bar
                                            dataKey="calories"
                                            fill="#0ea5e9"
                                            radius={[6, 6, 0, 0]}
                                            barSize={40}
                                            name="Calories (kcal)"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-50 rounded-2xl p-12 text-center border border-gray-100">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100">
                                <Activity className="text-gray-400" size={24} />
                            </div>
                            <h4 className="text-lg font-bold text-gray-900 mb-1">No activity data</h4>
                            <p className="text-gray-500">There are no logged activities for the selected time period.</p>
                        </div>
                    )
                ) : (
                    <div className="space-y-4">
                        {filteredActivities.length > 0 ? (
                            filteredActivities.map((act, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-primary/30 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                            <Dumbbell size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">{act.activityName}</h4>
                                            <p className="text-sm text-gray-500">{new Date(act.activityDate).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-6 text-right">
                                        {act.durationMinutes > 0 && (
                                            <div>
                                                <p className="text-xs text-gray-400 font-bold uppercase">Duration</p>
                                                <p className="font-bold text-gray-900">{act.durationMinutes} min</p>
                                            </div>
                                        )}
                                        {act.caloriesBurned > 0 && (
                                            <div>
                                                <p className="text-xs text-gray-400 font-bold uppercase">Calories</p>
                                                <p className="font-bold text-orange-500">{act.caloriesBurned} kcal</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="bg-gray-50 rounded-2xl p-12 text-center border border-gray-100">
                                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm border border-gray-100">
                                    <History className="text-gray-400" size={24} />
                                </div>
                                <h4 className="text-lg font-bold text-gray-900 mb-1">No activities logged</h4>
                                <p className="text-gray-500">There are no records for the selected time period.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
