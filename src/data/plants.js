// Kansas-focused plant catalog. Zone refs: most of KS = 6a/6b, NW corner 5b, SE 7a.
// Frost dates (Wichita avg): last spring ~Apr 15, first fall ~Oct 20.
// "plantWindow" = days offset from last spring frost (negative = before, positive = after).
// "perSqFt" = square-foot-gardening density (1, 4, 9, or 16 plants per 1ft cell).
// "phRange" = optimum soil pH window. Most veggies thrive 6.0–7.0; brassicas tolerate higher.
// "soilPref" = preferred soil textures. KS soils: silty loam (central), clay (east), sandy (west).
// Companions/antagonists drawn from extension service guidance (KSU, common companion planting refs).

export const PLANTS = [
  { id: 'tomato', name: 'Tomato', family: 'nightshade', color: '#c0392b', spacing: 2, perSqFt: 1, sun: 'full', water: 'medium', phRange: [6.0, 6.8], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [14, 35], daysToHarvest: 75, companions: ['basil', 'carrot', 'onion', 'pepper', 'lettuce'], antagonists: ['brassica', 'fennel', 'corn', 'potato'] },
  { id: 'pepper', name: 'Pepper', family: 'nightshade', color: '#e67e22', spacing: 1, perSqFt: 1, sun: 'full', water: 'medium', phRange: [6.0, 6.8], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [14, 35], daysToHarvest: 70, companions: ['tomato', 'basil', 'onion', 'carrot'], antagonists: ['fennel', 'brassica'] },
  { id: 'sweet-corn', name: 'Sweet Corn', family: 'grass', color: '#f1c40f', spacing: 1, perSqFt: 1, sun: 'full', water: 'high', phRange: [6.0, 6.8], soilPref: ['loam', 'silty'], plantWindow: [-7, 30], daysToHarvest: 80, companions: ['bean', 'squash', 'cucumber', 'pumpkin'], antagonists: ['tomato'] },
  { id: 'bean', name: 'Bush Bean', family: 'legume', color: '#27ae60', spacing: 1, perSqFt: 9, sun: 'full', water: 'medium', phRange: [6.0, 7.0], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [0, 60], daysToHarvest: 55, companions: ['sweet-corn', 'cucumber', 'carrot', 'squash'], antagonists: ['onion', 'garlic', 'fennel'] },
  { id: 'squash', name: 'Summer Squash', family: 'cucurbit', color: '#f39c12', spacing: 3, perSqFt: 1, sun: 'full', water: 'medium', phRange: [6.0, 7.0], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [7, 35], daysToHarvest: 55, companions: ['sweet-corn', 'bean', 'nasturtium'], antagonists: ['potato'] },
  { id: 'cucumber', name: 'Cucumber', family: 'cucurbit', color: '#52be80', spacing: 2, perSqFt: 1, sun: 'full', water: 'high', phRange: [6.0, 7.0], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [7, 30], daysToHarvest: 55, companions: ['sweet-corn', 'bean', 'lettuce', 'radish'], antagonists: ['potato', 'sage'] },
  { id: 'okra', name: 'Okra', family: 'mallow', color: '#a04060', spacing: 2, perSqFt: 1, sun: 'full', water: 'medium', phRange: [6.5, 7.5], soilPref: ['loam', 'silty', 'clay'], plantWindow: [21, 45], daysToHarvest: 60, companions: ['pepper', 'basil', 'lettuce'], antagonists: [] },
  { id: 'sweet-potato', name: 'Sweet Potato', family: 'morningglory', color: '#8e44ad', spacing: 2, perSqFt: 1, sun: 'full', water: 'medium', phRange: [5.8, 6.5], soilPref: ['sandy', 'loam'], plantWindow: [21, 35], daysToHarvest: 110, companions: ['bean', 'thyme'], antagonists: ['squash'] },
  { id: 'lettuce', name: 'Lettuce', family: 'aster', color: '#82c91e', spacing: 1, perSqFt: 4, sun: 'partial', water: 'medium', phRange: [6.0, 7.0], soilPref: ['loam', 'silty'], plantWindow: [-30, -7], daysToHarvest: 50, companions: ['carrot', 'radish', 'onion', 'tomato'], antagonists: [] },
  { id: 'spinach', name: 'Spinach', family: 'amaranth', color: '#1e8449', spacing: 1, perSqFt: 9, sun: 'partial', water: 'medium', phRange: [6.5, 7.5], soilPref: ['loam', 'silty'], plantWindow: [-35, -14], daysToHarvest: 45, companions: ['radish', 'pea', 'strawberry'], antagonists: [] },
  { id: 'kale', name: 'Kale', family: 'brassica', color: '#196f3d', spacing: 1, perSqFt: 1, sun: 'full', water: 'medium', phRange: [6.5, 7.5], soilPref: ['loam', 'silty', 'clay'], plantWindow: [-28, -7], daysToHarvest: 55, companions: ['onion', 'beet', 'celery', 'dill'], antagonists: ['tomato', 'pepper', 'strawberry', 'bean'] },
  { id: 'broccoli', name: 'Broccoli', family: 'brassica', color: '#2e7d32', spacing: 1, perSqFt: 1, sun: 'full', water: 'high', phRange: [6.5, 7.5], soilPref: ['loam', 'silty', 'clay'], plantWindow: [-21, -7], daysToHarvest: 65, companions: ['onion', 'beet', 'carrot', 'dill'], antagonists: ['tomato', 'pepper', 'strawberry'] },
  { id: 'cabbage', name: 'Cabbage', family: 'brassica', color: '#558b2f', spacing: 1, perSqFt: 1, sun: 'full', water: 'high', phRange: [6.5, 7.5], soilPref: ['loam', 'silty', 'clay'], plantWindow: [-21, -7], daysToHarvest: 70, companions: ['onion', 'dill', 'beet', 'celery'], antagonists: ['tomato', 'strawberry', 'bean'] },
  { id: 'carrot', name: 'Carrot', family: 'umbel', color: '#e67e22', spacing: 1, perSqFt: 16, sun: 'full', water: 'medium', phRange: [6.0, 6.8], soilPref: ['sandy', 'loam'], plantWindow: [-21, 0], daysToHarvest: 70, companions: ['tomato', 'lettuce', 'onion', 'pea'], antagonists: ['dill'] },
  { id: 'onion', name: 'Onion', family: 'allium', color: '#bdc3c7', spacing: 1, perSqFt: 9, sun: 'full', water: 'medium', phRange: [6.0, 7.0], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [-28, -7], daysToHarvest: 100, companions: ['tomato', 'pepper', 'carrot', 'lettuce', 'brassica'], antagonists: ['bean', 'pea'] },
  { id: 'garlic', name: 'Garlic', family: 'allium', color: '#ecf0f1', spacing: 1, perSqFt: 9, sun: 'full', water: 'low', phRange: [6.0, 7.0], soilPref: ['loam', 'sandy'], plantWindow: [-180, -150], daysToHarvest: 240, companions: ['tomato', 'pepper', 'brassica'], antagonists: ['bean', 'pea'] },
  { id: 'radish', name: 'Radish', family: 'brassica', color: '#e74c3c', spacing: 1, perSqFt: 16, sun: 'full', water: 'medium', phRange: [6.0, 7.0], soilPref: ['loam', 'sandy'], plantWindow: [-28, 30], daysToHarvest: 30, companions: ['lettuce', 'carrot', 'spinach', 'cucumber'], antagonists: [] },
  { id: 'beet', name: 'Beet', family: 'amaranth', color: '#922b21', spacing: 1, perSqFt: 9, sun: 'full', water: 'medium', phRange: [6.5, 7.5], soilPref: ['loam', 'silty'], plantWindow: [-21, 0], daysToHarvest: 60, companions: ['onion', 'brassica', 'lettuce'], antagonists: ['bean'] },
  { id: 'pea', name: 'Pea', family: 'legume', color: '#7cb342', spacing: 1, perSqFt: 9, sun: 'full', water: 'medium', phRange: [6.0, 7.0], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [-35, -14], daysToHarvest: 60, companions: ['carrot', 'radish', 'cucumber', 'turnip'], antagonists: ['onion', 'garlic'] },
  { id: 'basil', name: 'Basil', family: 'mint', color: '#43a047', spacing: 1, perSqFt: 4, sun: 'full', water: 'medium', phRange: [6.0, 7.5], soilPref: ['loam', 'silty', 'sandy'], plantWindow: [14, 35], daysToHarvest: 60, companions: ['tomato', 'pepper', 'okra'], antagonists: [] },
  { id: 'dill', name: 'Dill', family: 'umbel', color: '#9ccc65', spacing: 1, perSqFt: 1, sun: 'full', water: 'medium', phRange: [5.5, 6.5], soilPref: ['loam', 'sandy'], plantWindow: [0, 30], daysToHarvest: 55, companions: ['brassica', 'lettuce', 'onion'], antagonists: ['carrot', 'tomato'] },
  { id: 'potato', name: 'Potato', family: 'nightshade', color: '#a1887f', spacing: 1, perSqFt: 1, sun: 'full', water: 'medium', phRange: [5.0, 6.0], soilPref: ['loam', 'sandy'], plantWindow: [-21, 0], daysToHarvest: 90, companions: ['bean', 'corn', 'cabbage'], antagonists: ['tomato', 'cucumber', 'squash'] },
  { id: 'strawberry', name: 'Strawberry', family: 'rose', color: '#e91e63', spacing: 1, perSqFt: 4, sun: 'full', water: 'medium', phRange: [5.5, 6.5], soilPref: ['loam', 'sandy'], plantWindow: [-30, 0], daysToHarvest: 90, companions: ['spinach', 'lettuce', 'bean'], antagonists: ['brassica'] }
]

export const PLANT_BY_ID = Object.fromEntries(PLANTS.map(p => [p.id, p]))

export const KS_ZONES = [
  { id: '5b', label: '5b — NW Kansas', lastFrost: 'May 5', firstFrost: 'Oct 5' },
  { id: '6a', label: '6a — N Central / W Kansas', lastFrost: 'Apr 25', firstFrost: 'Oct 15' },
  { id: '6b', label: '6b — Central Kansas (Wichita)', lastFrost: 'Apr 15', firstFrost: 'Oct 20' },
  { id: '7a', label: '7a — SE Kansas', lastFrost: 'Apr 5', firstFrost: 'Oct 30' }
]

export const SOIL_TYPES = [
  { id: 'sandy', label: 'Sandy — fast drainage, low retention', tip: 'Add compost to improve moisture retention.' },
  { id: 'loam', label: 'Loam — ideal balance', tip: 'Maintain organic matter with annual compost.' },
  { id: 'silty', label: 'Silty — fertile, holds moisture', tip: 'Avoid working when wet to prevent compaction.' },
  { id: 'clay', label: 'Clay — heavy, slow drainage', tip: 'Add gypsum and compost; mound beds for drainage.' }
]
