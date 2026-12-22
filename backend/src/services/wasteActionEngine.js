/**
 * Unified Waste-to-Action Recommendation Engine (Single Source of Truth)
 * Proposal §5.2, §5.3, §5.4, §5.5 (NDU202500069 — NIELIT / NDU Srinagar)
 *
 * Hierarchy: Reuse / Exchange -> Compost / Recover -> Recycle -> Collection / Disposal
 * Colour-coded prototype mapping (§5.5):
 *   - GREEN:  Organic / Biodegradable
 *   - BLUE:   Dry / Recyclable
 *   - BLACK:  Residual / Non-Recyclable
 *   - RED/YELLOW (Separate Container): Hazardous / Special / E-Waste
 *
 * Safety Rule (§5.4): Never automatically recommend waste as human food or animal feed.
 */

const WASTE_CLASSES = [
  'Plastic',
  'Paper/Cardboard',
  'Glass',
  'Metal',
  'Organic/Food Waste',
  'E-Waste',
  'Textile',
  'Hazardous/Special Waste',
  'Residual Waste',
];

const FOOD_FEED_SAFETY_DISCLAIMER =
  'Safety notice: This system never automatically recommends household waste as human food or animal feed; any such reuse requires independent safety verification.';

const BIN_GUIDE = [
  {
    binColor: 'GREEN',
    binName: 'Organic / Biodegradable Bin',
    purpose: 'Wet kitchen scraps, vegetable/fruit peels, tea leaves, and dry garden leaves.',
    examples: ['Vegetable & fruit peels', 'Tea leaves & coffee grounds', 'Dry Chinar/garden leaves', 'Uncooked plant trimmings'],
    avoid: ['Plastic bags', 'Meat/dairy in home bins', 'Batteries or chemicals'],
  },
  {
    binColor: 'BLUE',
    binName: 'Dry / Recyclable Bin',
    purpose: 'Clean, dry recyclable packaging, paper, glass, metal, and recoverable textiles.',
    examples: ['Rinsed PET/HDPE bottles', 'Folded clean cardboard & paper', 'Intact glass jars & bottles', 'Clean metal cans'],
    avoid: ['Wet or food-stained paper', 'Broken ceramics', 'Sanitary waste'],
  },
  {
    binColor: 'BLACK',
    binName: 'Residual / Non-Recyclable Bin',
    purpose: 'Contaminated, composite, or sanitary items without a viable recovery pathway.',
    examples: ['Sanitary products', 'Heavily soiled wrappers', 'Composite non-recyclable packaging', 'Dust & sweepings'],
    avoid: ['Recyclable containers', 'Compostable kitchen scraps', 'E-waste or hazardous items'],
  },
  {
    binColor: 'SEPARATE',
    binName: 'Separate Container (Hazardous / E-Waste)',
    purpose: 'Batteries, electronics, medicines, paint tins, and chemical containers kept isolated from household waste.',
    examples: ['Circuit boards & cables', 'Batteries & CFL bulbs', 'Expired medicines & sharps', 'Paints, solvents & aerosols'],
    avoid: ['Never mix with general bins', 'Never burn, crush, or dismantle lithium-ion batteries'],
  },
];

function evaluateRecommendation(category, condition = 'CLEAN_REUSABLE', quantity = 'HOUSEHOLD_SMALL') {
  const isReusable = condition === 'CLEAN_REUSABLE' || condition === 'SLIGHTLY_USED';
  const isSoiled = condition === 'BROKEN_SOILED' || condition === 'CONTAMINATED';

  switch (category) {
    case 'Organic/Food Waste':
      return {
        category,
        action: 'COMPOST_OR_EXCHANGE',
        primaryAction: 'COMPOST_OR_EXCHANGE',
        priorityOrder: 1,
        binColor: 'GREEN',
        binName: 'Biodegradable / Organic Bin',
        title: 'Home Composting or Bio-Waste Exchange',
        description: 'Suitable for household composting or offering as composting feedstock to nearby gardeners.',
        instruction:
          'Drain excess liquid and balance with dry brown materials (dry leaves or shredded unbleached cardboard). Never use waste automatically for animal feed without proper verification.',
        safetyWarning: FOOD_FEED_SAFETY_DISCLAIMER,
        reusable: false,
        compostable: true,
        recyclable: false,
        doNotDump: true,
        options: [
          {
            type: 'HOME_COMPOST',
            label: 'Home Compost Pile / Bin',
            recommended: true,
            guidance: 'Layer with dry brown leaves or shredded cardboard in roughly a 2:1 volume ratio (browns:greens).',
            link: '/compost',
          },
          {
            type: 'P2P_EXCHANGE',
            label: 'Offer as Composting Feedstock on Resource Exchange',
            recommended: quantity === 'COMMERCIAL_BULK' || isReusable,
            guidance: 'Nearby composters or kitchen gardeners can collect surplus plant/vegetable scraps.',
            link: '/exchange',
          },
        ],
      };

    case 'Paper/Cardboard':
      return {
        category,
        action: isReusable ? 'REUSE_OR_EXCHANGE' : 'RECYCLE',
        primaryAction: isReusable ? 'REUSE_OR_EXCHANGE' : 'RECYCLE',
        priorityOrder: isReusable ? 1 : 2,
        binColor: isSoiled ? 'BLACK' : 'BLUE',
        binName: isSoiled ? 'Residual / Non-Recyclable Bin' : 'Dry / Recyclable Bin',
        title: isReusable ? 'Direct Reuse & P2P Packaging Exchange' : 'Paper Stream Recycling',
        description: isSoiled
          ? 'Heavily soiled or oil-stained paper cannot be recycled with clean paper; place small unbleached pieces in compost only if appropriate, otherwise residual.'
          : 'Keep dry and flatten corrugated cardboard for recycling or reuse.',
        instruction: isSoiled
          ? 'Do not mix greasy/soiled paper with clean dry recyclables. Use residual bin if heavily contaminated.'
          : 'Keep dry and fold flat. Reusable shipping cartons can be shared on the Resource Exchange.',
        reusable: isReusable,
        compostable: false,
        recyclable: !isSoiled,
        options: isReusable
          ? [
              {
                type: 'P2P_EXCHANGE',
                label: 'List Clean Cartons on Resource Exchange',
                recommended: true,
                guidance: 'Residents relocating or shipping items can reuse sturdy boxes.',
                link: '/exchange',
              },
              {
                type: 'MUNICIPAL_RECYCLING',
                label: 'Dry Recyclable Blue Bin',
                recommended: false,
                guidance: 'Flatten and keep dry for local paper recyclers.',
              },
            ]
          : [
              {
                type: isSoiled ? 'MUNICIPAL_SCHEDULED_BIN' : 'MUNICIPAL_RECYCLING',
                label: isSoiled ? 'Black Residual Bin' : 'Blue Bin Dry Recyclables',
                recommended: true,
              },
            ],
      };

    case 'Plastic':
      return {
        category,
        action: 'RECYCLE',
        primaryAction: 'RECYCLE',
        priorityOrder: 2,
        binColor: 'BLUE',
        binName: 'Dry / Recyclable Bin',
        title: 'Plastic Segregation & Scrap Recovery',
        description: 'Rinse and dry PET bottles, HDPE containers, and rigid plastics before recycling.',
        instruction:
          'Drain, rinse, dry, and flatten bottles to save volume. Place in the Blue bin or deliver to a verified local recycler listed in the directory. Do not burn plastic.',
        safetyWarning: 'Never burn plastic; burning releases toxic fumes.',
        reusable: isReusable,
        compostable: false,
        recyclable: true,
        options: [
          {
            type: 'MUNICIPAL_RECYCLING',
            label: 'Dry Recyclable Blue Bin',
            recommended: true,
            guidance: 'Ensure containers are clean and dry.',
          },
          {
            type: 'RECYCLER_DEPOT',
            label: 'Drop off at Verified Plastic Recycler',
            recommended: quantity === 'COMMERCIAL_BULK',
            guidance: 'Check the verified Recycler Directory for centres near your ward.',
            link: '/recyclers',
          },
        ],
      };

    case 'Glass':
      return {
        category,
        action: isReusable ? 'REUSE' : 'RECYCLE',
        primaryAction: isReusable ? 'REUSE' : 'RECYCLE',
        priorityOrder: isReusable ? 1 : 2,
        binColor: 'BLUE',
        binName: 'Dry / Recyclable Bin',
        title: isReusable ? 'Glass Jar Reuse or Recycling' : 'Safe Glass Recycling',
        description: isReusable
          ? 'Intact clean glass jars can be reused for non-hazardous storage or shared on the exchange.'
          : 'Wrap broken glass securely and label it to protect sanitation workers.',
        instruction: 'Rinse containers. Do not mix broken ceramics or window glass with recyclable bottle glass.',
        reusable: isReusable,
        compostable: false,
        recyclable: true,
        options: [
          {
            type: 'P2P_EXCHANGE',
            label: 'Offer Intact Jars for Reuse',
            recommended: isReusable,
            link: '/exchange',
          },
          {
            type: 'MUNICIPAL_RECYCLING',
            label: 'Blue Bin (Wrapped Safely if Broken)',
            recommended: !isReusable,
          },
        ],
      };

    case 'Metal':
      return {
        category,
        action: 'RECYCLE_SCRAP',
        primaryAction: 'RECYCLE_SCRAP',
        priorityOrder: 2,
        binColor: 'BLUE',
        binName: 'Dry / Recyclable Bin',
        title: 'Scrap Metal Recovery',
        description: 'Clean aluminium cans, tin containers, and scrap metal have high recyclability.',
        instruction: 'Empty and rinse food/beverage tins. Route to the Blue bin or a verified local scrap recycler.',
        reusable: isReusable,
        compostable: false,
        recyclable: true,
        options: [
          {
            type: 'SCRAP_DEALER',
            label: 'Check Verified Scrap Recyclers',
            recommended: true,
            guidance: 'Consult the Recycler Directory for centres accepting metal.',
            link: '/recyclers',
          },
        ],
      };

    case 'E-Waste':
      return {
        category,
        action: 'SPECIAL_DROP_OFF',
        primaryAction: 'HAZARDOUS_SPECIAL_DEPOT',
        priorityOrder: 3,
        binColor: 'YELLOW',
        binName: 'Separate E-Waste Container',
        title: 'Authorized E-Waste Drop-Off',
        description: 'Electronic waste contains heavy metals and circuitry. Keep separate from household garbage.',
        instruction:
          'Store safely and deposit through a verified authorized e-waste recycler or request special collection. Never dismantle batteries or circuit boards at home.',
        safetyWarning: 'Do not burn, crush, puncture, or dismantle lithium-ion batteries or circuit boards at home.',
        reusable: isReusable,
        compostable: false,
        recyclable: true,
        options: [
          {
            type: 'AUTHORIZED_EWASTE_CENTER',
            label: 'Find Verified E-Waste Collection Channel',
            recommended: true,
            guidance: 'Use the Recycler Directory or request special pickup if no nearby depot is verified yet.',
            link: '/recyclers',
          },
        ],
      };

    case 'Textile':
      return {
        category,
        action: isReusable ? 'REUSE_OR_DONATE' : 'RECYCLE',
        primaryAction: isReusable ? 'DONATE_OR_EXCHANGE' : 'RECYCLE',
        priorityOrder: 1,
        binColor: 'BLUE',
        binName: 'Dry / Recyclable Bin',
        title: 'Textile Reuse & Secondary Recovery',
        description: isReusable
          ? 'Clean wearable clothing can be shared or donated via the Resource Exchange.'
          : 'Clean unusable fabric can be repurposed into utility rags or routed to textile recycling.',
        instruction: 'Keep textiles dry. List clean reusable garments on the Resource Exchange before disposal.',
        reusable: isReusable,
        compostable: false,
        recyclable: true,
        options: [
          {
            type: 'P2P_EXCHANGE',
            label: 'List Clean Textiles on Resource Exchange',
            recommended: isReusable,
            link: '/exchange',
          },
        ],
      };

    case 'Hazardous/Special Waste':
      return {
        category,
        action: 'HAZARDOUS_HANDLING',
        primaryAction: 'HAZARDOUS_ISOLATION',
        priorityOrder: 4,
        binColor: 'RED',
        binName: 'Separate Hazardous Waste Container',
        title: 'Isolated Hazardous & Special Waste',
        description: 'Batteries, paints, chemicals, and medical waste require isolated handling.',
        instruction:
          'Keep tightly sealed away from children, food, and water bodies. Request special hazardous collection through municipal channels.',
        safetyWarning: 'Potentially corrosive, toxic, or biohazardous. Do not mix with general bins or waterways.',
        reusable: false,
        compostable: false,
        recyclable: false,
        options: [
          {
            type: 'MUNICIPAL_SPECIAL_PICKUP',
            label: 'Request Special Hazardous Collection',
            recommended: true,
            link: '/collection',
          },
        ],
      };

    default:
      return {
        category: 'Residual Waste',
        action: 'MUNICIPAL_DISPOSAL',
        primaryAction: 'MUNICIPAL_DISPOSAL',
        priorityOrder: 5,
        binColor: 'BLACK',
        binName: 'Residual / Non-Recyclable Bin',
        title: 'Controlled Residual Disposal',
        description: 'Non-recyclable sanitary or contaminated composite waste with no recovery pathway.',
        instruction: 'Place securely inside the Black/Grey residual waste container for municipal collection.',
        reusable: false,
        compostable: false,
        recyclable: false,
        options: [
          {
            type: 'MUNICIPAL_SCHEDULED_BIN',
            label: 'Black/Grey Residual Container',
            recommended: true,
          },
        ],
      };
  }
}

module.exports = {
  WASTE_CLASSES,
  BIN_GUIDE,
  FOOD_FEED_SAFETY_DISCLAIMER,
  evaluateRecommendation,
};
