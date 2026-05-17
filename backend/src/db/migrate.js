const pool = require('./pool');

const schema = `
  CREATE TABLE IF NOT EXISTS campaigns (
    campaign_id   VARCHAR(20) PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    channel       VARCHAR(50)  NOT NULL,
    start_date    DATE         NOT NULL,
    end_date      DATE         NOT NULL,
    budget        NUMERIC(12,2) NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS campaign_metrics (
    id            SERIAL PRIMARY KEY,
    campaign_id   VARCHAR(20) NOT NULL REFERENCES campaigns(campaign_id) ON DELETE CASCADE,
    date          DATE        NOT NULL,
    impressions   INTEGER     NOT NULL DEFAULT 0,
    clicks        INTEGER     NOT NULL DEFAULT 0,
    conversions   INTEGER     NOT NULL DEFAULT 0,
    cost          NUMERIC(10,2) NOT NULL DEFAULT 0,
    UNIQUE(campaign_id, date)
  );

  CREATE INDEX IF NOT EXISTS idx_metrics_date        ON campaign_metrics(date);
  CREATE INDEX IF NOT EXISTS idx_metrics_campaign_id ON campaign_metrics(campaign_id);

  CREATE OR REPLACE VIEW campaign_summary AS
    SELECT
      c.campaign_id,
      c.name,
      c.channel,
      c.status,
      c.budget,
      SUM(m.impressions)                                                 AS total_impressions,
      SUM(m.clicks)                                                      AS total_clicks,
      SUM(m.conversions)                                                 AS total_conversions,
      SUM(m.cost)                                                        AS total_cost,
      ROUND(
        CASE WHEN SUM(m.impressions) > 0
          THEN SUM(m.clicks)::NUMERIC / SUM(m.impressions) * 100
          ELSE 0
        END, 4
      )                                                                  AS ctr,
      ROUND(
        CASE WHEN SUM(m.clicks) > 0
          THEN SUM(m.conversions)::NUMERIC / SUM(m.clicks) * 100
          ELSE 0
        END, 4
      )                                                                  AS conversion_rate,
      ROUND(
        CASE WHEN SUM(m.conversions) > 0
          THEN SUM(m.cost) / SUM(m.conversions)
          ELSE 0
        END, 2
      )                                                                  AS cost_per_conversion
    FROM campaigns c
    JOIN campaign_metrics m USING (campaign_id)
    GROUP BY c.campaign_id, c.name, c.channel, c.status, c.budget;
`;

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query(schema);
    console.log('✅  Schema migration complete');
  } catch (err) {
    console.error('❌  Schema migration failed:', err);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { migrate };
