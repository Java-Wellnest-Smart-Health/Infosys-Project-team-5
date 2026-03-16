import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Activity, Flame, Clock, Plus, Dumbbell, History, Droplets, Moon, Save, Filter, Utensils, X, Check, Target, TrendingUp } from 'lucide-react';
import HealthBlog from './HealthBlog';

export default function UserActivities({ onMetricUpdate }) {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);

    // Health Metrics state
    const [metrics, setMetrics] = useState({ waterLiters: 0, sleepHours: 0 });
    const [metricsLoading, setMetricsLoading] = useState(true);

    // Goal Progress state
    const [bmiHistory, setBmiHistory] = useState([]);
    const [bmiLoading, setBmiLoading] = useState(true);

    // Diet Plan state
    const [diet, setDiet] = useState(null);
    const [showDietPlan, setShowDietPlan] = useState(false);
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const [selectedDayTab, setSelectedDayTab] = useState(daysOfWeek[new Date().getDay()]);

    // Form state
    const [formData, setFormData] = useState({
        activityName: 'Morning Run',
        durationMinutes: '',
        caloriesBurned: '',
        category: 'Cardio'
    });

    const fetchActivities = async () => {
        try {
            const res = await api.get('/activities');
            setActivities(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMetrics = async () => {
        try {
            const res = await api.get('/metrics/today');
            setMetrics({
                waterLiters: res.data?.waterLiters || 0,
                sleepHours: res.data?.sleepHours || 0
            });
        } catch (err) {
            console.error(err);
        } finally {
            setMetricsLoading(false);
        }
    };

    const fetchDiet = async () => {
        try {
            const res = await api.get('/user/diet');
            setDiet(res.data);
        } catch (err) {
            console.error("No diet plan calculated yet", err);
        }
    };

    const fetchBmiHistory = async () => {
        try {
            const res = await api.get('/bmi/history');
            setBmiHistory(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error("Failed to fetch BMI history", err);
        } finally {
            setBmiLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
        fetchMetrics();
        fetchDiet();
        fetchBmiHistory();
    }, []);

    const getDietOptions = () => {
        let options = [];
        if (diet?.weeklySchedule) {
            const todayStr = daysOfWeek[new Date().getDay()];
            const todayPlan = diet.weeklySchedule.find(d => d.day === todayStr) || diet.weeklySchedule[0];
            if (todayPlan?.meals) {
                options = todayPlan.meals.map(m => {
                    const kcalMatch = m.food.match(/\((\d+)\s*kcal\)/i);
                    const kcal = kcalMatch ? parseInt(kcalMatch[1], 10) : 0;
                    return {
                        label: `${m.meal}: ${m.food.substring(0, 40)}... (${kcal} kcal)`,
                        value: `${m.meal}: ${m.food.substring(0, 40)}...`,
                        calories: kcal
                    };
                });
            }
        } else if (diet?.schedule) {
            options = diet.schedule.map(m => {
                const kcalMatch = m.food.match(/\((\d+)\s*kcal\)/i);
                const kcal = kcalMatch ? parseInt(kcalMatch[1], 10) : 0;
                return {
                    label: `${m.meal}: ${m.food.substring(0, 40)}... (${kcal} kcal)`,
                    value: `${m.meal}: ${m.food.substring(0, 40)}...`,
                    calories: kcal
                };
            });
        }
        return options.length > 0 ? options : [
            { label: "Healthy Meal (300 kcal)", value: "Healthy Meal", calories: 300 },
            { label: "Snack (150 kcal)", value: "Snack", calories: 150 }
        ];
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const isDiet = formData.category === 'Diet';
        const duration = isDiet ? 0 : parseInt(formData.durationMinutes, 10);
        const calories = parseInt(formData.caloriesBurned, 10);

        if (!formData.activityName) {
            alert('Please select or enter an activity/meal name.');
            return;
        }

        if (isNaN(duration) || isNaN(calories)) {
            alert('Please enter valid numbers for duration and calories.');
            return;
        }

        const payload = {
            activityName: formData.activityName,
            category: formData.category,
            durationMinutes: duration,
            caloriesBurned: calories
        };

        try {
            await api.post('/activities', payload);
            setShowForm(false);
            setFormData({ activityName: 'Morning Run', durationMinutes: '', caloriesBurned: '', category: 'Cardio' });
            fetchActivities(); // Refresh list
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to add activity. Check console logs.');
        }
    };

    const handleMetricUpdate = async (type) => {
        try {
            await api.post('/metrics/today', {
                waterLiters: Number(metrics.waterLiters),
                sleepHours: Number(metrics.sleepHours)
            });
            if (onMetricUpdate) onMetricUpdate();
            // highlight success briefly? Not strictly necessary if it just saves.
        } catch (err) {
            console.error("Failed to save metrics", err);
            alert("Failed to save metrics");
        }
    };

    const getTodayActivities = () => {
        const pastDate = new Date();
        pastDate.setHours(0, 0, 0, 0);
        return activities.filter(act => new Date(act.activityDate) >= pastDate);
    };

    const todayActivities = getTodayActivities();
    const workoutActivities = todayActivities.filter(act => act.category !== 'Diet');
    const dietActivities = todayActivities.filter(act => act.category === 'Diet');

    // Calculate Goal Progress
    const renderGoalProgress = () => {
        if (bmiLoading || bmiHistory.length === 0) return null;

        // Current BMI is the first in history (sorted desc usually, but let's check profile or assume latest is at index 0)
        // Ensure sorted by recordedAt desc just in case
        const sortedHistory = [...bmiHistory].sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));

        const currentBmi = sortedHistory[0].bmi;
        const initialBmi = sortedHistory[sortedHistory.length - 1].bmi;

        let targetBmi = null;
        let goalType = '';

        if (currentBmi > 24.9) {
            targetBmi = 24.9;
            goalType = 'Weight Loss';
        } else if (currentBmi < 18.5) {
            targetBmi = 18.5;
            goalType = 'Weight Gain';
        } else {
            targetBmi = currentBmi; // Maintenance
            goalType = 'Maintenance';
        }

        let progressPercentage = 0;
        let label = "Focus on healthy habits";

        if (goalType !== 'Maintenance') {
            // Find the most extreme BMI they started with, just in case they regressed
            let startBmi = initialBmi;
            let distanceCovered = 0;
            let totalJourney = 0;

            if (goalType === 'Weight Loss') {
                if (startBmi < currentBmi) startBmi = currentBmi; // Regressed entirely, 0%
                totalJourney = startBmi - targetBmi;
                distanceCovered = startBmi - currentBmi;
            } else if (goalType === 'Weight Gain') {
                if (startBmi > currentBmi) startBmi = currentBmi; // Regressed entirely, 0%
                totalJourney = targetBmi - startBmi;
                distanceCovered = currentBmi - startBmi;
            }

            if (totalJourney > 0) {
                progressPercentage = Math.round((distanceCovered / totalJourney) * 100);
            }

            // Cap at 0 and 100
            progressPercentage = Math.max(0, Math.min(100, progressPercentage));

            // If they are overachieving the target
            if ((goalType === 'Weight Loss' && currentBmi <= targetBmi) ||
                (goalType === 'Weight Gain' && currentBmi >= targetBmi)) {
                progressPercentage = 100;
            }
        } else {
            progressPercentage = 100;
        }

        const remainingPercentage = 100 - progressPercentage;

        return (
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl p-6 border border-indigo-100 shadow-sm relative overflow-hidden mt-8 mb-8">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 relative z-10 gap-4">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Target size={20} className="text-indigo-600" />
                            Goal Journey: {goalType}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Current BMI: <span className="font-bold text-gray-900">{currentBmi}</span>
                            {targetBmi !== currentBmi && <span className="mx-2 text-gray-300">|</span>}
                            {targetBmi !== currentBmi && `Target BMI: `}
                            {targetBmi !== currentBmi && <span className="font-bold text-gray-900">{targetBmi}</span>}
                        </p>
                    </div>
                </div>

                <div className="space-y-4 relative z-10 w-full max-w-2xl">
                    <div className="flex justify-between items-end">
                        <div>
                            <span className="text-3xl font-black text-indigo-700">{progressPercentage}%</span>
                            <span className="text-sm text-indigo-500 font-bold uppercase tracking-wider ml-2">Complete</span>
                        </div>
                        {progressPercentage < 100 && (
                            <div className="text-right">
                                <span className="text-lg font-bold text-gray-500">{remainingPercentage}%</span>
                                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider ml-1">Remaining</span>
                            </div>
                        )}
                    </div>

                    <div className="h-4 w-full bg-gray-200 rounded-full overflow-hidden flex">
                        <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000 ease-out flex items-center justify-end pr-2"
                            style={{ width: `${progressPercentage}%` }}
                        >
                            {progressPercentage > 10 && <TrendingUp size={12} className="text-white opacity-80" />}
                        </div>
                    </div>
                    {progressPercentage === 100 ? (
                        <p className="text-xs font-semibold text-green-600">🎉 Congratulations! You have reached your ideal BMI. Maintain your healthy habits!</p>
                    ) : (
                        <p className="text-xs font-semibold text-gray-500 text-center uppercase tracking-wide">Keep up the great work!</p>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            {/* Goal Progress Section */}
            {renderGoalProgress()}

            {/* Daily Health Log (Sleep / Water) */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <div className="flex justify-between items-center mb-6 relative z-10">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <Activity size={20} className="text-primary" />
                        Daily Health Log
                    </h3>
                    {diet && (
                        <button
                            onClick={() => setShowDietPlan(true)}
                            className="bg-green-100 hover:bg-green-200 text-green-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition"
                        >
                            <Utensils size={18} />
                            View Diet Plan
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Water Tracking */}
                    <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                                <Droplets size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Water Logged</p>
                                <div className="flex items-end gap-2">
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        className="w-20 bg-transparent text-3xl font-black text-gray-900 border-b-2 border-blue-200 focus:border-blue-500 focus:outline-none transition-colors px-1"
                                        value={metrics.waterLiters}
                                        onChange={(e) => setMetrics({ ...metrics, waterLiters: e.target.value })}
                                    />
                                    <span className="text-lg font-medium text-gray-500 mb-1">Liters</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => handleMetricUpdate('water')}
                            className="p-3 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors shrink-0"
                            title="Save Water Log"
                        >
                            <Save size={20} />
                        </button>
                    </div>

                    {/* Sleep Tracking */}
                    <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
                                <Moon size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-500 uppercase tracking-wide">Sleep Logged</p>
                                <div className="flex items-end gap-2">
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        className="w-20 bg-transparent text-3xl font-black text-gray-900 border-b-2 border-indigo-200 focus:border-indigo-500 focus:outline-none transition-colors px-1"
                                        value={metrics.sleepHours}
                                        onChange={(e) => setMetrics({ ...metrics, sleepHours: e.target.value })}
                                    />
                                    <span className="text-lg font-medium text-gray-500 mb-1">Hours</span>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => handleMetricUpdate('sleep')}
                            className="p-3 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-colors shrink-0"
                            title="Save Sleep Log"
                        >
                            <Save size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Activity size={20} className="text-primary" />
                    Today's Activity Summary
                </h3>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Calories Burned */}
                <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-lg shadow-orange-500/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-orange-100 text-sm font-medium mb-1">Calories Burned Today</p>
                            <h3 className="text-3xl font-bold">
                                {workoutActivities.reduce((sum, act) => sum + (act.caloriesBurned || 0), 0)} <span className="text-xl font-normal opacity-80">kcal</span>
                            </h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Flame size={24} />
                        </div>
                    </div>
                </div>

                {/* Calories Consumed */}
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg shadow-emerald-500/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-emerald-100 text-sm font-medium mb-1">Calories Consumed Today</p>
                            <h3 className="text-3xl font-bold">
                                {dietActivities.reduce((sum, act) => sum + (act.caloriesBurned || 0), 0)} <span className="text-xl font-normal opacity-80">kcal</span>
                            </h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Utensils size={24} />
                        </div>
                    </div>
                </div>

                {/* Total Duration */}
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-blue-100 text-sm font-medium mb-1">Workout Duration</p>
                            <h3 className="text-3xl font-bold">
                                {workoutActivities.reduce((sum, act) => sum + (act.durationMinutes || 0), 0)} <span className="text-xl font-normal opacity-80">min</span>
                            </h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Clock size={24} />
                        </div>
                    </div>
                </div>

                {/* Total Workouts */}
                <div className="bg-gradient-to-br from-primary to-primary-hover rounded-2xl p-6 text-white shadow-lg shadow-primary/20">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-green-100 text-sm font-medium mb-1">Total Workouts Today</p>
                            <h3 className="text-3xl font-bold">{workoutActivities.length}</h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Activity size={24} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between mb-6 border-b border-gray-100 pb-4">
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <History size={20} className="text-primary" />
                    Recent Activity History
                </h3>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary-hover px-4 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
                >
                    {showForm ? 'Cancel' : <><Plus size={16} /> Log Activity</>}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        {formData.category === 'Diet' ? <Utensils size={18} className="text-green-500" /> : <Dumbbell size={18} className="text-primary" />}
                        {formData.category === 'Diet' ? 'Log Food Consumption' : 'New Workout Session'}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium text-gray-700 block mb-1">
                                {formData.category === 'Diet' ? 'Meal from Diet Plan' : 'Activity Name (Exercise)'}
                            </label>
                            {formData.category === 'Diet' ? (
                                <select
                                    className="input-field"
                                    value={formData.activityName}
                                    onChange={e => {
                                        const val = e.target.value;
                                        const ops = getDietOptions();
                                        const selectedOpt = ops.find(o => o.value === val);
                                        setFormData({ 
                                            ...formData, 
                                            activityName: val, 
                                            caloriesBurned: selectedOpt ? selectedOpt.calories : '' 
                                        });
                                    }}
                                >
                                    <option value="" disabled>Select a meal...</option>
                                    {getDietOptions().map((opt, idx) => (
                                        <option key={idx} value={opt.value}>{opt.label}</option>
                                    ))}
                                    <option value="Other Food">Other Food / Cheat Meal</option>
                                </select>
                            ) : (
                                <select
                                    className="input-field"
                                    value={formData.activityName}
                                    onChange={e => setFormData({ ...formData, activityName: e.target.value })}
                                >
                                    <option value="Morning Run">Morning Run</option>
                                    <option value="Cycling">Cycling</option>
                                    <option value="Swimming">Swimming</option>
                                    <option value="Yoga Session">Yoga Session</option>
                                    <option value="Weightlifting">Weightlifting</option>
                                    <option value="HIIT Workout">HIIT Workout</option>
                                    <option value="Walking">Walking</option>
                                    <option value="Pilates">Pilates</option>
                                    <option value="Rowing">Rowing</option>
                                </select>
                            )}
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
                            <select
                                className="input-field"
                                value={formData.category}
                                onChange={e => {
                                    const newCat = e.target.value;
                                    const ops = getDietOptions();
                                    setFormData({ 
                                        ...formData, 
                                        category: newCat, 
                                        activityName: newCat === 'Diet' ? (ops[0] ? ops[0].value : 'Other Food') : 'Morning Run',
                                        caloriesBurned: newCat === 'Diet' ? (ops[0] ? ops[0].calories : '') : (formData.caloriesBurned)
                                    });
                                }}
                            >
                                <option>Cardio</option>
                                <option>Strength</option>
                                <option>Flexibility</option>
                                <option>Sports</option>
                                <option value="Diet">Diet / Food</option>
                            </select>
                        </div>
                        
                        {formData.category !== 'Diet' && (
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-1">Duration (minutes)</label>
                                <input
                                    type="number"
                                    required
                                    placeholder="30"
                                    min="1"
                                    className="input-field"
                                    value={formData.durationMinutes}
                                    onChange={e => setFormData({ ...formData, durationMinutes: e.target.value })}
                                />
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-medium text-gray-700 block mb-1">
                                {formData.category === 'Diet' ? 'Calories Consumed' : 'Calories Burned'}
                            </label>
                            <input
                                type="number"
                                required
                                placeholder={formData.category === 'Diet' ? "350" : "250"}
                                min="1"
                                className="input-field"
                                value={formData.caloriesBurned}
                                onChange={e => setFormData({ ...formData, caloriesBurned: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end">
                        <button type="submit" className="btn-primary w-auto px-8">Save Activity</button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="flex justify-center p-8">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : activities.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <Dumbbell size={48} className="mx-auto text-gray-300 mb-3" />
                    <h3 className="text-lg font-medium text-gray-900">No activities yet</h3>
                    <p className="text-gray-500 mt-1 max-w-sm mx-auto">Start logging your workouts to track your fitness journey and see your progress here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {activities.map(act => (
                        <div key={act.id} className={`bg-white p-5 rounded-2xl border ${act.category === 'Diet' ? 'border-green-100' : 'border-gray-100'} shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 hover:shadow-md transition-shadow`}>
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${
                                        act.category === 'Cardio' ? 'bg-orange-100 text-orange-600' :
                                        act.category === 'Strength' ? 'bg-blue-100 text-blue-600' :
                                        act.category === 'Flexibility' ? 'bg-purple-100 text-purple-600' :
                                        act.category === 'Diet' ? 'bg-green-100 text-green-600' :
                                        'bg-gray-100 text-gray-600'
                                    }`}>
                                    {act.category === 'Diet' ? <Utensils size={24} /> : <Activity size={24} />}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 max-w-sm truncate" title={act.activityName}>{act.activityName}</h4>
                                    <p className="text-sm text-gray-500">{new Date(act.activityDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div className="flex gap-6 sm:justify-end">
                                {act.category !== 'Diet' && (
                                    <div className="text-center sm:text-right">
                                        <p className="text-xs text-gray-500 uppercase font-semibold">Duration</p>
                                        <p className="font-bold text-gray-900">{act.durationMinutes} min</p>
                                    </div>
                                )}
                                <div className="text-center sm:text-right">
                                    <p className="text-xs text-gray-500 uppercase font-semibold">{act.category === 'Diet' ? 'Calories In' : 'Calories Out'}</p>
                                    <p className={`font-bold ${act.category === 'Diet' ? 'text-green-600' : 'text-orange-500'}`}>{act.caloriesBurned} kcal</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Diet Plan Modal Popup */}
            {showDietPlan && diet && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl relative">
                        {/* Header */}
                        <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex justify-between items-center z-10">
                            <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                                <div className="p-2 bg-green-100 text-green-700 rounded-xl">
                                    <Utensils size={20} />
                                </div>
                                Personalized Diet Plan
                            </h3>
                            <button
                                onClick={() => setShowDietPlan(false)}
                                className="p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900 rounded-full transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6 md:p-8 space-y-6">
                            {/* Top info */}
                            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 rounded-full blur-2xl -mr-10 -mt-10"></div>
                                <div className="relative z-10">
                                    <span className="text-xs px-3 py-1.5 bg-green-200 text-green-800 rounded-xl uppercase tracking-wider font-bold shadow-sm inline-block mb-3">
                                        Goal: {diet.fitnessGoal || 'Maintenance'}
                                    </span>
                                    <p className="text-green-800 font-medium">
                                        {diet.message}
                                    </p>
                                </div>
                            </div>

                            {/* Water and Sleep requirements */}
                            {(diet.compulsoryWater || diet.compulsorySleep) && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {diet.compulsoryWater && (
                                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center gap-4">
                                            <div className="p-3 bg-blue-100 text-blue-700 rounded-xl shadow-sm">
                                                <Droplets size={22} />
                                            </div>
                                            <div>
                                                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-800 mb-0.5">Daily Water</h4>
                                                <p className="text-gray-900 font-black text-lg">{diet.compulsoryWater}</p>
                                            </div>
                                        </div>
                                    )}
                                    {diet.compulsorySleep && (
                                        <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl flex items-center gap-4">
                                            <div className="p-3 bg-indigo-100 text-indigo-700 rounded-xl shadow-sm">
                                                <Moon size={22} />
                                            </div>
                                            <div>
                                                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-800 mb-0.5">Daily Sleep</h4>
                                                <p className="text-gray-900 font-black text-lg">{diet.compulsorySleep}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Meals Schedule (Legacy fallback) */}
                            {diet.schedule && !diet.weeklySchedule && (
                                <div>
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Meal Schedule</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {diet.schedule?.map((item, idx) => (
                                            <div key={idx} className="bg-gray-50 border border-gray-100 p-5 rounded-2xl hover:shadow-md transition">
                                                <h4 className="text-xs font-black uppercase tracking-wider text-primary mb-2">{item.meal}</h4>
                                                <p className="text-gray-700 font-medium leading-relaxed">{item.food}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Weekly Meals Schedule */}
                            {diet.weeklySchedule && (
                                <div>
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Daily Meal Schedule</h4>

                                    {/* Tabs */}
                                    <div className="flex overflow-x-auto gap-2 pb-2 mb-4 scrollbar-hide" style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}>
                                        {diet.weeklySchedule.map((dayPlan, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedDayTab(dayPlan.day)}
                                                className={`px-4 py-2 whitespace-nowrap rounded-xl text-sm font-bold transition-colors ${selectedDayTab === dayPlan.day
                                                    ? 'bg-primary text-white shadow-md'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {dayPlan.day}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Tab Content */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {diet.weeklySchedule
                                            .find(d => d.day === selectedDayTab)?.meals?.map((item, idx) => (
                                                <div key={idx} className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm hover:border-primary/50 transition">
                                                    <h4 className="text-xs font-black uppercase tracking-wider text-primary mb-2">{item.meal}</h4>
                                                    <p className="text-gray-700 font-medium leading-relaxed">{item.food}</p>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}

                            {/* Daily Tasks */}
                            {diet.dailyTasks?.length > 0 && (
                                <div className="pt-4 border-t border-gray-100">
                                    <h4 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">Recommended Daily Routine</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {diet.dailyTasks.map((task, idx) => (
                                            <div key={idx} className="flex items-start gap-3 bg-white border border-gray-200 p-4 rounded-xl shadow-sm hover:border-primary/50 transition">
                                                <div className="p-1 mt-0.5 bg-green-100 rounded-full text-green-600 shrink-0"><Check size={14} strokeWidth={3} /></div>
                                                <span className="text-sm font-semibold text-gray-700 leading-tight">{task}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>
                        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end shrink-0 rounded-b-3xl">
                            <button
                                onClick={() => setShowDietPlan(false)}
                                className="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-xl transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
