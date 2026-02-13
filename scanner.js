#!/usr/bin/env node

/**
 * Luxury Finds Scanner
 * Scans resale platforms for underpriced items
 */

import fs from 'fs/promises';
import path from 'path';

// Market value benchmarks (conservative estimates)
const MARKET_VALUES = {
  // Hermès Birkin
  'birkin 25': { base: 25000, togo: 25000, epsom: 26000, clemence: 24000 },
  'birkin 30': { base: 28000, togo: 28000, epsom: 29000, clemence: 27000 },
  'birkin 35': { base: 30000, togo: 30000, epsom: 31000, clemence: 29000 },
  
  // Hermès Kelly
  'kelly 25': { base: 24000, togo: 24000, epsom: 25000 },
  'kelly 28': { base: 26000, togo: 26000, epsom: 27000 },
  'kelly 32': { base: 28000, togo: 28000, epsom: 29000 },
  
  // Chanel Classic Flap
  'classic flap medium': { base: 8500, lambskin: 8500, caviar: 9000 },
  'classic flap jumbo': { base: 10000, lambskin: 10000, caviar: 10500 },
  'classic flap small': { base: 7500, lambskin: 7500, caviar: 8000 },
  
  // Chanel Boy
  'boy medium': { base: 7000, caviar: 7000, lambskin: 6500 },
  'boy small': { base: 6000, caviar: 6000, lambskin: 5500 },
};

async function fetchPlatform(url, parser) {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      }
    });
    
    if (!response.ok) return [];
    const html = await response.text();
    return parser(html);
  } catch (err) {
    console.error(`Fetch error: ${err.message}`);
    return [];
  }
}

function parseTheRealReal(html) {
  const items = [];
  const productRegex = /"name":"([^"]+)"[^}]*"price":"([0-9.]+)"[^}]*"url":"([^"]+)"[^}]*"itemCondition":"([^"]+)"/g;
  let match;
  
  while ((match = productRegex.exec(html)) !== null) {
    items.push({
      title: match[1],
      price: parseFloat(match[2]),
      condition: match[4].replace('https://schema.org/', ''),
      url: `https://www.therealreal.com${match[3]}`,
      platform: 'The RealReal'
    });
  }
  
  return items;
}

function estimateMarketValue(title) {
  const lower = title.toLowerCase();
  
  // Identify style
  let style = null;
  let leather = null;
  let baseValue = null;
  
  for (const [key, values] of Object.entries(MARKET_VALUES)) {
    if (lower.includes(key)) {
      style = key;
      
      // Check for leather type
      if (lower.includes('togo') && values.togo) leather = 'togo';
      else if (lower.includes('epsom') && values.epsom) leather = 'epsom';
      else if (lower.includes('clemence') && values.clemence) leather = 'clemence';
      else if (lower.includes('caviar') && values.caviar) leather = 'caviar';
      else if (lower.includes('lambskin') && values.lambskin) leather = 'lambskin';
      
      baseValue = leather ? values[leather] : values.base;
      break;
    }
  }
  
  if (!baseValue) return null;
  
  // Adjust for condition
  let conditionMultiplier = 1.0;
  if (lower.includes('pristine') || lower.includes('like new')) conditionMultiplier = 1.05;
  else if (lower.includes('excellent')) conditionMultiplier = 1.0;
  else if (lower.includes('very good')) conditionMultiplier = 0.90;
  else if (lower.includes('good')) conditionMultiplier = 0.80;
  
  return Math.round(baseValue * conditionMultiplier);
}

function analyzeItem(item) {
  const marketValue = estimateMarketValue(item.title);
  if (!marketValue) return null;
  
  const spread = marketValue - item.price;
  const spreadPct = Math.round((spread / marketValue) * 100);
  
  // Only flag if underpriced by 15%+ and $3K+ absolute
  if (spreadPct < 15 || spread < 3000) return null;
  
  return {
    ...item,
    marketValue,
    spread,
    spreadPct,
    scrapedAt: new Date().toISOString(),
    tags: spreadPct > 25 ? ['underpriced', 'high_margin'] : ['underpriced']
  };
}

async function scan() {
  console.log('🔍 Scanning luxury resale platforms...\n');
  
  const queries = [
    'Hermès Birkin 25',
    'Hermès Birkin 30',
    'Hermès Kelly 28',
    'Chanel Classic Flap Medium',
    'Chanel Boy Medium'
  ];
  
  const allFinds = [];
  
  for (const query of queries) {
    console.log(`  Searching: ${query}`);
    const encoded = encodeURIComponent(query);
    
    // The RealReal
    const trrItems = await fetchPlatform(
      `https://www.therealreal.com/products?keywords=${encoded}`,
      parseTheRealReal
    );
    
    for (const item of trrItems) {
      const analysis = analyzeItem(item);
      if (analysis) {
        allFinds.push(analysis);
        console.log(`    💰 Found: ${item.title} - $${item.price.toLocaleString()} (${analysis.spreadPct}% below market)`);
      }
    }
    
    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log(`\n✅ Found ${allFinds.length} underpriced items\n`);
  
  // Save to JSON
  const today = new Date().toISOString().split('T')[0];
  const outputPath = path.join(process.cwd(), 'finds', 'deals', `${today}.json`);
  
  const output = {
    date: today,
    finds: allFinds
  };
  
  await fs.writeFile(outputPath, JSON.stringify(output, null, 2));
  console.log(`💾 Saved to ${outputPath}`);
  
  // Display summary
  if (allFinds.length > 0) {
    console.log('\n📊 Top Finds:\n');
    allFinds
      .sort((a, b) => b.spread - a.spread)
      .slice(0, 5)
      .forEach(item => {
        console.log(`  ${item.title}`);
        console.log(`  $${item.price.toLocaleString()} → Est. market: $${item.marketValue.toLocaleString()}`);
        console.log(`  💰 Spread: $${item.spread.toLocaleString()} (${item.spreadPct}%)`);
        console.log(`  🔗 ${item.url}\n`);
      });
  }
}

scan().catch(console.error);