import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Upload,
  AlertCircle,
  RefreshCw,
  Repeat,
  Sprout,
  Recycle,
  Truck,
  ArrowRight,
  Award,
  Info,
  CheckCircle2,
  Trash2,
  HelpCircle,
  ExternalLink,
  ShieldAlert,
  Flame,
  Leaf,
  Layers,
  MapPin,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ALL_CATEGORIES = [
  'Organic/Food Waste',
  'Plastic',
  'Paper/Cardboard',
  'Glass',
  'Metal',
  'E-Waste',
  'Textile',
  'Hazardous/Special Waste',
  'Residual Waste',
];

// Rich home reuse & dustbin colour data tailored to Clear Waste's core goal:
// Maximize home recycling & provide crystal-clear bin segregation rules.
const WASTE_KNOWLEDGE_BASE = {
  'Organic/Food Waste': {
    category: 'Organic/Food Waste',
    homeTitle: 'Turn Kitchen Waste into Garden Gold at Home',
    homeSummary:
      'Over 50% of household waste in Srinagar is organic. You can compost it into organic fertilizer or nourish specific plants right on your balcony or garden, cutting waste at the source.',
    binColor: 'Green Bin',
    binSubtitle: 'Wet & Biodegradable Municipal Stream',
    binBadgeClass:
      'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800',
    binIndicatorBg: 'bg-emerald-600',
    binGlow: 'border-emerald-500/30 dark:border-emerald-500/40 shadow-sm dark:shadow-glow-green',
    binInstructions:
      'Drain liquids before putting in the Green Bin. Never use non-biodegradable polythene bags. Hand over directly to the municipal waste bus during morning collection rounds.',
    homeRecyclingIdeas: [
      {
        title: 'Make Organic Compost / Khad',
        desc: 'Combine kitchen greens (vegetable peels, fruit rinds, tea bags) with dry browns (dry leaves, shredded cartons) in an earthen pot or aerated bin. Turns into rich black soil in 4–6 weeks.',
        tag: 'Composting',
        icon: Sprout,
      },
      {
        title: 'Feed Specific Flowers & Plants',
        desc: 'Used coffee grounds add gentle acidity for rose bushes and hydrangeas. Dried banana peels deliver potassium for blooming flowers and tomatoes. Crushed eggshells prevent calcium deficiency.',
        tag: 'Plant Nutrition',
        icon: Leaf,
      },
      {
        title: 'Regrow Fresh Greens from Scraps',
        desc: 'Place scallion (spring onion) roots, celery bottoms, or mint cuttings in shallow water on a sunny windowsill. They will sprout fresh edible greens within a week.',
        tag: 'Zero Cost Food',
        icon: CheckCircle2,
      },
      {
        title: 'Bio-Gas Potential',
        desc: 'If your neighborhood or housing society has an anaerobic digester or biomethanation plant, kitchen food scraps generate clean cooking gas and rich liquid slurry.',
        tag: 'Clean Energy',
        icon: Flame,
      },
    ],
  },

  Plastic: {
    category: 'Plastic',
    homeTitle: 'Repurpose Clean Plastic Before Throwing It Away',
    homeSummary:
      'Plastic takes up to 450 years to degrade. Reusing containers at home keeps microplastics out of our drinking water and Dal Lake.',
    binColor: 'Blue Bin',
    binSubtitle: 'Dry & Recyclable Municipal Stream',
    binBadgeClass:
      'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
    binIndicatorBg: 'bg-sky-600',
    binGlow: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
    binInstructions:
      'Golden Rule: Rinse food or milk residue, let dry, and flatten bottles to save volume. Clean dry plastic is readily processed by local recyclers.',
    homeRecyclingIdeas: [
      {
        title: 'Self-Watering Planters',
        desc: 'Cut a 1L or 2L plastic bottle in half. Invert the funnel top into the bottom half with a cotton wick to keep indoor herbs and flowers watered automatically.',
        tag: 'Gardening',
        icon: Sprout,
      },
      {
        title: 'Balcony Vertical Herb Garden',
        desc: 'Hang washed plastic bottles horizontally on a balcony railing or sunny wall. Fill with potting soil to grow mint, coriander, or spinach.',
        tag: 'Home Farming',
        icon: Leaf,
      },
      {
        title: 'Storage & Hardware Organizers',
        desc: 'Rinsed plastic jars and tubs make transparent organizers for nails, screws, stationery, craft supplies, or bird seed feeders.',
        tag: 'Home Organization',
        icon: Layers,
      },
      {
        title: 'Safety Warning: Never Burn Plastic',
        desc: 'Burning plastic at home releases deadly dioxins, furans, and toxic smoke that cause respiratory harm. If not reusable, hand it to the municipal waste bus or local recyclers.',
        tag: 'Safety Rule',
        icon: ShieldAlert,
        warning: true,
      },
    ],
  },

  'Paper/Cardboard': {
    category: 'Paper/Cardboard',
    homeTitle: 'Reuse Cardboard & Feed Composts at Home',
    homeSummary:
      'Clean unbleached cardboard is high in carbon and can nourish your garden, suppress weeds, or serve as free packing and storage organizers.',
    binColor: 'Blue Bin',
    binSubtitle: 'Dry Recyclables & Fibre Stream',
    binBadgeClass:
      'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
    binIndicatorBg: 'bg-sky-600',
    binGlow: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
    binInstructions:
      'Keep paper dry and unsoiled. Flatten cardboard cartons and tie in bundles. Oily pizza boxes or grease-stained paper cannot be recycled in the blue bin (shred them for compost instead).',
    homeRecyclingIdeas: [
      {
        title: 'Compost Carbon Layer ("Browns")',
        desc: 'Tear egg cartons, plain corrugated boxes, and unprinted brown paper into small strips. Mix 2 parts shredded paper with 1 part wet kitchen scraps to eliminate compost odour.',
        tag: 'Composting',
        icon: Sprout,
      },
      {
        title: 'Sheet Mulch & Garden Weed Barrier',
        desc: 'Lay clean flattened cardboard boxes over soil beds and cover with dried leaves or compost. It suppresses stubborn weeds and naturally decomposes into organic humus.',
        tag: 'Soil Health',
        icon: Leaf,
      },
      {
        title: 'Biodegradable Seed Starter Pots',
        desc: 'Fold newspaper strips or toilet paper rolls into mini seedling pots. When your seedling sprouts, plant the entire pot directly into the garden soil — roots grow right through.',
        tag: 'Zero Waste Pots',
        icon: CheckCircle2,
      },
      {
        title: 'Home Storage & Shipping',
        desc: 'Keep sturdy delivery cartons for seasonal clothing storage, moving house, or share them with neighbours planning a house shift on Clear Waste Exchange.',
        tag: 'Reuse',
        icon: Repeat,
      },
    ],
  },

  Glass: {
    category: 'Glass',
    homeTitle: 'Sterilize & Repurpose Glass Jars Endlessly',
    homeSummary:
      'Glass is 100% infinitely recyclable and non-porous. It does not leach chemicals and makes the finest storage containers for homemade foods.',
    binColor: 'Blue Bin',
    binSubtitle: 'Clean Glass & Dry Stream',
    binBadgeClass:
      'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
    binIndicatorBg: 'bg-sky-600',
    binGlow: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
    binInstructions:
      'Rinse jars and remove metal lids (recycle lids with metals). Broken glass must be carefully wrapped in old newspaper to prevent injury to municipal sanitation workers.',
    homeRecyclingIdeas: [
      {
        title: 'Homemade Pickling & Pantry Storage',
        desc: 'Boil jars for 5 minutes to sterilize. Ideal for Kashmiri pickles (achar), spices, pulses, jams, dried herbs, and honey storage.',
        tag: 'Food Preservation',
        icon: Layers,
      },
      {
        title: 'Water Plant Propagation',
        desc: 'Place cuttings of pothos (money plant), spider plants, or kitchen herbs into water-filled glass jars on your dining table or window sill.',
        tag: 'Home Decor',
        icon: Sprout,
      },
      {
        title: 'Candle & Fairy Light Holders',
        desc: 'Turn empty salsa or jam jars into ambient candle lanterns or fairy-light bedside nightlights with simple jute string wrapping.',
        tag: 'Craft',
        icon: CheckCircle2,
      },
      {
        title: 'Neighbourhood Share',
        desc: 'If you have excess unbroken glass jars, list them for free pickup on Clear Waste Reuse & Exchange for home canning enthusiasts.',
        tag: 'Community',
        icon: Repeat,
      },
    ],
  },

  Metal: {
    category: 'Metal',
    homeTitle: 'High-Value Scrap & Sturdy Household Organizers',
    homeSummary:
      'Aluminium and steel cans are valuable infinitely recyclable resources. Clean cans make practical desk holders, planters, or cash-back scrap items.',
    binColor: 'Blue Bin',
    binSubtitle: 'Metal & Can Stream',
    binBadgeClass:
      'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
    binIndicatorBg: 'bg-sky-600',
    binGlow: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
    binInstructions:
      'Rinse out food tins. Push can lids inside the tin so sharp edges do not cause cuts. Keep dry alongside paper and plastics.',
    homeRecyclingIdeas: [
      {
        title: 'Desk & Kitchen Tool Organizers',
        desc: 'Clean tin food cans, sand any sharp rim, and decorate with rope or paint to hold pens, cutlery, paintbrushes, and scissors.',
        tag: 'Organization',
        icon: Layers,
      },
      {
        title: 'Mini Succulent & Herb Planters',
        desc: 'Punch 2–3 small drainage holes in the bottom of clean aluminium or steel cans. Fill with soil and plant kitchen coriander or succulents.',
        tag: 'Planters',
        icon: Sprout,
      },
      {
        title: 'Scrap Cash with Local Recyclers',
        desc: 'Aluminium cans and scrap iron carry substantial scrap value. Accumulate clean metal items and sell to authorized Srinagar scrap dealers.',
        tag: 'Scrap Value',
        icon: Recycle,
      },
    ],
  },

  'E-Waste': {
    category: 'E-Waste',
    homeTitle: 'Specialized E-Waste Recovery Only (Cannot Be Processed at Home)',
    homeSummary:
      'Electronics contain toxic lead, cadmium, and mercury alongside gold and copper. They require certified dismantling facilities and should never be dismantled or burned at home.',
    binColor: 'Yellow Bin / Dedicated E-Waste',
    binSubtitle: 'Specialized Electronic Collection',
    binBadgeClass:
      'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800',
    binIndicatorBg: 'bg-amber-600',
    binGlow: 'border-amber-500/30 dark:border-amber-500/40 shadow-sm dark:shadow-glow-amber',
    binInstructions:
      'Never place electronic items or batteries in green or blue domestic bins. Store them safely in a dry cardboard box and hand over at authorized e-waste points or book on-demand pickup.',
    homeRecyclingIdeas: [
      {
        title: 'Safety Rule: Never Burn or Break at Home',
        desc: 'Crushing or burning electronics releases cancer-causing fumes and toxic battery acids that contaminate domestic soil and air.',
        tag: 'Safety Rule',
        icon: ShieldAlert,
        warning: true,
      },
      {
        title: 'Backup & Factory Reset Usable Phones',
        desc: 'If an old device still turns on, back up your photos, factory-reset it, and donate or sell it as a backup learning phone on Clear Waste Exchange.',
        tag: 'Reuse',
        icon: Repeat,
      },
      {
        title: 'Hand Over to Municipal E-Waste Drives',
        desc: 'Book an on-demand municipal e-waste pickup or drop items at authorized electronics recovery centres listed on our Recyclers Directory.',
        tag: 'Certified Recyclers',
        icon: Truck,
      },
    ],
  },

  Textile: {
    category: 'Textile',
    homeTitle: 'Upcycle Old Fabric into Cleaning Rags & Home Decor',
    homeSummary:
      'Discarded clothes and torn fabric can be easily turned into cleaning cloths, mop pads, cushion stuffing, or passed on to neighbours if in good condition.',
    binColor: 'Blue / Dry Recovery Stream',
    binSubtitle: 'Dry Clean Textile Stream',
    binBadgeClass:
      'bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-800',
    binIndicatorBg: 'bg-sky-600',
    binGlow: 'border-sky-500/30 dark:border-sky-500/40 shadow-sm dark:shadow-glow-blue',
    binInstructions:
      'Keep discarded textiles dry and bundle them cleanly. Wet fabric moulds quickly and cannot be mechanically shredded for recovery.',
    homeRecyclingIdeas: [
      {
        title: 'Zero-Waste Kitchen & Dusting Rags',
        desc: 'Cut old cotton t-shirts, worn towels, or bedsheets into square rags. Washable and reusable hundreds of times, replacing paper towels entirely.',
        tag: 'Household Cleaning',
        icon: Layers,
      },
      {
        title: 'Cushion & Pet Bed Filling',
        desc: 'Shred torn synthetic, flannel, or woollen garments into small fabric strips. Use as comfortable, washable stuffing for floor cushions or pet beds.',
        tag: 'Upcycling',
        icon: CheckCircle2,
      },
      {
        title: 'Share Wearable Clothes with Neighbours',
        desc: 'If clothes are clean and gently worn, post them on Clear Waste Exchange so local families or students can reuse them.',
        tag: 'Community',
        icon: Repeat,
      },
    ],
  },

  'Hazardous/Special Waste': {
    category: 'Hazardous/Special Waste',
    homeTitle: 'Requires Safe Municipal Disposal (Do NOT Process at Home)',
    homeSummary:
      'Pesticides, paints, expired medicines, sanitary items, syringes, and mercury thermometers pose health hazards. Strict source segregation protects sanitation staff.',
    binColor: 'Red / Black Bin',
    binSubtitle: 'Domestic Hazardous & Sanitary Stream',
    binBadgeClass:
      'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800',
    binIndicatorBg: 'bg-rose-600',
    binGlow: 'border-rose-500/30 dark:border-rose-500/40 shadow-sm dark:shadow-glow-rose',
    binInstructions:
      'Wrap sanitary waste securely in newspaper and mark with a red cross (X). Expired medicines must remain in blister packs. Syringes must be capped in puncture-proof bottles.',
    homeRecyclingIdeas: [
      {
        title: 'Never Compost or Burn',
        desc: 'Hazardous chemicals contaminate ground soil, kill beneficial composting microbes, and emit lethal fumes if burned.',
        tag: 'Critical Safety',
        icon: ShieldAlert,
        warning: true,
      },
      {
        title: 'Wrap & Mark with Red Cross',
        desc: 'Wrap used sanitary items or broken glass in multiple newspaper folds. Mark with a red marker so municipal workers can handle with safety gloves.',
        tag: 'Safe Packaging',
        icon: Layers,
      },
      {
        title: 'Hand Over to Municipal Waste Bus',
        desc: 'Hand hazardous and sanitary items separately to the driver or helper during the morning waste bus rounds.',
        tag: 'Municipal Handover',
        icon: Truck,
      },
    ],
  },

  'Residual Waste': {
    category: 'Residual Waste',
    homeTitle: 'Non-Recyclable Domestic Trash',
    homeSummary:
      'Heavily soiled, multi-layer laminated pouches or sweeps that cannot be composted or mechanically recycled at home. Minimize generation by choosing reusable packaging.',
    binColor: 'Black / Residual Bin',
    binSubtitle: 'Non-Recyclable Domestic Refuse',
    binBadgeClass:
      'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700',
    binIndicatorBg: 'bg-slate-600',
    binGlow: 'border-slate-500/30 dark:border-slate-500/40 shadow-sm',
    binInstructions:
      'Keep residual waste dry and hand over to the municipal collection bus for safe scientific processing.',
    homeRecyclingIdeas: [
      {
        title: 'Practice Source Reduction',
        desc: 'Carry cloth tote bags when shopping, buy bulk grains without plastic wrappers, and choose glass or cardboard packaging whenever possible.',
        tag: 'Waste Prevention',
        icon: Leaf,
      },
      {
        title: 'Hand Over to Waste Bus',
        desc: 'Track the morning collection bus in your ward and hand over the residual bin directly to prevent open neighborhood dumping.',
        tag: 'Municipal Collection',
        icon: Truck,
      },
    ],
  },
};

export default function Scan() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [manualOverride, setManualOverride] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);

  // Core dual-mode state requested by the user:
  // 'home' = "How can I reuse or recycle this at home?"
  // 'bin' = "Which colour dustbin should I use?"
  const [activeMode, setActiveMode] = useState('home');

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const { refreshUser } = useAuth() || {};

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid photo (JPEG, PNG or WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('This photo is larger than 5 MB. Please choose a smaller image.');
      return;
    }

    setError(null);
    setResult(null);
    setManualOverride(false);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setAnalyzing(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const res = await api.post('/ai/classify', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setResult(res.data.data);
        setActiveCategory(res.data.data.predictedCategory);
        if (res.data.data.ecoCreditsEarned > 0 && refreshUser) {
          refreshUser();
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.error?.message ||
          'We could not analyze this photo right now. You can choose a material category below.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setManualOverride(false);
    setActiveCategory(null);
    setActiveMode('home');
  };

  const handleSelectManualCategory = (cat) => {
    setActiveCategory(cat);
    setManualOverride(true);
    setResult({
      predictedCategory: cat,
      confidenceLevel: 'MANUAL',
      confidence: null,
      imageUrl: previewUrl,
    });
  };

  const knowledge =
    WASTE_KNOWLEDGE_BASE[activeCategory] || WASTE_KNOWLEDGE_BASE['Residual Waste'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>AI Waste Assistant & Segregation Guide</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#26372B] dark:text-[#F3F6FA] tracking-tight">
          Recycle at home or find the right dustbin
        </h1>
        <p className="text-sm sm:text-base text-[#526356] dark:text-slate-300 max-w-2xl">
          Enter what waste you have or take a quick photo with AI. Clear Waste shows you how to reuse
          it at home to prevent waste generation, or which dustbin colour to use.
        </p>
      </div>

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-sm text-rose-800 dark:text-rose-300 card-glow-rose"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-2 flex-1">
            <p>{error}</p>
            <p className="text-xs font-semibold">
              You can still choose the material directly below without uploading:
            </p>
          </div>
        </div>
      )}

      {/* STEP 1: INPUT — Photo Upload OR Direct Manual Selection */}
      {!result ? (
        <div className="rounded-2xl bg-white dark:bg-[#101B30] border border-cyan-500/30 dark:border-cyan-500/40 p-6 sm:p-8 space-y-6 card-glow-cyan">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />

          {!previewUrl ? (
            <div className="space-y-8">
              {/* Camera Upload Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label="Upload photo of waste item"
                className="border-2 border-dashed border-[#C5D4C9] dark:border-cyan-500/30 hover:border-[#21834A] dark:hover:border-cyan-400 rounded-2xl p-8 sm:p-10 text-center cursor-pointer transition-colors bg-[#F8FAF8] dark:bg-[#14223A]/50"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/10 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
                  <Camera className="w-8 h-8" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#26372B] dark:text-[#F8FAFC]">
                  Take a photo or upload an image
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#526356] dark:text-[#A8B5C8] max-w-md mx-auto">
                  Place a single waste item clearly in view for best classification.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-sm font-semibold transition-all shadow-[0_0_15px_-2px_rgba(6,182,212,0.4)] hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Camera className="w-4 h-4" />
                  <span>Take a Photo</span>
                </button>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-[#14223A] hover:bg-[#F8FAF8] dark:hover:bg-[#18243E] text-[#26372B] dark:text-[#F8FAFC] text-sm font-semibold border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-cyan-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                >
                  <Upload className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Choose from Gallery</span>
                </button>
              </div>

              {/* Alternative: Direct Material Picker (User doesn't have to upload) */}
              <div className="pt-6 border-t border-[#DCE6DF] dark:border-[#1E2C48] space-y-3">
                <div className="text-center space-y-1">
                  <h3 className="text-sm font-bold text-[#26372B] dark:text-[#F8FAFC]">
                    Or select your waste type directly:
                  </h3>
                  <p className="text-xs text-[#526356] dark:text-[#A8B5C8]">
                    Already know what material you have? Click below to instantly see home reuse tips & dustbin colour.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  {ALL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleSelectManualCategory(cat)}
                      className="px-3.5 py-2 rounded-xl bg-[#F8FAF8] dark:bg-[#14223A] hover:bg-cyan-500/10 dark:hover:bg-cyan-950/40 text-xs font-semibold text-[#26372B] dark:text-[#F8FAFC] border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-cyan-500/40 transition-colors"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Preview Screen */
            <div className="space-y-6">
              <div className="relative max-w-sm mx-auto rounded-2xl overflow-hidden border border-[#DCE6DF] dark:border-[#1E2C48] bg-slate-900 aspect-4/3 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt="Selected waste item"
                  className="w-full h-full object-contain"
                />

                {analyzing && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs flex flex-col items-center justify-center text-white p-4 text-center"
                  >
                    <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin" />
                    <span className="mt-3 text-sm font-semibold text-white">
                      Analyzing with AI model...
                    </span>
                    <span className="text-xs text-white/80 mt-1">
                      Checking material category and recovery pathways
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={analyzing}
                  className="px-5 py-3 rounded-xl bg-white dark:bg-[#14223A] hover:bg-slate-100 dark:hover:bg-[#18243E] text-[#26372B] dark:text-[#F8FAFC] border border-[#DCE6DF] dark:border-[#1E2C48] text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  Pick Different Image
                </button>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white text-sm font-semibold transition-all shadow-[0_0_18px_-2px_rgba(6,182,212,0.45)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
                >
                  <span>{analyzing ? 'Classifying...' : 'Classify with AI'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* STEP 2: RESULTS — DUAL-MODE EXPERIENCE */
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Summary Card */}
          <div className="rounded-2xl bg-white dark:bg-[#101B30] border border-cyan-500/30 dark:border-cyan-500/40 p-6 sm:p-8 space-y-6 card-glow-cyan">
            <div className="flex flex-col sm:flex-row items-start gap-5 pb-6 border-b border-[#DCE6DF] dark:border-[#1E2C48]">
              {(result.imageUrl || previewUrl) && (
                <div className="w-full sm:w-32 h-32 rounded-xl overflow-hidden border border-[#DCE6DF] dark:border-[#1E2C48] bg-[#F8FAF8] dark:bg-[#0E1626] flex-shrink-0">
                  <img
                    src={result.imageUrl || previewUrl}
                    alt="Scanned item"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#21834A] dark:text-[#38D37E]">
                    {manualOverride ? 'Selected Material' : 'AI Classification'}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${knowledge.binBadgeClass}`}>
                    {knowledge.binColor}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#26372B] dark:text-[#F3F6FA]">
                  {activeCategory}
                </h2>

                <p className="text-sm text-[#526356] dark:text-slate-300 leading-relaxed">
                  {knowledge.homeSummary}
                </p>

                {result.ecoCreditsEarned > 0 && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E] text-xs font-bold mt-1">
                    <Award className="w-4 h-4" />
                    <span>+{result.ecoCreditsEarned} Eco-Credits added to your wallet!</span>
                  </div>
                )}
              </div>
            </div>

            {/* Confidence / Quick Switcher Notice */}
            <div className="p-3.5 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#526356] dark:text-slate-300 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#21834A] dark:text-[#38D37E]" />
                  <span>Not the right material? Switch category instantly:</span>
                </span>
                {result.confidence != null && result.confidenceLevel !== 'MANUAL' && (
                  <span className="text-[11px] font-bold text-[#526356] dark:text-slate-400 tabular-nums">
                    Confidence:{' '}
                    {Math.min(
                      100,
                      Math.max(
                        0,
                        Number(result.confidence) <= 1
                          ? Number(result.confidence) * 100
                          : Number(result.confidence)
                      )
                    ).toFixed(1)}
                    %
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {ALL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectManualCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      activeCategory === cat
                        ? 'bg-[#21834A] text-white font-bold'
                        : 'bg-white dark:bg-[#121B2F] text-[#26372B] dark:text-slate-300 border border-[#DCE6DF] dark:border-[#1E2C48] hover:border-emerald-500'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* DUAL MODE SELECTOR BUTTONS (Crucial User Requirement) */}
            <div className="pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 bg-[#F2F7F3] dark:bg-[#0B1426] rounded-2xl border border-[#DCE6DF] dark:border-[#1E2C48]">
                {/* Mode A: Reuse & Recycle at Home */}
                <button
                  type="button"
                  onClick={() => setActiveMode('home')}
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeMode === 'home'
                      ? 'bg-white dark:bg-[#14223A] text-[#21834A] dark:text-[#22C55E] shadow-sm border border-emerald-500/50 shadow-[0_0_15px_-3px_rgba(34,197,94,0.3)]'
                      : 'text-[#526356] dark:text-[#A8B5C8] hover:text-[#26372B] dark:hover:text-white'
                  }`}
                >
                  <Sprout className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>1. How can I reuse or recycle this at home?</span>
                </button>

                {/* Mode B: Which Colour Dustbin */}
                <button
                  type="button"
                  onClick={() => setActiveMode('bin')}
                  className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeMode === 'bin'
                      ? 'bg-white dark:bg-[#14223A] text-cyan-600 dark:text-cyan-400 shadow-sm border border-cyan-500/50 shadow-[0_0_15px_-3px_rgba(6,182,212,0.3)]'
                      : 'text-[#526356] dark:text-[#A8B5C8] hover:text-[#26372B] dark:hover:text-white'
                  }`}
                >
                  <Trash2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>2. Which colour dustbin should I use?</span>
                </button>
              </div>
            </div>

            {/* MODE CONTENT PANEL */}
            {activeMode === 'home' ? (
              /* OPTION 1: HOME REUSE & RECYCLING RECOMMENDATIONS */
              <div className="space-y-6 pt-2">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#26372B] dark:text-[#F3F6FA] flex items-center gap-2">
                    <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <span>{knowledge.homeTitle}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#526356] dark:text-slate-400">
                    Step-by-step methods to divert this waste at home before sending it for municipal disposal.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {knowledge.homeRecyclingIdeas.map((idea, idx) => {
                    const IdeaIcon = idea.icon;
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border flex flex-col justify-between space-y-3 transition-colors ${
                          idea.warning
                            ? 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                            : 'bg-white dark:bg-[#18243E] border-[#DCE6DF] dark:border-[#1E2C48]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                                idea.warning
                                  ? 'bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-200'
                                  : 'bg-[#E5F4E8] dark:bg-[#122A1E] text-[#21834A] dark:text-[#38D37E]'
                              }`}
                            >
                              {idea.tag}
                            </span>
                            <IdeaIcon
                              className={`w-4 h-4 ${
                                idea.warning
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-[#21834A] dark:text-[#38D37E]'
                              }`}
                            />
                          </div>

                          <h4 className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA]">
                            {idea.title}
                          </h4>

                          <p className="text-xs text-[#526356] dark:text-slate-300 leading-relaxed">
                            {idea.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Handover CTA if cannot recycle at home */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-[#0E1626] dark:to-[#18243E] border border-emerald-500/20 dark:border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-[#26372B] dark:text-[#F3F6FA] flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                      <span>Cannot reuse or recycle this at home?</span>
                    </h4>
                    <p className="text-xs text-[#526356] dark:text-slate-300">
                      Give it to the municipal waste bus when it reaches your ward or check nearby verified recyclers.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link
                      to="/collection"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#21834A] hover:bg-[#1B6E3E] text-white text-xs font-bold transition-colors"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Track Waste Bus</span>
                    </Link>
                    <Link
                      to="/recyclers"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#18243E] border border-[#DCE6DF] dark:border-[#1E2C48] text-xs font-bold text-[#26372B] dark:text-slate-200 hover:border-emerald-500"
                    >
                      <Recycle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Recyclers</span>
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              /* OPTION 2: DUSTBIN COLOUR & MUNICIPAL SEGREGATION RULES */
              <div className="space-y-6 pt-2">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#26372B] dark:text-[#F3F6FA] flex items-center gap-2">
                    <Trash2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                    <span>Which dustbin should I use for {activeCategory}?</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-[#526356] dark:text-slate-400">
                    Srinagar Municipal Corporation & Solid Waste Management Rules 2016 segregation standard.
                  </p>
                </div>

                {/* Bin Display Card */}
                <div className={`rounded-2xl p-6 bg-white dark:bg-[#18243E] border ${knowledge.binGlow} space-y-4`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl ${knowledge.binIndicatorBg} text-white flex items-center justify-center text-xl font-extrabold shadow-md flex-shrink-0`}>
                      <Trash2 className="w-7 h-7" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#526356] dark:text-slate-400 uppercase tracking-wider">
                        Recommended Dustbin
                      </div>
                      <div className="text-2xl font-black text-[#26372B] dark:text-[#F3F6FA]">
                        {knowledge.binColor}
                      </div>
                      <div className="text-xs font-medium text-[#526356] dark:text-slate-300">
                        {knowledge.binSubtitle}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F8FAF8] dark:bg-[#0E1626] border border-[#DCE6DF] dark:border-[#1E2C48] space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#21834A] dark:text-[#38D37E] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Handling & Disposal Instruction:</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#26372B] dark:text-slate-200 leading-relaxed">
                      {knowledge.binInstructions}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <Link
                      to="/bins"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#21834A] dark:text-[#38D37E] hover:underline"
                    >
                      <span>View Complete 4-Colour Dustbin Guide</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      to="/smart-bins"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#526356] dark:text-slate-300 hover:text-emerald-500"
                    >
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Find Public Smart Dustbin Nearby</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions: Scan another item */}
            <div className="pt-6 border-t border-[#DCE6DF] dark:border-[#1E2C48] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8FAF8] dark:bg-[#18243E] hover:bg-[#E5F4E8] dark:hover:bg-[#122A1E] text-[#26372B] dark:text-slate-200 border border-[#DCE6DF] dark:border-[#1E2C48] text-xs sm:text-sm font-semibold transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-[#21834A] dark:text-[#38D37E]" />
                <span>Scan or pick another waste item</span>
              </button>

              <Link
                to="/collection"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#21834A] dark:text-[#38D37E] hover:underline"
              >
                <span>Track waste bus schedule</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
