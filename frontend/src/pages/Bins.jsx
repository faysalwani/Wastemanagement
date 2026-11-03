import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Truck,
  Leaf,
  Recycle,
  ShieldAlert,
  Cpu,
  Info,
  MapPin,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const BIN_DATA = [
  {
    id: 'green',
    name: 'Green Bin',
    subtitle: 'Wet & Biodegradable Waste',
    accent: 'emerald',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    borderClass: 'border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green',
    bgHeader: 'bg-emerald-50 dark:bg-emerald-950/40',
    indicatorBg: 'bg-emerald-600',
    icon: Leaf,
    description:
      'Organic kitchen scraps and garden matter that naturally decomposes into rich soil nutrients. Diverted away from landfills.',
    accepted: [
      'Fruit & vegetable peels, seeds, and rinds',
      'Leftover cooked food & stale roti/rice',
      'Tea leaves, coffee grounds & used paper tea bags',
      'Eggshells & nut shells',
      'Fallen garden leaves, cut grass & wilted flowers',
      'Fish bones, poultry bones & food scraps',
      'Biodegradable paper napkins soiled with food',
    ],
    rejected: [
      'Plastic bags, pouches or cling wraps',
      'Aluminium foil or tetra packs',
      'Glass bottles or metal containers',
      'Sanitary pads, diapers or bandages',
      'Cigarette butts or plastic wrappers',
    ],
    preparationTip:
      'Keep it drained of excess liquid. Never wrap wet waste inside non-biodegradable polythene bags.',
    homeAction: {
      text: 'Make organic compost at home for zero waste!',
      linkText: 'Explore Home Composting Guide',
      linkTo: '/compost',
    },
  },
  {
    id: 'blue',
    name: 'Blue Bin',
    subtitle: 'Dry & Recyclable Waste',
    accent: 'cyan',
    badgeClass: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800',
    borderClass: 'card-glow-cyan',
    bgHeader: 'bg-cyan-50 dark:bg-cyan-950/40',
    indicatorBg: 'bg-cyan-600',
    icon: Recycle,
    description:
      'Inorganic, clean, dry materials that can be remanufactured, shredded, or re-processed into new products by authorized recyclers.',
    accepted: [
      'Plastic bottles (PET, HDPE), containers & clean jars',
      'Milk pouches & oil packets (rinsed thoroughly & dried)',
      'Corrugated cardboard, packaging cartons & egg trays',
      'Newspapers, notebooks, paper envelopes & flyers',
      'Aluminium beverage cans & metal tin food cans',
      'Clean beverage cartons (Tetra Paks)',
      'Clear & coloured glass bottles, pickle jars (unbroken)',
    ],
    rejected: [
      'Food-soiled paper plates or oily pizza boxes',
      'Single-use thin polythene bags under 120 microns',
      'Shattered window glass, mirrors, or ceramics',
      'Hazardous chemical containers',
      'Used tissue papers or paper towels',
    ],
    preparationTip:
      'Golden Rule: Rinse, dry, and flatten. Clean dry recyclables hold value and prevent foul odour.',
    homeAction: {
      text: 'Have usable items or cartons? Share them locally!',
      linkText: 'Check Reusable Item Exchange',
      linkTo: '/exchange',
    },
  },
  {
    id: 'red',
    name: 'Red / Black Bin',
    subtitle: 'Domestic Hazardous & Sanitary Waste',
    accent: 'rose',
    badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800',
    borderClass: 'border-rose-500/30 dark:border-rose-500/40 shadow-sm dark:shadow-glow-rose',
    bgHeader: 'bg-rose-50 dark:bg-rose-950/40',
    indicatorBg: 'bg-rose-600',
    icon: ShieldAlert,
    description:
      'Items containing toxic, bio-hazardous, or pathogenic agents that pose severe health risks to sanitation workers and groundwater.',
    accepted: [
      'Sanitary napkins, baby & adult diapers (wrapped securely)',
      'Used bandages, cotton swabs & dressing materials',
      'Expired pharmaceuticals & blister medicine strips',
      'Discarded pesticide, mosquito repellant & insecticide cans',
      'Broken CFL bulbs, tube lights & mercury thermometers',
      'Leftover paint tins, turpentine, thinners & solvents',
      'Used syringe needles (capped or in puncture-proof bottle)',
    ],
    rejected: [
      'General dry cardboard or newspapers',
      'Kitchen food scraps or fruit peels',
      'Clean plastic bottles',
    ],
    preparationTip:
      'Always wrap sanitary waste in paper and mark with a red cross. Never toss loose needles into the open.',
    homeAction: {
      text: 'Protect our municipal sanitation workers: always wrap safely.',
      linkText: 'Learn Municipal Handover Guidelines',
      linkTo: '/collection',
    },
  },
  {
    id: 'yellow',
    name: 'Yellow / E-Waste Bin',
    subtitle: 'Electronic & Battery Waste',
    accent: 'amber',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    borderClass: 'border-amber-500/30 dark:border-amber-500/40 shadow-sm dark:shadow-glow-amber',
    bgHeader: 'bg-amber-50 dark:bg-amber-950/40',
    indicatorBg: 'bg-amber-600',
    icon: Cpu,
    description:
      'Discarded electrical or electronic equipment containing precious metals as well as heavy metals like lead, cadmium, and lithium.',
    accepted: [
      'Old smartphones, keypad phones, tablets & chargers',
      'USB cables, power cords & extension strips',
      'Lithium-ion batteries & disposable AA/AAA cells',
      'Computer peripherals: mice, keyboards, hard drives',
      'Small kitchen appliances (broken toasters, blenders)',
      'Headphones, remote controls & printed circuit boards',
    ],
    rejected: [
      'Wet kitchen waste or sanitary items',
      'Broken glass or plastic food containers',
    ],
    preparationTip:
      'Never break, crush or burn electronics at home. Store in a dry box until e-waste drop-off.',
    homeAction: {
      text: 'Find authorized local drop-off points for electronics in Srinagar.',
      linkText: 'Find E-Waste Recyclers',
      linkTo: '/recyclers',
    },
  },
];

export default function Bins() {
  const [activeTab, setActiveTab] = useState('all');

  const filteredBins =
    activeTab === 'all' ? BIN_DATA : BIN_DATA.filter((b) => b.id === activeTab);

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
          <Trash2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Srinagar Municipal Segregation Standard (SWM Rules 2016)</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#26372B] dark:text-[#F3F6FA] tracking-tight">
          Which colour dustbin should I use?
        </h1>
        <p className="text-base sm:text-lg text-[#526356] dark:text-slate-300">
          Segregating waste at home is the single most powerful action to stop landfill overflow,
          protect the Dal Lake watershed, and ensure recyclable resources are recovered safely.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-[#21834A] text-white shadow-sm'
              : 'bg-white dark:bg-[#121B2F] text-[#526356] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-emerald-500'
          }`}
        >
          All 4 Bins
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('green')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'green'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#121B2F] text-[#526356] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-emerald-500'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          Green (Wet Waste)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('blue')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'blue'
              ? 'bg-sky-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#121B2F] text-[#526356] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-sky-500'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
          Blue (Dry Recyclable)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('red')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'red'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#121B2F] text-[#526356] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-rose-500'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
          Red / Black (Sanitary & Hazardous)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('yellow')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'yellow'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white dark:bg-[#121B2F] text-[#526356] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-amber-500'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
          Yellow (E-Waste)
        </button>
      </div>

      {/* Bin Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredBins.map((bin) => {
          const BinIcon = bin.icon;
          return (
            <div
              key={bin.id}
              className={`rounded-2xl bg-white dark:bg-[#121B2F] border ${bin.borderClass} overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5`}
            >
              <div>
                {/* Header */}
                <div className={`p-6 border-b border-[#DCE6DF] dark:border-[#1E2C48] ${bin.bgHeader} flex items-start justify-between gap-4`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl ${bin.indicatorBg} text-white flex items-center justify-center shadow-md flex-shrink-0`}>
                      <BinIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-[#26372B] dark:text-[#F3F6FA]">
                          {bin.name}
                        </h2>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${bin.badgeClass}`}>
                          {bin.subtitle}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#526356] dark:text-slate-300 mt-1">
                        {bin.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content: What goes in vs What stays out */}
                <div className="p-6 space-y-6">
                  {/* Accepted */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                      <span>What goes into this bin:</span>
                    </div>
                    <ul className="space-y-1.5 pl-6 text-sm text-[#26372B] dark:text-slate-200">
                      {bin.accepted.map((item, idx) => (
                        <li key={idx} className="list-disc">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Rejected */}
                  <div className="space-y-2.5 pt-4 border-t border-[#DCE6DF]/60 dark:border-[#1E2C48]">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                      <span>Never put these inside:</span>
                    </div>
                    <ul className="space-y-1.5 pl-6 text-sm text-[#526356] dark:text-slate-400">
                      {bin.rejected.map((item, idx) => (
                        <li key={idx} className="list-disc">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Preparation Tip */}
                  <div className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] flex items-start gap-3 text-xs sm:text-sm text-[#526356] dark:text-slate-300">
                    <Info className="w-4 h-4 text-[#21834A] dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#26372B] dark:text-[#F3F6FA]">Handling advice: </strong>
                      {bin.preparationTip}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer action / home alternative */}
              <div className="p-4 bg-[#F2F7F3] dark:bg-[#0E1626] border-t border-[#DCE6DF] dark:border-[#1E2C48] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <span className="text-xs text-[#526356] dark:text-slate-400">
                  {bin.homeAction.text}
                </span>
                <Link
                  to={bin.homeAction.linkTo}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#21834A] dark:text-emerald-400 hover:underline flex-shrink-0"
                >
                  <span>{bin.homeAction.linkText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Srinagar Municipal Collection & Next Steps Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-[#121B2F] dark:to-[#18243E] border border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E5F4E8] dark:bg-emerald-950/70 text-[#21834A] dark:text-emerald-300">
              <Truck className="w-3.5 h-3.5" />
              <span>Municipal Waste Bus Tracking</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-[#26372B] dark:text-[#F3F6FA]">
              Have waste that cannot be reused at home? Hand it to the Waste Bus!
            </h3>
            <p className="text-sm text-[#526356] dark:text-slate-300">
              Clear Waste connects with municipal collection vehicles. You can track their live GPS
              position when they are broadcasting in your ward and receive a reminder when the bus
              is within 500 meters of your doorstep.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#21834A] hover:bg-[#1B6E3E] text-white text-sm font-semibold transition-colors shadow-xs"
            >
              <Truck className="w-4 h-4" />
              <span>Track Waste Bus</span>
            </Link>
            <Link
              to="/smart-bins"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white dark:bg-[#1E2C48] border border-[#DCE6DF] dark:border-[#1E2C48] text-[#26372B] dark:text-[#F3F6FA] hover:border-emerald-500 text-sm font-semibold transition-colors"
            >
              <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Find Nearby Smart Dustbins</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
