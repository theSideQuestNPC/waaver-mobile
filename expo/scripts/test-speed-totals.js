#!/usr/bin/env node
// Classic transfers speed totals (↓/↑ totals plus Pause all / Resume all) are off by default.
// Expressive always shows its Waves speed hero; this choice persists through migrateSettings.
// Pause all / Resume all stay in the notification and the Quick Settings tile either way. Needs Node 22.18+.
process.removeAllListeners('warning');

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

let passed = 0;
let failed = 0;
function check(name, cond, extra) {
  if (cond) {
    passed++;
    console.log(`  ok   ${name}`);
  } else {
    failed++;
    console.error(`  FAIL ${name}${extra ? ` (${extra})` : ''}`);
  }
}

(async () => {
  console.log('[setting]');
  const types = await import('../modules/maglev-engine/src/MaglevSettings.types.ts');
  check('default is off', types.DEFAULT_SETTINGS.appearance.showSpeedTotals === false);

  const store = read('modules/maglev-engine/src/MaglevSettingsStore.ts');
  check('migrate coerces a non-boolean to false', /showSpeedTotals\s*!==\s*true|typeof merged\.appearance\.showSpeedTotals/.test(store));

  console.log('[transfers screen]');
  const screen = read('app/(tabs)/index.tsx');
  check(
    'Expressive always shows its hero while Classic keeps the optional setting',
    /expressive\s*\|\|\s*\(settings\.appearance\.showSpeedTotals\s*&&\s*!noTransfers\)/.test(screen),
  );

  console.log('[speed history]');
  const freshness = await import('../utils/speedTelemetry.ts');
  check('background snapshots are not sampled', !freshness.shouldRecordSpeedSample(false, 4, 3));
  check('the same telemetry tick is not sampled twice', !freshness.shouldRecordSpeedSample(true, 3, 3));
  check('sampling resumes on a fresh foreground tick', freshness.shouldRecordSpeedSample(true, 4, 3));
  const header = read('components/SpeedTelemetryHeader.tsx');
  check('wave history uses engine ticks and foreground state', /useEngineTelemetryTick\(\)/.test(header) && /AppState\.addEventListener/.test(header) && /shouldRecordSpeedSample/.test(header));
  check('engine telemetry ticks publish only while active', /if \(AppState\.currentState === 'active'\) telemetryTickStore\.publish\(\)/.test(read('context/EngineContext.tsx')));

  console.log('[settings screen]');
  const ui = read('app/settings/interface.tsx');
  check('Appearance has a "Speed totals" toggle', /Speed totals/.test(ui) && /showSpeedTotals/.test(ui) && /<Toggle/.test(ui));

  console.log('[notification keeps Pause all]');
  const notif = read('modules/maglev-engine/android/src/main/java/com/maglev/engine/service/Notifications.kt');
  check('notification still offers Pause all', /Pause all/.test(notif));

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
