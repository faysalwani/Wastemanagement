import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  MapPin,
  Recycle,
  Gift,
  Award,
  ArrowRight,
  Repeat,
  Sprout,
  Clock,
  ChevronRight,
  ScanLine,
  Package,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CitizenDashboard() {
  const { user } = useAuth() || {};
  const [summary, setSummary] = useState(null);
  const [myDiversion, setMyDiversion] = useState(null);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [sumRes, divRes, reqRes] = await Promise.all([
        api.get('/credits/citizen-summary').catch(() => ({ data: { success: false } })),
        api.get('/credits/my-diversion').catch(() => ({ data: { success: false } })),
        api.get('/collection-requests/my').catch(() => ({ data: { success: false } })),
      ]);

      if (sumRes.data?.success) setSummary(sumRes.data.data);
      if (divRes.data?.success) setMyDiversion(divRes.data.data);
      if (reqRes.data?.success && Array.isArray(reqRes.data.data)) {
        setMyRequests(reqRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load citizen dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const citizenUser = summary?.user || user;
  const pointsBalance = citizenUser?.ecoCredits ?? 0;
  const personalDivertedKg = myDiversion?.totalDivertedKg ?? summary?.personalDivertedKg ?? 0;
  const wardSmartBins = summary?.wardSmartBins || [];
  const recentTransactions = summary?.recentTransactions || [];
  const latestPickup = myRequests.length > 0 ? myRequests[0] : null;

  const formatStatusLabel = (status) => {
    switch (status) {
      case 'REQUESTED':
        return 'Submitted';
      case 'ASSIGNED':
      case 'ACCEPTED':
      case 'SCHEDULED':
        return 'Scheduled';
      case 'IN_PROGRESS':
        return 'On the way';
      case 'COMPLETED':
      case 'COLLECTED':
        return 'Collected';
      case 'CANCELLED':
      case 'REJECTED':
        return 'Cancelled';
      default:
        return status || 'Submitted';
    }
  };

  const primaryActions = [
    {
      title: 'Track waste bus & pickup',
      desc: 'See live collection vehicles on map or request doorstep pickup.',
      icon: Truck,
      link: '/collection',
      borderClass: 'border-amber-500/30 dark:border-amber-500/40 shadow-sm dark:shadow-glow-amber',
      iconBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    },
    {
      title: 'Report open dumping',
      desc: 'Report illegal trash heaps or unattended waste in your ward.',
      icon: MapPin,
      link: '/reports',
      borderClass: 'border-rose-500/30 dark:border-rose-500/40 shadow-sm dark:shadow-glow-rose',
      iconBg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
    },
    {
      title: 'Reuse and recycle at home',
      desc: 'Compost kitchen scraps, share reusable items, or find recyclers.',
      icon: Recycle,
      link: '/solutions',
      borderClass: 'border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green',
      iconBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      title: 'My Eco-Credits & Rewards',
      desc: 'View your points balance and redeem useful household rewards.',
      icon: Gift,
      link: '/marketplace',
      borderClass: 'border-purple-500/30 dark:border-purple-500/40 shadow-sm dark:shadow-glow-purple',
      iconBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      {/* Clean Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{citizenUser?.wardName ? `Ward: ${citizenUser.wardName}` : 'Citizen Portal'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#26372B] dark:text-[#F3F6FA] tracking-tight mt-1">
            Hello, {citizenUser?.name?.split(' ')[0] || 'Citizen'}
          </h1>
          <p className="text-sm sm:text-base text-[#526356] dark:text-slate-300 mt-0.5">
            What would you like to do with your household waste today?
          </p>
        </div>

        {/* Prominent Points Pill */}
        <Link
          to="/wallet"
          className="inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-[#121B2F] border border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green hover:border-emerald-500 transition-colors self-start sm:self-auto"
        >
          <div className="w-10 h-10 rounded-xl bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E] flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-[#526356] dark:text-slate-400 block leading-none">My Eco-Credits</span>
            <span className="text-lg font-extrabold text-[#26372B] dark:text-[#F3F6FA]">
              {pointsBalance.toLocaleString()} pts
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[#526356] dark:text-slate-400 ml-1" />
        </Link>
      </div>

      {/* Primary Action 1: Scan Waste */}
      <div className="space-y-4">
        <Link
          to="/scan"
          className="group block w-full rounded-2xl bg-[#21834A] hover:bg-[#1B6E3E] text-white p-6 sm:p-7 shadow-sm transition-all hover:shadow-glow-green"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <ScanLine className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  <span>Scan or identify your waste</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/25 font-semibold hidden sm:inline">
                    Dual Mode: Home Reuse & Bin Colour
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-white/90 mt-0.5">
                  Discover how to reuse it at home to prevent waste or find which dustbin colour to use.
                </p>
              </div>
            </div>
            <ArrowRight className="w-6 h-6 text-white flex-shrink-0 group-hover:translate-x-1.5 transition-transform" />
          </div>
        </Link>

        {/* Primary Actions 2-5: 2x2 Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {primaryActions.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.link}
                className={`group p-6 rounded-2xl bg-white dark:bg-[#121B2F] border ${item.borderClass} hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-4`}
              >
                <div className={`w-11 h-11 rounded-xl ${item.iconBg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#26372B] dark:text-[#F3F6FA] group-hover:text-[#21834A] dark:group-hover:text-[#38D37E] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#526356] dark:text-slate-300 mt-1">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Shortcut Strip for Dustbins, Composting & Solutions */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA]">
            Explore household waste reduction options
          </h2>
          <p className="text-xs text-[#526356] dark:text-slate-400 mt-0.5">
            Practical guides to divert organic scraps and clean recyclables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/bins"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] hover:bg-[#E5F4E8] dark:hover:bg-[#122A1E] text-xs font-semibold text-[#26372B] dark:text-slate-200 border border-[#DCE6DF] dark:border-[#1E2C48] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-[#21834A] dark:text-[#38D37E]" />
            <span>Which Dustbin?</span>
          </Link>
          <Link
            to="/compost"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] hover:bg-[#E5F4E8] dark:hover:bg-[#122A1E] text-xs font-semibold text-[#26372B] dark:text-slate-200 border border-[#DCE6DF] dark:border-[#1E2C48] transition-colors"
          >
            <Sprout className="w-3.5 h-3.5 text-[#21834A] dark:text-[#38D37E]" />
            <span>Compost Guide</span>
          </Link>
          <Link
            to="/exchange"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] hover:bg-[#E5F4E8] dark:hover:bg-[#122A1E] text-xs font-semibold text-[#26372B] dark:text-slate-200 border border-[#DCE6DF] dark:border-[#1E2C48] transition-colors"
          >
            <Repeat className="w-3.5 h-3.5 text-[#21834A] dark:text-[#38D37E]" />
            <span>Share Items</span>
          </Link>
          <Link
            to="/recyclers"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] hover:bg-[#E5F4E8] dark:hover:bg-[#122A1E] text-xs font-semibold text-[#26372B] dark:text-slate-200 border border-[#DCE6DF] dark:border-[#1E2C48] transition-colors"
          >
            <Recycle className="w-3.5 h-3.5 text-[#21834A] dark:text-[#38D37E]" />
            <span>Recyclers</span>
          </Link>
        </div>
      </div>

      {/* Personalized Status Section: Latest Pickup & Rewards Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Upcoming / Recent Pickup Request */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col justify-between gap-4 card-glow-amber">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#26372B] dark:text-[#F3F6FA] flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                <span>Your Pickup Status</span>
              </h2>
              <Link
                to="/collection"
                className="text-xs font-semibold text-[#21834A] dark:text-[#38D37E] hover:underline"
              >
                View all
              </Link>
            </div>

            {loading ? (
              <p className="text-sm text-[#526356] dark:text-slate-400 py-3">Checking your pickup requests...</p>
            ) : latestPickup ? (
              <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA]">
                    {latestPickup.category?.replace(/_/g, ' ') || 'Household Waste'} Pickup
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E5F4E8] dark:bg-emerald-950/60 text-[#21834A] dark:text-emerald-300">
                    {formatStatusLabel(latestPickup.status)}
                  </span>
                </div>
                <p className="text-xs text-[#526356] dark:text-slate-300">
                  {latestPickup.pickupAddress || citizenUser?.wardName}
                </p>
                <p className="text-xs text-[#526356] dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Requested on{' '}
                    {new Date(latestPickup.createdAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] text-sm text-[#526356] dark:text-slate-400">
                You have no active pickup requests right now.
              </div>
            )}
          </div>

          <Link
            to="/collection"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#21834A] dark:text-[#38D37E] hover:underline"
          >
            <span>Arrange a pickup or track waste bus</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Card 2: Rewards & Recent Points */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col justify-between gap-4 card-glow-purple">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#26372B] dark:text-[#F3F6FA] flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Rewards & Points</span>
              </h2>
              <Link
                to="/wallet"
                className="text-xs font-semibold text-[#21834A] dark:text-[#38D37E] hover:underline"
              >
                Points history
              </Link>
            </div>

            {recentTransactions.length > 0 ? (
              <div className="divide-y divide-[#DCE6DF] dark:divide-[#1E2C48]">
                {recentTransactions.slice(0, 2).map((tx) => (
                  <div
                    key={tx._id}
                    className="py-2.5 flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-medium text-[#26372B] dark:text-[#F3F6FA] block">
                        {tx.description || tx.activityType?.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-[#526356] dark:text-slate-400">
                        {new Date(tx.timestamp || tx.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span className="font-bold text-[#21834A] dark:text-[#38D37E]">
                      +{tx.creditsEarned} pts
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] text-sm text-[#526356] dark:text-slate-400">
                Earn Eco-Credits when you scan waste, compost at home, share items, or report open dumping.
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 pt-1">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#21834A] dark:text-[#38D37E] hover:underline"
            >
              <span>Browse rewards</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#526356] dark:text-slate-400 hover:text-[#26372B] dark:hover:text-white"
            >
              <Package className="w-4 h-4" />
              <span>My orders</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Progressive Disclosure for Additional Details (Impact & Nearby Bins) */}
      <details className="group rounded-2xl bg-white dark:bg-[#121B2F] border border-[#DCE6DF] dark:border-[#1E2C48] p-5">
        <summary className="cursor-pointer list-none flex items-center justify-between text-sm font-bold text-[#26372B] dark:text-[#F3F6FA]">
          <span>View your community impact & nearby public bins</span>
          <ChevronRight className="w-4 h-4 text-[#526356] dark:text-slate-400 group-open:rotate-90 transition-transform" />
        </summary>

        <div className="pt-5 mt-4 border-t border-[#DCE6DF] dark:border-[#1E2C48] space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48]">
              <span className="text-xs text-[#526356] dark:text-slate-400 block">Waste Kept Out of Landfill</span>
              <span className="text-xl font-extrabold text-[#21834A] dark:text-[#38D37E] mt-1 block">
                {personalDivertedKg} kg
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48]">
              <span className="text-xs text-[#526356] dark:text-slate-400 block">Shared Items Active</span>
              <span className="text-xl font-extrabold text-[#26372B] dark:text-[#F3F6FA] mt-1 block">
                {summary?.activeListingsCount || 0}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48]">
              <span className="text-xs text-[#526356] dark:text-slate-400 block">Public Bins in Your Area</span>
              <span className="text-xl font-extrabold text-[#26372B] dark:text-[#F3F6FA] mt-1 block">
                {wardSmartBins.length}
              </span>
            </div>
          </div>

          {wardSmartBins.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA] flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                  <span>Nearby Public Smart Bins ({citizenUser?.wardName})</span>
                </h3>
                <Link
                  to="/smart-bins"
                  className="text-xs font-semibold text-[#21834A] dark:text-[#38D37E] hover:underline"
                >
                  Open bin map
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {wardSmartBins.slice(0, 3).map((bin) => (
                  <div
                    key={bin.binId}
                    className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#26372B] dark:text-[#F3F6FA]">{bin.name}</div>
                      <div className="text-xs text-[#526356] dark:text-slate-400">{bin.wardName}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        bin.currentFillPercent >= 80
                          ? 'bg-rose-100 text-rose-800'
                          : bin.currentFillPercent >= 50
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#E5F4E8] text-[#21834A]'
                      }`}
                    >
                      {bin.currentFillPercent}% full
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
