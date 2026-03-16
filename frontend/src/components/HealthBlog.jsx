import React, { useState } from 'react';
import { BookOpen, Clock, ChevronRight, Heart, Activity, Apple, X, Droplets, User, Dumbbell, Sun, ShieldCheck, CheckSquare, Zap, Coffee } from 'lucide-react';

const getDynamicDate = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() - offsetDays);
    if (offsetDays === 0) return "Today";
    if (offsetDays === 1) return "Yesterday";
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const blogPosts = [
    {
        id: 1,
        title: "The Science of Better Sleep",
        summary: "Discover how quality rest accelerates recovery and boosts your daily energy levels.",
        content: "Sleep is perhaps the most critical component of any fitness journey, yet it's often the most neglected. During deep sleep, your body releases growth hormone, which stimulates muscle repair and growth. Furthermore, lack of sleep can increase cortisol levels (a stress hormone), which can lead to muscle breakdown and fat storage.\n\nTips for better sleep include:\n- Maintaining a consistent sleep schedule, even on weekends.\n- Ending screen time at least an hour before bed.\n- Keeping your bedroom cool and dark.\n- Avoiding heavy meals and caffeine late in the day.",
        category: "Recovery",
        readTime: "5 min",
        image: "/images/blogs/sleep.png",
        icon: <Clock size={24} className="text-indigo-500" />,
        bgColor: "bg-indigo-50",
        borderColor: "border-indigo-100",
        textColor: "text-indigo-700"
    },
    {
        id: 2,
        title: "Understanding Macros",
        summary: "A beginner's guide to balancing proteins, fats, and carbs for optimal performance.",
        content: "Macronutrients—proteins, carbohydrates, and fats—are the building blocks of your diet. \n\n**Proteins** are essential for muscle repair and growth. Aim for lean sources like chicken, fish, tofu, and legumes.\n**Carbohydrates** are your body's primary energy source. Focus on complex carbs like whole grains, sweet potatoes, and oats, which provide sustained energy.\n**Fats** are vital for hormone production and joint health. Incorporate healthy fats from avocados, nuts, seeds, and olive oil.\n\nFinding the right balance depends on your specific goals, whether it's weight loss, muscle gain, or maintenance.",
        category: "Nutrition",
        readTime: "7 min",
        image: "/images/blogs/nutrition.png",
        icon: <Apple size={24} className="text-green-500" />,
        bgColor: "bg-green-50",
        borderColor: "border-green-100",
        textColor: "text-green-700"
    },
    {
        id: 3,
        title: "HIIT vs. Steady State Cardio",
        summary: "Which cardiovascular training method is right for your specific fitness goals?",
        content: "When it comes to cardiovascular training, the two most popular methods are High-Intensity Interval Training (HIIT) and Low-Intensity Steady State (LISS) cardio.\n\n**HIIT** involves short bursts of near-maximum effort followed by periods of rest. It's incredibly time-efficient and can boost your metabolism for hours after the workout, making it excellent for fat loss.\n\n**LISS** involves maintaining a steady, moderate heart rate for a longer duration (e.g., jogging, cycling). It's less taxing on the nervous system, great for building base endurance, and aids in active recovery.\n\nThe best approach often combines both, tailored to your fitness level and recovery capacity.",
        category: "Workout",
        readTime: "6 min",
        image: "/images/blogs/hiit.png",
        icon: <Activity size={24} className="text-orange-500" />,
        bgColor: "bg-orange-50",
        borderColor: "border-orange-100",
        textColor: "text-orange-700"
    },
    {
        id: 4,
        title: "Mindfulness in Fitness",
        summary: "How the mind-muscle connection can completely transform your daily workouts.",
        content: "Mindfulness isn't just for meditation; it's a powerful tool in the gym. The 'mind-muscle connection' refers to consciously focusing on the specific muscle you are trying to target during an exercise.\n\nInstead of just going through the motions to move a weight from point A to point B, concentrate on the contraction and stretch of the muscle. This intentional focus increases muscle activation, leading to better results and a reduced risk of injury.\n\nTry closing your eyes during your next set and visualize the muscle fibers working. You'll likely find that you need less weight to achieve a much better stimulus.",
        category: "Wellness",
        readTime: "4 min",
        image: "/images/blogs/yoga.png",
        icon: <Heart size={24} className="text-rose-500" />,
        bgColor: "bg-rose-50",
        borderColor: "border-rose-100",
        textColor: "text-rose-700"
    },
    {
        id: 5,
        title: "The Power of Hydration",
        summary: "Why drinking enough water is crucial for muscle function and fat loss.",
        content: "Water makes up about 60% of your body weight and is involved in almost every bodily function. When it comes to fitness, hydration is key for performance and recovery.\n\nEven mild dehydration can significantly decrease strength, endurance, and coordination. Moreover, water is necessary for metabolizing stored fat; a process called lipolysis.\n\nTips to stay hydrated:\n- Drink a glass of water first thing in the morning.\n- Keep a reusable water bottle with you throughout the day.\n- Consume water-rich fruits and vegetables like watermelon and cucumbers.",
        category: "Nutrition",
        readTime: "4 min",
        image: "/images/blogs/hydration.png",
        icon: <Droplets size={24} className="text-blue-500" />,
        bgColor: "bg-blue-50",
        borderColor: "border-blue-100",
        textColor: "text-blue-700"
    },
    {
        id: 6,
        title: "Stretching and Flexibility",
        summary: "Incorporate dynamic and static stretching to prevent injuries and improve mobility.",
        content: "Flexibility is a crucial aspect of overall fitness that is often overshadowed by strength and cardiovascular training. However, maintaining good mobility and flexibility helps prevent injuries, improves posture, and can even enhance strength by allowing for a greater range of motion.\n\n**Dynamic Stretching** involves movement and is best done before a workout to prepare the muscles and joints. Examples include arm circles, leg swings, and walking lunges.\n\n**Static Stretching** involves holding a stretch for a period (e.g., 20-30 seconds) and is most effective after a workout when your muscles are already warm. It helps lengthen muscles and aids in recovery.",
        category: "Recovery",
        readTime: "5 min",
        image: "/images/blogs/yoga.png",
        icon: <User size={24} className="text-teal-500" />,
        bgColor: "bg-teal-50",
        borderColor: "border-teal-100",
        textColor: "text-teal-700"
    },
    {
        id: 7,
        title: "Importance of Progressive Overload",
        summary: "The fundamental principle required for continuous muscle growth and strength gains.",
        content: "If you keep doing the same workout with the same weight and the same number of reps, your body will adapt and progress will stall. This is where progressive overload comes in.\n\n**Progressive Overload** is the gradual increase of stress placed upon the body during exercise training. You must continually force your muscles to work harder than they're used to.\n\nYou can achieve this by:\n- Increasing the weight lifted.\n- Increasing the number of repetitions.\n- Increasing the number of sets.\n- Decreasing rest time between sets.\n- Improving your form and control during the exercise.",
        category: "Workout",
        readTime: "6 min",
        image: "/images/blogs/hiit.png",
        icon: <Dumbbell size={24} className="text-zinc-500" />,
        bgColor: "bg-zinc-50",
        borderColor: "border-zinc-100",
        textColor: "text-zinc-700"
    },
    {
        id: 8,
        title: "Managing Stress for Better Health",
        summary: "How chronic stress negatively impacts your fitness goals and ways to combat it.",
        content: "Chronic stress doesn't just affect your mood; it has a profound physical impact that can derail your fitness goals. When you're stressed, your body elevates cortisol levels. Prolonged high cortisol can lead to muscle breakdown, increased fat storage (especially around the abdomen), and a weakened immune system.\n\nEffective stress management is just as important as your diet and exercise routine. Strategies include:\n- Regular physical activity (which acts as a stress reliever).\n- Mindfulness practices such as meditation or deep breathing exercises.\n- Ensuring you get adequate, high-quality sleep.\n- Engaging in hobbies and spending time with loved ones.",
        category: "Wellness",
        readTime: "5 min",
        image: "/images/blogs/sleep.png",
        icon: <Sun size={24} className="text-amber-500" />,
        bgColor: "bg-amber-50",
        borderColor: "border-amber-100",
        textColor: "text-amber-700"
    },
    {
        id: 9,
        title: "Essential Vitamins & Supplements",
        summary: "A breakdown of the most scientifically backed supplements to enhance your diet.",
        content: "While whole foods should always be your primary source of nutrients, supplements can fill in the gaps and provide a convenient boost to your fitness journey.\n\n**Whey Protein**: Excellent for post-workout recovery because of its rapid absorption rate and high leucine content (key for muscle synthesis).\n**Creatine Monohydrate**: The most researched supplement on the market. It safely increases muscle strength, power output, and cell hydration.\n**Omega-3 Fish Oils**: Critical for heart health, joint lubrication, and reducing overall body inflammation after heavy training.\n\nConsult a physician before starting any new supplement regimen, especially if you have existing health conditions.",
        category: "Nutrition",
        readTime: "6 min",
        image: "/images/blogs/nutrition.png",
        icon: <Apple size={24} className="text-green-500" />,
        bgColor: "bg-green-50",
        borderColor: "border-green-100",
        textColor: "text-green-700"
    },
    {
        id: 10,
        title: "The Magic of Outdoor Walking",
        summary: "Why simple, low-intensity outdoor walks are one of the most underrated forms of exercise.",
        content: "In an era obsessed with crushing HIIT workouts and lifting heavy weights, the simple act of walking outside is profoundly underrated. Walking is a low-impact exercise that almost anyone can do, yet it offers incredible benefits for both physical and mental health.\n\nWalking helps improve cardiovascular health, aids digestion, and burns calories without severely spiking hunger hormones like more intense cardio can.\n\nPerhaps more importantly, walking outdoors exposes you to sunlight (crucial for Vitamin D synthesis and circadian rhythm regulation) and nature, which has been scientifically proven to lower anxiety and clear mental fog.",
        category: "Wellness",
        readTime: "4 min",
        image: "/images/blogs/hydration.png",
        icon: <Heart size={24} className="text-rose-500" />,
        bgColor: "bg-rose-50",
        borderColor: "border-rose-100",
        textColor: "text-rose-700"
    },
    {
        id: 11,
        title: "The Magic of Morning Journaling",
        summary: "How spending 10 minutes writing each morning can radically improve your mental wellbeing and focus.",
        content: "Mental health is just as critical as physical fitness. A highly effective, low-barrier habit to improve your mindset is morning journaling.\n\nTaking just 5 to 10 minutes every morning to write down your thoughts, anxieties, and goals helps declutter your mind before the day begins. This practice, often called 'morning pages' or a 'brain dump', moves racing thoughts from your head onto paper where they are easier to process.\n\nTry writing down three things you're grateful for, your most important task for the day, and anything that might be stressing you out. You'll likely feel a massive sense of relief and improved clarity.",
        category: "Wellness",
        readTime: "4 min",
        image: "/images/blogs/mental_health.png",
        icon: <BookOpen size={24} className="text-purple-500" />,
        bgColor: "bg-purple-50",
        borderColor: "border-purple-100",
        textColor: "text-purple-700"
    },
    {
        id: 12,
        title: "Demystifying Superfoods",
        summary: "Are superfoods real or just a marketing gimmick? A look at nutrient-dense foods.",
        content: "The term 'superfood' is widely used in marketing, but what does it actually mean? While there's no official scientific definition, superfoods generally refer to foods that offer maximum nutritional benefits for minimal calories.\n\nThey are packed with vitamins, minerals, and antioxidants. Real, science-backed superfoods include:\n- **Dark Leafy Greens** (Kale, Spinach) - High in vitamins A, C, and Calcium.\n- **Berries** (Blueberries, Acai) - Loaded with antioxidants that fight inflammation.\n- **Seeds** (Chia, Hemp) - Excellent sources of plant-based Omega-3s and fiber.\n\nIncorporating these into your diet (like adding chia to oatmeal or spinach to smoothies) is an easy way to level up your nutrition.",
        category: "Nutrition",
        readTime: "6 min",
        image: "/images/blogs/superfoods.png",
        icon: <Zap size={24} className="text-yellow-500" />,
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-100",
        textColor: "text-yellow-700"
    },
    {
        id: 13,
        title: "Fixing 'Desk Worker Posture'",
        summary: "Simple daily routines to counteract the negative effects of sitting all day.",
        content: "If you work at a desk, you likely suffer from some degree of 'tech neck' or rounded shoulders. Extended periods of sitting cause the muscles in your chest to tighten and the muscles in your upper back to weaken, leading to poor posture and often back pain.\n\nTo correct this, you need to stretch the tight muscles and strengthen the weak ones.\n\n**Actionable Routine:**\n1. **Pec Stretches:** Use a doorway to stretch your chest muscles gently.\n2. **Band Pull-Aparts:** Use a light resistance band to strengthen your rear deltoids and rhomboids.\n3. **Chin Tucks:** Gently pull your chin straight back to align your cervical spine.\n\nDo these for 5 minutes every day or sprinkled throughout your workday.",
        category: "Recovery",
        readTime: "5 min",
        image: "/images/blogs/posture.png",
        icon: <ShieldCheck size={24} className="text-cyan-500" />,
        bgColor: "bg-cyan-50",
        borderColor: "border-cyan-100",
        textColor: "text-cyan-700"
    },
    {
        id: 14,
        title: "Intermittent Fasting Basics",
        summary: "An introduction to time-restricted eating and how it can benefit metabolic health.",
        content: "Intermittent Fasting (IF) is not a diet that tells you *what* to eat, but rather a schedule telling you *when* to eat. The most popular method is the 16/8 approach: fasting for 16 hours and eating all your meals within an 8-hour window.\n\nThe primary benefit of fasting is that it forces your body to exhaust its sugar stores and start burning fat for energy. It also triggers 'autophagy', a cellular waste-removal process that has powerful anti-aging properties.\n\nIf you want to try it, start slowly. Try a 12-hour fast first (e.g., stopping eating at 8 PM and not eating again until 8 AM) and slowly extend the window.",
        category: "Nutrition",
        readTime: "7 min",
        image: "/images/blogs/fasting.png",
        icon: <Clock size={24} className="text-pink-500" />,
        bgColor: "bg-pink-50",
        borderColor: "border-pink-100",
        textColor: "text-pink-700"
    }
];

export default function HealthBlog() {
    const [selectedPost, setSelectedPost] = useState(null);

    return (
        <div className="bg-transparent mt-8 max-w-3xl mx-auto space-y-8">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h3 className="text-3xl font-black text-gray-900 flex items-center gap-3 mb-2">
                        <BookOpen size={32} className="text-primary" />
                        Health Journal
                    </h3>
                    <p className="text-gray-500 text-base max-w-md">
                        Stay informed and inspired with our latest expert tips on fitness, nutrition, and mental wellbeing.
                    </p>
                </div>
            </div>

            <div className="space-y-10">
                {blogPosts.map((post, index) => (
                    <article
                        key={post.id}
                        className={`bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 hover:shadow-xl group`}
                    >
                        {/* Article Header area (aesthetic pattern) */}
                        <div className={`h-48 md:h-64 w-full ${post.bgColor} relative overflow-hidden bg-cover bg-center`}>
                            {post.image ? (
                                <>
                                    <img src={post.image} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 mix-blend-multiply opacity-90" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                                </>
                            ) : (
                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/40 rounded-full blur-3xl -mr-20 -mt-20"></div>
                            )}

                             <div className="absolute bottom-4 left-6 md:left-8 flex items-center gap-3 z-10">
                                <div className={`w-12 h-12 rounded-2xl bg-white shadow-xl flex items-center justify-center ${post.textColor}`}>
                                    {post.icon}
                                </div>
                             </div>
                        </div>

                        <div className="p-6 md:p-8">
                            <div className="flex items-center gap-3 mb-4 flex-wrap">
                                <span className={`text-[11px] font-bold uppercase tracking-widest ${post.textColor} ${post.bgColor} px-3 py-1 rounded-lg`}>
                                    {post.category}
                                </span>
                                <span className="text-xs text-gray-400 font-semibold flex items-center gap-1.5 uppercase tracking-wider">
                                    <Clock size={14} />
                                    {post.readTime}
                                </span>
                                <span className="text-gray-300">•</span>
                                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
                                    {getDynamicDate(index)}
                                </span>
                            </div>

                            <h4 className="text-2xl md:text-3xl font-black text-gray-900 mb-3 leading-tight group-hover:text-primary transition-colors">
                                {post.title}
                            </h4>

                            <p className="text-gray-600 text-lg leading-relaxed mb-6">
                                {post.summary}
                            </p>

                            <button 
                                onClick={() => setSelectedPost(post)}
                                className={`text-sm font-bold bg-gray-50 hover:bg-gray-100 ${post.textColor} px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all w-full sm:w-auto hover:pr-4 group/btn`}
                            >
                                Read Full Article
                                <ChevronRight size={18} className="group-hover/btn:translate-x-1 group-hover/btn:text-primary transition-transform" />
                            </button>
                        </div>
                    </article>
                ))}
            </div>

            {/* Modal for viewing the article */}
            {selectedPost && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative flex flex-col">
                        <div className="relative h-48 sm:h-64 w-full bg-gray-100 shrink-0 overflow-hidden rounded-t-[2rem]">
                            {selectedPost.image ? (
                                <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className={`w-full h-full ${selectedPost.bgColor}`}></div>
                            )}
                            <div className="absolute top-0 left-0 w-full p-6 bg-gradient-to-b from-black/60 to-transparent flex justify-between items-start z-10">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-2xl bg-white shadow-lg ${selectedPost.textColor}`}>
                                        {selectedPost.icon}
                                    </div>
                                    <div className="drop-shadow-md">
                                        <span className={`text-[10px] font-black uppercase tracking-widest text-white bg-black/30 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-md mb-1 inline-block`}>
                                            {selectedPost.category}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedPost(null)}
                                    className="p-2.5 bg-white/20 hover:bg-white text-white hover:text-gray-900 rounded-full transition-colors backdrop-blur-md"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-white to-transparent pt-20">
                                <h3 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">
                                    {selectedPost.title}
                                </h3>
                            </div>
                        </div>
                        
                        <div className="px-6 md:px-10 pb-10 pt-4 flex-1 overflow-y-auto">
                            <div className="prose prose-lg prose-gray max-w-none">
                                <div className="flex items-center gap-2 mb-8 text-gray-400 font-semibold text-sm border-b border-gray-100 pb-6">
                                    <Clock size={16} />
                                    <span>{selectedPost.readTime} reading time</span>
                                    <span className="text-gray-300">•</span>
                                    <span>Published {getDynamicDate(blogPosts.findIndex(p => p.id === selectedPost.id))}</span>
                                </div>

                                {selectedPost.content.split('\n').map((paragraph, idx) => {
                                    if (!paragraph.trim()) return null; // Skip empty lines completely
                                    
                                    if (paragraph.startsWith('**') && paragraph.endsWith('**')) {
                                        return <h4 key={idx} className="font-black text-gray-900 text-xl mt-8 mb-4 tracking-tight">{paragraph.replace(/\*\*/g, '')}</h4>;
                                    }
                                    if (paragraph.startsWith('- ')) {
                                        return (
                                            <div key={idx} className="flex gap-3 mb-3 ml-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2.5 shrink-0"></div>
                                                <li className="list-none m-0 text-gray-700 leading-relaxed text-lg">{paragraph.substring(2)}</li>
                                            </div>
                                        );
                                    }
                                    if (paragraph.includes('**')) {
                                        const parts = paragraph.split('**');
                                        return (
                                            <p key={idx} className="text-gray-700 leading-relaxed text-lg mb-6">
                                                {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-bold text-gray-900">{part}</strong> : part)}
                                            </p>
                                        )
                                    }
                                    return <p key={idx} className="text-gray-700 leading-relaxed text-lg mb-6">{paragraph}</p>;
                                })}
                            </div>
                        </div>
                        
                        <div className="p-5 border-t border-gray-100 bg-gray-50/80 backdrop-blur shrink-0 mt-auto flex justify-between items-center rounded-b-[2rem]">
                            <p className="text-sm font-bold text-gray-400">Wellnest Journal</p>
                            <button
                                onClick={() => setSelectedPost(null)}
                                className="px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                            >
                                Finished Reading
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
