import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

console.log('🧪 Running UI Loader & SmoothUI Regression Checks...');

// 1. DubaiSkylineLoader invariants
const skylineLoader = read('src/components/layout/DubaiSkylineLoader.tsx');
assert.ok(!skylineLoader.includes('SKIP INTRO'), 'DubaiSkylineLoader must not include SKIP INTRO');
assert.ok(!skylineLoader.includes('>KLAY<'), 'DubaiSkylineLoader must not include KLAY wordmark');
assert.ok(
  skylineLoader.includes('vector-effect: non-scaling-stroke'),
  'DubaiSkylineLoader must enforce vector-effect: non-scaling-stroke for mobile'
);
assert.ok(
  skylineLoader.includes('INCORPORATING IN DUBAI'),
  'DubaiSkylineLoader must include Dubai business incorporation hint'
);

// 2. RouteTransitionLoader invariants
const routeLoader = read('src/components/layout/RouteTransitionLoader.tsx');
assert.ok(
  routeLoader.includes('prefers-reduced-motion: reduce'),
  'RouteTransitionLoader CSS must gate animations on prefers-reduced-motion: reduce'
);
assert.ok(
  routeLoader.includes('bg-white'),
  'RouteTransitionLoader must use solid white background on mobile & desktop'
);
const delays = [...routeLoader.matchAll(/delay[A-C]:\s*(\d+)/g)].map((m) => Number(m[1]));
assert.ok(
  delays.length > 0 && Math.max(...delays) <= 500,
  'Ghost row delays must stay within transition window'
);

// 3. RichPopover invariants (no YouTube / Play icons in advisory popovers)
const richPopover = read('src/components/smoothui/rich-popover/index.tsx');
assert.ok(!richPopover.includes('YouTubeIcon'), 'RichPopover must not ship default YouTubeIcon');
assert.ok(!richPopover.includes('<Play'), 'RichPopover must not prefix actions with Play icon');
assert.ok(
  richPopover.includes('collisionPadding={16}'),
  'RichPopover must include collisionPadding for 390px screens'
);

// 4. FloatInput & KlayLeadForm invariants (16px mobile input to prevent iOS Safari zoom)
const leadForm = read('src/components/forms/KlayLeadForm.tsx');
assert.ok(
  leadForm.includes('text-[16px] md:text-sm'),
  'KlayLeadForm FloatInput must enforce 16px mobile font-size to prevent iOS zoom'
);

console.log('🎉 ALL UI LOADER & SMOOTHUI AUDIT CHECKS PASSED!');
