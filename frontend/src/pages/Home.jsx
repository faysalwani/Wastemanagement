import React from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Truck,
  MapPin,
  Recycle,
  Gift,
  ArrowRight,
  Repeat,
  Sprout,
  Trash2,
  Award,
  ScanLine,
  Sparkles,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user, isAuthenticated } = useAuth() || {};

  const primaryCards = [
    {
      title: 'Track waste bus & pickup',
      desc: 'Follow live municipal collection trucks or book doorstep collection.',
      icon: Truck,
      link: '/collection',
      borderClass: 'card-glow-amber',
      iconBg: 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border border-amber-500/20',
      tag: 'Fleet GPS',
    },
    {
      title: 'Report open dumping',
      desc: 'Help keep public spaces, Dal Lake shores and streets clean.',
      icon: MapPin,
      link: '/reports',
      borderClass: 'card-glow-rose',
      iconBg: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20',
      tag: 'Citizen Action',
    },
    {
      title: 'Reuse and recycle at home',
      desc: 'Compost kitchen scraps, upcycle packaging, or find local recyclers.',
      icon: Recycle,
      link: '/solutions',
      borderClass: 'card-glow-green',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20',
      tag: 'Zero Landfill',
    },
    {
      title: 'Eco-Credits & Rewards',
      desc: 'Earn points for proper segregation and redeem household rewards.',
      icon: Gift,
      link: '/marketplace',
      borderClass: 'card-glow-purple',
      iconBg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20',
      tag: 'Community Rewards',
    },
  ];

  const secondaryOptions = [
    {
      title: 'Which Colour Dustbin?',
      desc: 'Green, Blue, Red & Yellow bins explained under SWM 2016 rules.',
      icon: Trash2,
      link: '/bins',
      borderClass: 'border-emerald-500/25 dark:border-emerald-500/35 hover:border-emerald-400',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Home Composting',
      desc: 'Turn tea leaves, vegetable rinds and scraps into plant fertilizer.',
      icon: Sprout,
      link: '/compost',
      borderClass: 'border-emerald-500/25 dark:border-emerald-500/35 hover:border-emerald-400',
      iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Share & Reuse Items',
      desc: 'Give clean cartons, jars, or books to nearby neighbours.',
      icon: Repeat,
      link: '/exchange',
      borderClass: 'border-blue-500/25 dark:border-blue-500/35 hover:border-blue-400',
      iconBg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Public Smart Bins Map',
      desc: 'Check live fill-level percentages of municipal IoT dustbins.',
      icon: MapPin,
      link: '/smart-bins',
      borderClass: 'border-cyan-500/25 dark:border-cyan-500/35 hover:border-cyan-400',
      iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 relative z-10">
      {/* Main Hero Header */}
      <section className="space-y-6">
        <div className="space-y-3 text-center sm:text-left">
          {/* NeuroSleep-style Uppercase Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-emerald-500/10 dark:bg-emerald-950/50 text-[#21834A] dark:text-[#22C55E] border border-emerald-500/30 shadow-[0_0_12px_-2px_rgba(34,197,94,0.3)]">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>Smarter waste &bull; Cleaner communities</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#26372B] dark:text-[#F8FAFC] tracking-tight leading-tight">
            A cleaner community starts with you.
          </h1>
          <p className="text-base sm:text-lg text-[#526356] dark:text-[#A8B5C8] max-w-2xl">
            Find the right way to reuse, recycle at home, or segregate your household waste for collection.
          </p>
        </div>

        {/* PRIMARY HERO CTA: AI SCAN WASTE (NeuroSleep Luminous Dark Card) */}
        <Link
          to="/scan"
          className="group relative block w-full rounded-2xl bg-white dark:bg-[#101B30] border border-cyan-500/40 dark:border-cyan-500/50 hover:border-cyan-400 p-6 sm:p-8 shadow-sm dark:shadow-[0_0_30px_-4px_rgba(6,182,212,0.35)] hover:shadow-[0_0_40px_-2px_rgba(6,182,212,0.55)] transition-all duration-300 overflow-hidden hover:-translate-y-0.5"
        >
          {/* Subtle scanning light shimmer */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 dark:bg-cyan-950/60 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <ScanLine className="w-7 h-7 text-cyan-500 animate-scanPulse" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#26372B] dark:text-[#F8FAFC] group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                    Scan or identify your waste
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                    AI Dual Mode
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#526356] dark:text-[#A8B5C8]">
                  Discover how to recycle it at home to prevent waste, or find which dustbin colour to use.
                </p>
              </div>
            </div>

            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 dark:bg-cyan-900/40 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-300 flex-shrink-0 group-hover:translate-x-1.5 group-hover:bg-cyan-500 group-hover:text-white transition-all duration-300">
              <ArrowRight className="w-5 h-5" />
            </div>
          </div>
        </Link>

        {/* 2x2 PRIMARY ACTION CARDS (NeuroSleep Luminous Borders) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          {primaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.link}
                className={`group p-6 rounded-2xl bg-white dark:bg-[#101B30] ${card.borderClass} hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#526356] dark:text-[#A8B5C8] px-2 py-0.5 rounded-md bg-[#F2F7F3] dark:bg-[#14223A] border border-[#DCE6DF] dark:border-[#1E2C48]">
                    {card.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#26372B] dark:text-[#F8FAFC] group-hover:text-[#21834A] dark:group-hover:text-[#22C55E] transition-colors flex items-center justify-between">
                    <span>{card.title}</span>
                    <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all text-[#21834A] dark:text-[#22C55E]" />
                  </h3>
                  <p className="text-sm text-[#526356] dark:text-[#A8B5C8] mt-1 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* USER BANNER / GUEST CALLOUT */}
      {isAuthenticated ? (
        <section className="p-6 rounded-2xl bg-white dark:bg-[#101B30] border border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-[0_0_20px_-3px_rgba(34,197,94,0.3)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/60 text-[#21834A] dark:text-[#22C55E] border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#26372B] dark:text-[#F8FAFC]">
                Welcome back, {user?.name?.split(' ')[0] || 'Citizen'}
              </h2>
              <p className="text-sm text-[#526356] dark:text-[#A8B5C8]">
                You currently have{' '}
                <strong className="text-[#21834A] dark:text-[#22C55E] font-bold">
                  {user?.ecoCredits || 0} Eco-Credits
                </strong>
                {user?.wardName ? ` &bull; Ward: ${user.wardName}` : ''}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/citizen"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-semibold transition-all shadow-[0_0_15px_-2px_rgba(34,197,94,0.4)] hover:-translate-y-0.5 active:translate-y-0"
            >
              Go to My Dashboard
            </Link>
          </div>
        </section>
      ) : (
        <section className="p-6 rounded-2xl bg-white dark:bg-[#101B30] border border-cyan-500/30 dark:border-cyan-500/40 shadow-sm dark:shadow-[0_0_20px_-3px_rgba(6,182,212,0.25)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#26372B] dark:text-[#F8FAFC]">
              Track your waste bus & earn community Eco-Credits
            </h2>
            <p className="text-sm text-[#526356] dark:text-[#A8B5C8] mt-0.5">
              Create a free citizen account to request doorstep pickups, report dumping, and earn reward points.
            </p>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold transition-all shadow-[0_0_15px_-2px_rgba(34,197,94,0.4)] hover:-translate-y-0.5 active:translate-y-0"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              className="px-4 py-2.5 rounded-xl bg-white dark:bg-[#14223A] hover:bg-[#F8FAF8] dark:hover:bg-[#18243E] text-[#26372B] dark:text-[#F8FAFC] border border-[#DCE6DF] dark:border-[#1E2C48] text-sm font-semibold transition-colors"
            >
              Sign In
            </Link>
          </div>
        </section>
      )}

      {/* SECONDARY SECTION: SEGREGATION & HOME SOLUTIONS */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#26372B] dark:text-[#F8FAFC]">
              Waste segregation & home reduction
            </h2>
            <p className="text-sm text-[#526356] dark:text-[#A8B5C8]">
              Direct tools to keep organic and dry recyclables out of Srinagar's landfill.
            </p>
          </div>
          <Link
            to="/solutions"
            className="text-xs sm:text-sm font-bold text-[#21834A] dark:text-[#22C55E] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Solutions</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {secondaryOptions.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.link}
                className={`group p-5 rounded-2xl bg-white dark:bg-[#101B30] border ${item.borderClass} hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between gap-3`}
              >
                <div className={`w-9 h-9 rounded-lg ${item.iconBg} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#26372B] dark:text-[#F8FAFC] group-hover:text-[#21834A] dark:group-hover:text-[#22C55E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#526356] dark:text-[#A8B5C8] mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
