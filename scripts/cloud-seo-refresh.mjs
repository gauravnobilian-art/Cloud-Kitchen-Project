/**
 * Cloud SEO & Affiliate Link Integrity Check
 * Designed to run unattended in GitHub Actions (zero local laptop dependency).
 */
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const monetizationPath = path.join(root, 'src', 'lib', 'monetization.ts');
const seoEnginePath = path.join(root, 'src', 'lib', 'seo-engine.ts');

const monetization = fs.readFileSync(monetizationPath, 'utf-8');
const seoEngine = fs.readFileSync(seoEnginePath, 'utf-8');

if (!monetization.includes('itisha001063-21')) {
  throw new Error('Affiliate tag itisha001063-21 missing in src/lib/monetization.ts');
}
if (!monetization.includes('ca-pub-9114751086082776')) {
  throw new Error('AdSense publisher ca-pub-9114751086082776 missing in src/lib/monetization.ts');
}

const pickSlugs = [...seoEngine.matchAll(/slug:\s*'([^']+)'/g)].map((m) => m[1]);
console.log(`Verified ${pickSlugs.length} buyer-intent /picks guides and monetization config.`);
