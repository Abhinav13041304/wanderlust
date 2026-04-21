// Curated travel image bank using real Unsplash CDN URLs
// source.unsplash.com is deprecated — these are direct CDN links that always work

const BANK = [
  { keys: ['cherry blossom','sakura','hanami'], url: 'https://images.unsplash.com/photo-1522383225653-ed111181a951' },
  { keys: ['kyoto','japan','temple','shrine'], url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e' },
  { keys: ['tulip','amsterdam','netherlands'], url: 'https://images.unsplash.com/photo-1524386416718-0e1f30f97dbb' },
  { keys: ['paris','eiffel','france'], url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34' },
  { keys: ['northern lights','aurora'], url: 'https://images.unsplash.com/photo-1483347756197-71ef80e95f73' },
  { keys: ['festival','carnival','celebration'], url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3' },
  { keys: ['beach','tropical','coast','ocean'], url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e' },
  { keys: ['mountain','alps','himalaya','trek'], url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b' },
  { keys: ['food','market','culinary','gastronomy'], url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5' },
  { keys: ['desert','sahara','sand','dune'], url: 'https://images.unsplash.com/photo-1509316785289-025f5b846b35' },
  { keys: ['snow','winter','ice','frozen'], url: 'https://images.unsplash.com/photo-1491002052546-bf38f186af56' },
  { keys: ['autumn','fall','foliage','maple'], url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470' },
  { keys: ['safari','wildlife','elephant','lion'], url: 'https://images.unsplash.com/photo-1516426122078-c23e76319801' },
  { keys: ['coral','reef','diving','underwater'], url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5' },
  { keys: ['architecture','building','skyline'], url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab' },
  { keys: ['garden','botanical','flower'], url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae' },
  { keys: ['lake','river','reflection'], url: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000' },
  { keys: ['vineyard','wine','tuscany'], url: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb' },
  { keys: ['waterfall','cascade'], url: 'https://images.unsplash.com/photo-1431794062232-2a99a5431c6c' },
  { keys: ['sunset','sunrise','golden'], url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869' },
  { keys: ['island','maldives','bora'], url: 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5' },
  { keys: ['rainforest','jungle','amazon'], url: 'https://images.unsplash.com/photo-1448375240586-882707db888b' },
  { keys: ['mosque','islamic','istanbul'], url: 'https://images.unsplash.com/photo-1564769625392-651b89a2ddc6' },
  { keys: ['lantern','night market','glow'], url: 'https://images.unsplash.com/photo-1513415756790-2ac1db1297d0' },
  { keys: ['whale','marine','ocean life'], url: 'https://images.unsplash.com/photo-1568430462989-44163eb1752f' },
  { keys: ['volcano','lava','crater'], url: 'https://images.unsplash.com/photo-1462275646964-a0e3c11f18a6' },
  { keys: ['rice terrace','bali','paddy'], url: 'https://images.unsplash.com/photo-1528164344705-47542687000d' },
  { keys: ['balloon','cappadocia','hot air'], url: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7' },
  { keys: ['glacier','iceberg','arctic'], url: 'https://images.unsplash.com/photo-1494500764479-0c8f2919a3d8' },
  { keys: ['holi','color','india','delhi'], url: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef' },
  { keys: ['london','big ben','thames','uk'], url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad' },
  { keys: ['new york','manhattan','nyc'], url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9' },
  { keys: ['rome','italy','colosseum'], url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5' },
  { keys: ['santorini','greece','aegean'], url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff' },
  { keys: ['machu picchu','peru','inca'], url: 'https://images.unsplash.com/photo-1526392060635-9d6019884377' },
  { keys: ['taj mahal','agra'], url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523' },
  { keys: ['great wall','china','beijing'], url: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d' },
  { keys: ['coachella','music','concert'], url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3' },
  { keys: ['chicago','river','green'], url: 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f' },
  { keys: ['mexico','tulum','cenote'], url: 'https://images.unsplash.com/photo-1518638150340-f706e86654de' },
];

// Fallback pool — generic beautiful travel images
const FALLBACK_POOL = [
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
  'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800',
  'https://images.unsplash.com/photo-1530789253388-582c481c54b0',
  'https://images.unsplash.com/photo-1488085061387-422e29b40080',
  'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4',
  'https://images.unsplash.com/photo-1528127269322-539801943592',
  'https://images.unsplash.com/photo-1433838552652-f9a46b332c40',
  'https://images.unsplash.com/photo-1502301103665-0b95cc738daf',
  'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd',
];

const SEASON_HEROES = {
  'Spring': 'https://images.unsplash.com/photo-1462275646964-a0e3c11f18a6',
  'Summer': 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
  'Autumn': 'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
  'Winter': 'https://images.unsplash.com/photo-1491002052546-bf38f186af56',
};

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Get an image URL for a travel moment based on keywords.
 * @param {string} keywords - Comma/space-separated keywords
 * @param {number} index - Unique index for fallback variation
 * @param {string} size - URL size suffix, e.g. 'w=800&h=400&fit=crop'
 */
export function getImageUrl(keywords = '', index = 0, size = 'w=800&h=400&fit=crop') {
  const lower = keywords.toLowerCase();

  // Try keyword matching
  for (const entry of BANK) {
    if (entry.keys.some(k => lower.includes(k))) {
      return `${entry.url}?${size}`;
    }
  }

  // Fallback: use hash to pick from fallback pool
  const hash = simpleHash(keywords + String(index));
  const fallback = FALLBACK_POOL[hash % FALLBACK_POOL.length];
  return `${fallback}?${size}`;
}

/**
 * Get a seasonal hero background image URL.
 */
export function getSeasonHeroUrl(season) {
  const url = SEASON_HEROES[season] || SEASON_HEROES['Spring'];
  return `${url}?w=1920&h=800&fit=crop&q=80`;
}
