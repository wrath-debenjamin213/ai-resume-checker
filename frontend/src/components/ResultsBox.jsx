import React from 'react';
import { Target, TrendingUp, AlertTriangle, BookOpen, UserCheck, Star, Zap, Briefcase, Eye } from 'lucide-react';

const ScoreBar = ({ label, score, icon: Icon, colorClass }) => (
    <div className="space-y-2">
        <div className="flex justify-between text-sm font-medium">
            <div className="flex items-center space-x-2 text-slate-700">
                <Icon className={`w-4 h-4 ${colorClass}`} />
                <span>{label}</span>
            </div>
            <span className="text-slate-900">{score}/10</span>
        </div>
        <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
                className={`h-full ${colorClass.replace('text-', 'bg-')} transition-all duration-1000 ease-out`}
                style={{ width: `${(score / 10) * 100}%` }}
            />
        </div>
    </div>
);

const Card = ({ children, className = '' }) => (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 ${className}`}>
        {children}
    </div>
);

const ResultsBox = ({ data }) => {
    return (
        <div className="space-y-8">

            {/* Top section: Impression and Verdict */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Card 1: Recruiter Impression */}
                <Card className="flex flex-col">
                    <h2 className="text-xl font-bold flex items-center space-x-2 text-slate-800 mb-4 border-b border-slate-100 pb-4">
                        <BookOpen className="w-5 h-5 text-blue-500" />
                        <span>Recruiter Impression</span>
                    </h2>
                    <p className="text-slate-600 leading-relaxed text-lg flex-grow">
                        {data.impression}
                    </p>
                </Card>

                {/* Card 7: Recruiter Verdict (moved up for visibility) */}
                <Card className="flex flex-col bg-slate-900 text-white border-slate-800 shadow-md">
                    <h2 className="text-xl font-bold flex items-center space-x-2 text-slate-100 mb-4 border-b border-slate-700 pb-4">
                        <Eye className="w-5 h-5 text-primary-400" />
                        <span>Recruiter Verdict</span>
                    </h2>
                    <div className="flex-grow flex flex-col justify-center space-y-4 text-center">
                        <p className="text-slate-300 text-lg leading-relaxed font-medium">
                            "{data.recruiterVerdict}"
                        </p>
                        <div className="pt-4 mt-auto border-t border-slate-800">
                            <div className="text-xs uppercase tracking-widest text-slate-500 mb-1 font-bold">Shortlist Chance</div>
                            <div className={`text-2xl font-black uppercase ${data.shortlistChance.toLowerCase().includes('high') || data.shortlistChance.toLowerCase() === 'yes' ? 'text-emerald-400' :
                                    data.shortlistChance.toLowerCase().includes('low') || data.shortlistChance.toLowerCase() === 'no' ? 'text-red-400' :
                                        'text-amber-400'
                                }`}>
                                {data.shortlistChance}
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Middle section: Scores and Bullet Points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                {/* Card 6: Scores */}
                <Card className="md:row-span-2">
                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center space-x-2 border-b border-slate-100 pb-4">
                        <Target className="w-5 h-5 text-indigo-500" />
                        <span>Scores</span>
                    </h3>
                    <div className="grid grid-cols-1 gap-8">
                        <ScoreBar label="Clarity" score={data.scores.clarity} icon={Star} colorClass="text-blue-500" />
                        <ScoreBar label="Impact" score={data.scores.impact} icon={Zap} colorClass="text-amber-500" />
                        <ScoreBar label="Skills" score={data.scores.skills} icon={UserCheck} colorClass="text-emerald-500" />
                        <ScoreBar label="Projects" score={data.scores.projects} icon={Briefcase} colorClass="text-purple-500" />
                    </div>
                </Card>

                {/* Card 2: Strengths */}
                <Card>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center space-x-2 border-b border-slate-100 pb-3">
                        <TrendingUp className="w-5 h-5 text-emerald-500" />
                        <span>Strengths</span>
                    </h3>
                    <ul className="space-y-3">
                        {data.strengths.map((strength, index) => (
                            <li key={index} className="flex items-start space-x-3 text-slate-700">
                                <div className="mt-1 bg-emerald-100 text-emerald-600 rounded-full p-1 shrink-0">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <span>{strength}</span>
                            </li>
                        ))}
                    </ul>
                </Card>

                {/* Card 3: Weaknesses */}
                <Card>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center space-x-2 border-b border-slate-100 pb-3">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <span>Weaknesses</span>
                    </h3>
                    <ul className="space-y-3">
                        {data.weaknesses.map((weakness, index) => (
                            <li key={index} className="flex items-start space-x-3 text-slate-700">
                                <div className="mt-1 bg-red-100 text-red-600 rounded-full p-1 shrink-0">
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                                </div>
                                <span>{weakness}</span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            {/* Bottom section: Actionable Advice */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Card 4: Weak Phrases */}
                <Card className="bg-amber-50/50">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center space-x-2 border-b border-slate-200 pb-3">
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                        <span>Weak Phrases</span>
                    </h3>
                    {data.weak_phrases.length === 0 ? (
                        <p className="text-slate-500 italic">No weak phrases found! Great job.</p>
                    ) : (
                        <div className="space-y-4 mt-4">
                            {data.weak_phrases.map((item, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <span className="text-slate-600 line-through">"{item.phrase}"</span>
                                        <span className="text-amber-700 text-sm font-medium bg-amber-100 px-3 py-1 rounded-full items-center flex shrink-0">
                                            Reason: {item.reason}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>

                {/* Card 5: Suggestions */}
                <Card className="bg-emerald-50/50">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center space-x-2 border-b border-slate-200 pb-3">
                        <TrendingUp className="w-5 h-5 text-emerald-500" />
                        <span>Suggestions</span>
                    </h3>
                    {data.suggestions.length === 0 ? (
                        <p className="text-slate-500 italic">No specific rewrites suggested.</p>
                    ) : (
                        <div className="space-y-4 mt-4">
                            {data.suggestions.map((item, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden">
                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-400"></div>
                                    <div className="pl-2">
                                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">Instead of:</div>
                                        <div className="text-slate-500 line-through mb-3">"{item.insteadOf}"</div>

                                        <div className="text-sm font-bold text-emerald-600 uppercase tracking-wider mb-1">Write:</div>
                                        <div className="text-slate-800 font-medium">"{item.write}"</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>

        </div>
    );
};

export default ResultsBox;
