/**
 * Seed script – generates realistic campaign + metrics data (10k+ rows).
 * Usage: node scripts/seed.js
 */
require('dotenv').config({ path: '../.env' });
const pool   = require('../src/db/pool');
const { migrate } = require('../src/db/migrate');

// ── helpers ──────────────────────────────────────────────────────────────────
const rand    = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randF   = (min, max, dp = 2) => parseFloat((Math.random() * (max - min) + min).toFixed(dp));
const pick    = (arr) => arr[rand(0, arr.length - 1)];
const addDays = (date, n) => { const d = new Date(date); d.setDate(d.getDate() + n); return d; };
const fmt     = (d) => d.toISOString().split('T')[0];

// ── constants ─────────────────────────────────────────────────────────────────
const CHANNELS = ['Google Ads', 'Facebook', 'Instagram', 'LinkedIn', 'TikTok', 'Email', 'YouTube'];
const STATUSES = ['active', 'active', 'active', 'paused', 'completed'];   // weighted
const CAMPAIGN_NAMES = [
  'Brand Awareness Q1', 'Summer Sale Blitz', 'Lead Gen Pro', 'Retargeting Wave',
  'Product Launch X', 'Holiday Promo', 'B2B Outreach', 'App Install Drive',
  'Upsell Campaign', 'Winback Series', 'Influencer Boost', 'Search Domination',
  'Social Proof Push', 'Video Funnel', 'Email Nurture', 'Event Registration',
  'Seasonal Clearance', 'New Market Entry', 'Loyalty Rewards', 'Cross-sell Alpha',
];

const NUM_CAMPAIGNS = 20;
const START_DATE    = new Date('2024-01-01');
const END_DATE      = new Date('2024-12-31');

// ── channel-specific performance profiles ───────────────────────────────────
const CHANNEL_PROFILES = {
  'Google Ads':  { ctrBase: 3.5, cvBase: 4.2, cpcBase: 1.8 },
  'Facebook':    { ctrBase: 2.1, cvBase: 3.1, cpcBase: 0.9 },
  'Instagram':   { ctrBase: 1.8, cvBase: 2.5, cpcBase: 0.7 },
  'LinkedIn':    { ctrBase: 0.9, cvBase: 5.8, cpcBase: 4.2 },
  'TikTok':      { ctrBase: 4.2, cvBase: 1.9, cpcBase: 0.4 },
  'Email':       { ctrBase: 5.5, cvBase: 7.1, cpcBase: 0.1 },
  'YouTube':     { ctrBase: 1.2, cvBase: 2.3, cpcBase: 0.5 },
};

// ── generate campaigns ───────────────────────────────────────────────────────
function generateCampaigns() {
  const campaigns = [];
  for (let i = 0; i < NUM_CAMPAIGNS; i++) {
    const channel    = pick(CHANNELS);
    const startOffset = rand(0, 300);
    const duration    = rand(30, 60);
    const startDate   = addDays(START_DATE, startOffset);
    const endDate     = addDays(startDate, duration);
    campaigns.push({
      campaign_id: `CAM-${String(i + 1).padStart(4, '0')}`,
      name:        CAMPAIGN_NAMES[i],
      channel,
      start_date:  fmt(startDate),
      end_date:    fmt(endDate > END_DATE ? END_DATE : endDate),
      budget:      randF(5000, 150000),
      status:      pick(STATUSES),
    });
  }
  return campaigns;
}

// ── generate daily metrics for each campaign ─────────────────────────────────
function generateMetrics(campaigns) {
  const rows = [];
  for (const c of campaigns) {
    const profile = CHANNEL_PROFILES[c.channel];
    let cursor = new Date(c.start_date);
    const end  = new Date(c.end_date);

    while (cursor <= end) {
      const dayOfWeek = cursor.getDay();
      const weekendMult = (dayOfWeek === 0 || dayOfWeek === 6) ? 0.7 : 1;

      // Simulate ramp-up and ramp-down
      const totalDays = (end - new Date(c.start_date)) / 86400000 + 1;
      const dayIndex  = (cursor - new Date(c.start_date)) / 86400000;
      const progress  = dayIndex / totalDays;
      const rampMult  = Math.sin(progress * Math.PI) * 0.4 + 0.8;

      const impressions = Math.round(rand(5000, 80000) * weekendMult * rampMult);
      const ctr         = Math.max(0.1, randF(profile.ctrBase * 0.5, profile.ctrBase * 1.5, 4));
      const clicks      = Math.round(impressions * (ctr / 100));
      const cvr         = Math.max(0.1, randF(profile.cvBase * 0.5, profile.cvBase * 1.5, 4));
      const conversions = Math.round(clicks * (cvr / 100));
      const cost        = parseFloat((clicks * randF(profile.cpcBase * 0.8, profile.cpcBase * 1.3)).toFixed(2));

      rows.push({
        campaign_id: c.campaign_id,
        date:        fmt(cursor),
        impressions,
        clicks,
        conversions,
        cost,
      });
      cursor = addDays(cursor, 1);
    }
  }
  return rows;
}

// ── insert with batching ──────────────────────────────────────────────────────
async function insertCampaigns(client, campaigns) {
  const values = campaigns.map((c, i) => {
    const base = i * 6;
    return `($${base+1},$${base+2},$${base+3},$${base+4},$${base+5},$${base+6},$${base+7})`;
  }).join(',');
  const flat = campaigns.flatMap(c => [
    c.campaign_id, c.name, c.channel, c.start_date, c.end_date, c.budget, c.status,
  ]);
  await client.query(
    `INSERT INTO campaigns (campaign_id,name,channel,start_date,end_date,budget,status)
     VALUES ${values} ON CONFLICT DO NOTHING`,
    flat,
  );
}

async function insertMetricsBatch(client, batch) {
  const values = batch.map((_, i) => {
    const b = i * 6;
    return `($${b+1},$${b+2},$${b+3},$${b+4},$${b+5},$${b+6})`;
  }).join(',');
  const flat = batch.flatMap(m => [m.campaign_id, m.date, m.impressions, m.clicks, m.conversions, m.cost]);
  await client.query(
    `INSERT INTO campaign_metrics (campaign_id,date,impressions,clicks,conversions,cost)
     VALUES ${values} ON CONFLICT DO NOTHING`,
    flat,
  );
}

// ── main ──────────────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱  Starting seed...');
  await migrate();

  const campaigns = generateCampaigns();
  const metrics   = generateMetrics(campaigns);
  console.log(`📋  ${campaigns.length} campaigns | 📊  ${metrics.length} metric rows`);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Clear existing data
    await client.query('DELETE FROM campaign_metrics');
    await client.query('DELETE FROM campaigns');

    await insertCampaigns(client, campaigns);
    console.log('✅  Campaigns inserted');

    // Batch insert metrics (500 rows/batch)
    const BATCH = 500;
    for (let i = 0; i < metrics.length; i += BATCH) {
      await insertMetricsBatch(client, metrics.slice(i, i + BATCH));
      process.stdout.write(`\r   metrics: ${Math.min(i + BATCH, metrics.length)}/${metrics.length}`);
    }
    console.log('\n✅  Metrics inserted');

    await client.query('COMMIT');
    console.log('🎉  Seed complete!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌  Seed failed:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(() => process.exit(1));
