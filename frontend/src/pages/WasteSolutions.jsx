import React from 'react';
import { Link } from 'react-router-dom';
import {
  Recycle,
  Sprout,
  Repeat,
  MapPin,
  Trash2,
  Camera,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  HeartHandshake,
} from 'lucide-react';

export default function WasteSolutions() {
  const solutions = [
    {
      title: 'Home Composting & Fertilizer',
      desc: 'Transform kitchen peels, cooked scraps and garden clippings into black gold organic compost for your home plants or terrace garden.',
      icon: Sprout,
      badge: 'Zero Food Waste',
      accent: 'emerald',
      linkTo: '/compost',
      actionText: 'Start Composting Guide',
      glowClass: 'border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green',
      iconBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      title: 'Reuse & Item Exchange',
      desc: 'Give unwanted books, clean cartons, furniture, jars or clothing a second life with neighbours in Srinagar instead of tossing them into trash.',
      icon: Repeat,
      badge: 'Circular Community',
      accent: 'blue',
      linkTo: '/exchange',
      actionText: 'Browse & Post Items',
      glowClass: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
      iconBg: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    },
    {
      title: 'Dustbin Colour Guide',
      desc: 'Clear guidance on which bin colour to use for wet organic, dry recyclable, domestic hazardous, and electronic waste.',
      icon: Trash2,
      badge: 'Source Segregation',
      accent: 'amber',
      linkTo: '/bins',
      actionText: 'Explore Bin Colours',
      glowClass: 'border-amber-500/30 dark:border-amber-500/40 shadow-sm dark:shadow-glow-amber',
      iconBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    },
    {
      title: 'Recycling Centres Directory',
      desc: 'Locate verified scrap dealers, paper recyclers, plastics shredders, and authorized e-waste collection centres across Srinagar.',
      icon: Recycle,
      badge: 'Verified Scrap Dealers',
      accent: 'purple',
      linkTo: '/recyclers',
      actionText: 'Find Nearby Recyclers',
      glowClass: 'border-purple-500/30 dark:border-purple-500/40 shadow-sm dark:shadow-glow-purple',
      iconBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
    },
    {
      title: 'Public Smart Bins Map',
      desc: 'Find nearby municipal IoT smart dustbins, check live fill-level percentages, and drop dry recyclables in under-capacity bins.',
      icon: MapPin,
      badge: 'IoT Monitored',
      accent: 'emerald',
      linkTo: '/smart-bins',
      actionText: 'View Bins Map',
      glowClass: 'border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green',
      iconBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      title: 'Scan Waste with AI',
      desc: 'Not sure what material you have? Take a photo with your phone to instantly discover how to reuse it at home or which bin to put it in.',
      icon: Camera,
      badge: 'AI Classified',
      accent: 'blue',
      linkTo: '/scan',
      actionText: 'Scan Waste Now',
      glowClass: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
      iconBg: 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    },
  ];

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Waste Reduction Hub</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#26372B] dark:text-[#F3F6FA] tracking-tight">
          Practical Ways to Reduce, Reuse & Recycle at Home
        </h1>
        <p className="text-base sm:text-lg text-[#526356] dark:text-slate-300">
          Over 60% of household waste produced in our neighborhoods can be processed or reused right
          at home. Explore practical tools and local directories below.
        </p>
      </div>

      {/* Solutions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {solutions.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className={`rounded-2xl bg-white dark:bg-[#121B2F] border ${item.glowClass} p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${item.iconBg}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F2F7F3] dark:bg-[#18243E] text-[#526356] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48]">
                    {item.badge}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-[#26372B] dark:text-[#F3F6FA]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#526356] dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>

              <div className="pt-6 mt-4 border-t border-[#DCE6DF]/60 dark:border-[#1E2C48]">
                <Link
                  to={item.linkTo}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#21834A] dark:text-emerald-400 hover:gap-3 transition-all"
                >
                  <span>{item.actionText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Philosophy banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-[#21834A] dark:text-emerald-300 flex items-center justify-center flex-shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#26372B] dark:text-[#F3F6FA]">
              Clear Waste Home Philosophy
            </h4>
            <p className="text-xs sm:text-sm text-[#526356] dark:text-slate-300 mt-0.5">
              Refuse single-use plastics &bull; Reduce domestic packaging &bull; Reuse clean items &bull; Compost kitchen greens &bull; Segregate the rest for collection.
            </p>
          </div>
        </div>

        <Link
          to="/scan"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#21834A] hover:bg-[#1B6E3E] text-white text-sm font-semibold transition-colors flex-shrink-0"
        >
          <Camera className="w-4 h-4" />
          <span>Ask AI Assistant</span>
        </Link>
      </div>
    </div>
  );
}
