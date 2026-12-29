// Build & run (no Obsidian runtime or backend needed):
//   npx esbuild test/companion/companion-test.ts --bundle --platform=node \
//     --alias:obsidian=./test/stress/mock-obsidian.ts \
//     --outfile=/tmp/habitude-companion-test.cjs --format=cjs --log-level=warning
//   node /tmp/habitude-companion-test.cjs

import type { CompanionEntryPoint, CompanionIntent } from '../../src/companion';
import type { UiLocale } from '../../src/i18n';
import { setMockLanguageReader } from '../stress/mock-obsidian';

type CompanionModule = typeof import('../../src/companion');
let failures = 0;

function check(name: string, condition: boolean): void {
	console.log(`  ${condition ? 'PASS' : 'FAIL'} ${name}`);
	if (!condition) failures++;
}

function testUrls(module: CompanionModule): void {
	console.log('Companion URL allowlist');
	const entries: CompanionEntryPoint[] = ['checklist', 'coach', 'review', 'settings', 'command'];
	const intents: CompanionIntent[] = ['explore', 'plans'];
	for (const entry of entries) {
		for (const intent of intents) {
			const url = new URL(module.buildCompanionUrl(entry, intent));
			check(`${entry}/${intent}: fixed HTTPS page in the UI language`, url.origin === 'https://habitude.ai' && url.pathname === '/en');
			check(`${entry}/${intent}: no fragment or credentials`, url.hash === '' && url.username === '' && url.password === '');
			check(`${entry}/${intent}: only approved fields`, [...url.searchParams.keys()].sort().join(',') === 'intent,utm_campaign,utm_content,utm_medium,utm_source');
			check(`${entry}/${intent}: attribution and intent`, url.searchParams.get('utm_source') === 'obsidian'
				&& url.searchParams.get('utm_medium') === 'plugin'
				&& url.searchParams.get('utm_campaign') === 'companion'
				&& url.searchParams.get('utm_content') === entry
				&& url.searchParams.get('intent') === intent);
		}
	}
	check('default intent is explore', new URL(module.buildCompanionUrl('command')).searchParams.get('intent') === 'explore');
	const firstLink = module.buildCompanionUrl('review', 'plans');
	const repeatedLink = module.buildCompanionUrl('review', 'plans');
	check('same input produces identical link', firstLink === repeatedLink);

	// Simulate corrupt persisted values or a JavaScript caller bypassing types.
	const secret = 'PRIVATE-Vault/therapy-note.md?email=person@example.com';
	const invalidValues: unknown[] = [undefined, null, '', 0, false, secret, 'https://attacker.example/',
		'checklist&token=private', { title: secret }, { toString: () => { throw new Error('must not coerce'); } }];
	for (const value of invalidValues) {
		const result = module.buildCompanionUrl(value as CompanionEntryPoint, value as CompanionIntent);
		check('invalid values use safe defaults without coercion', result === module.buildCompanionUrl('command', 'explore'));
		check('private input never enters URL', !result.includes('PRIVATE') && !result.includes('private') && !result.includes('attacker'));
	}
	const polluted = { entry: 'checklist', habitId: secret, pluginVersion: secret, note: secret };
	const pollutedResult: unknown = Reflect.apply(module.buildCompanionUrl, undefined, [polluted.entry, 'explore', polluted]);
	check('extra personal-data arguments ignored', pollutedResult === module.buildCompanionUrl('checklist'));
}

const ATTRIBUTION = 'utm_source=obsidian&utm_medium=plugin&utm_campaign=companion';

function testLanguage(module: CompanionModule): void {
	console.log('Website language follows Obsidian');
	const cases: [unknown, string][] = [['ko', '/ko'], ['ko-KR', '/ko'], ['en', '/en'], ['en-GB', '/en'], ['ja', '/en'], ['', '/en'], [null, '/en']];
	for (const [language, path] of cases) {
		setMockLanguageReader(() => language);
		check(`Obsidian language ${JSON.stringify(language)} opens ${path}`, new URL(module.buildCompanionUrl('settings')).pathname === path);
	}
	setMockLanguageReader(() => 'ko');
	for (const entry of ['checklist', 'coach', 'review', 'settings', 'command'] as const) {
		const url = new URL(module.buildCompanionUrl(entry));
		check(`Korean ${entry} link: /ko with attribution and intent`, url.pathname === '/ko'
			&& url.search === `?${ATTRIBUTION}&utm_content=${entry}&intent=explore` && url.hash === '');
	}
	setMockLanguageReader(() => { throw new Error('language unavailable'); });
	check('unreadable Obsidian language opens /en', new URL(module.buildCompanionUrl('settings')).pathname === '/en');
	setMockLanguageReader(() => 'en');
	check('explicit ko locale opens /ko', new URL(module.buildCompanionUrl('review', 'plans', 'ko')).pathname === '/ko');
	check('explicit en locale opens /en', new URL(module.buildCompanionUrl('review', 'plans', 'en')).pathname === '/en');
	for (const locale of ['fr', '/evil', '../ko', 'ko#x', { toString: () => 'ko' }]) {
		check('unknown locale follows Obsidian, no path injection',
			module.buildCompanionUrl('checklist', 'explore', locale as UiLocale) === module.buildCompanionUrl('checklist'));
	}
}

function testImportGuide(module: CompanionModule): void {
	console.log('Export to import link');
	for (const [language, path] of [['en', '/en'], ['ko', '/ko']] as const) {
		setMockLanguageReader(() => language);
		const link = module.buildImportGuideUrl();
		check(`${language}: exact import link`, link
			=== `https://habitude.ai${path}?${ATTRIBUTION}&utm_content=export&intent=import#obsidian-import`);
		const url = new URL(link);
		check(`${language}: one intent, import`, url.searchParams.getAll('intent').join() === 'import');
		check(`${language}: only approved fields`, [...url.searchParams.keys()].sort().join(',') === 'intent,utm_campaign,utm_content,utm_medium,utm_source');
		check(`${language}: points at the import section`, url.hash === `#${module.IMPORT_SECTION}`);
	}
	setMockLanguageReader(() => 'en');
	check('explicit ko locale for import link', new URL(module.buildImportGuideUrl('ko')).pathname === '/ko');
	check('unknown locale for import link follows Obsidian', module.buildImportGuideUrl('de' as UiLocale) === module.buildImportGuideUrl());
	check('other links keep explore intent', new URL(module.buildCompanionUrl('settings')).searchParams.get('intent') === 'explore');
}

function testPlans(module: CompanionModule): void {
	console.log('Approved plan proposal');
	const plans = module.COMPANION_PLANS;
	const [free, sync, plus] = plans;
	check('three stable plan ids', plans.map(plan => plan.id).join(',') === 'free,sync,plus');
	check('catalog and records are immutable', Object.isFrozen(plans) && plans.every(Object.isFrozen));
	check('free local plan costs nothing', free?.name === 'Free' && free.monthlyUsd === 0 && free.annualUsd === 0);
	check('free has no cloud allocation', free?.storageGiB === 0 && free.sources === 0 && free.weightedCredits === 0);
	check('Sync monthly USD price', sync?.name === 'Sync' && sync.monthlyUsd === 2.99);
	check('Sync annual USD total', sync?.annualUsd === 29.99);
	check('Sync quota is 10 GiB and 2 sources', sync?.storageGiB === 10 && sync.sources === 2 && sync.weightedCredits === 0);
	check('Plus monthly USD price', plus?.name === 'Plus' && plus.monthlyUsd === 6.99);
	check('Plus annual USD total', plus?.annualUsd === 59.99);
	check('Plus quota is 50 GiB, 5 sources, 200 weighted credits', plus?.storageGiB === 50 && plus.sources === 5 && plus.weightedCredits === 200);
	check('annual totals are below twelve monthly payments', !!sync && !!plus && sync.annualUsd < sync.monthlyUsd * 12 && plus.annualUsd < plus.monthlyUsd * 12);
	check('paid plans are planned', sync?.status === 'planned' && plus?.status === 'planned');
	check('no plan claims checkout is possible', plans.every(plan => plan.canPurchase === false));
}

function testRecommendations(module: CompanionModule): void {
	console.log('Pure contextual recommendations');
	const recommend = module.recommendCompanion;
	const paused = { title: 'Walk', days: 5 };
	check('no habits: nothing is suggested', recommend({ habitCount: 0, weekChecks: 0 }) === null);
	check('a first unchecked habit is left alone', recommend({ habitCount: 1, weekChecks: 0 }) === null);
	check('a couple of checks is not yet a question', recommend({ habitCount: 2, weekChecks: 2 }) === null);
	check('three checks raise the "why" card', recommend({ habitCount: 2, weekChecks: 3 }) === 'review');
	check('a paused run comes first', recommend({ habitCount: 2, weekChecks: 9, pausedStreak: paused }) === 'restart');
	check('a paused run counts with no checks this week', recommend({ habitCount: 1, weekChecks: 0, pausedStreak: paused }) === 'restart');
	check('a run shorter than three days is not a paused run', recommend({ habitCount: 1, weekChecks: 0, pausedStreak: { title: 'Walk', days: 2 } }) === null);
	check('a paused run without a title is ignored', recommend({ habitCount: 1, weekChecks: 4, pausedStreak: { title: ' ', days: 9 } }) === 'review');
	check('no habits beats a paused run', recommend({ habitCount: 0, weekChecks: 0, pausedStreak: paused }) === null);
	check('fractional count normalized deterministically', recommend({ habitCount: 1.9, weekChecks: 2.9 }) === null);
	const context = Object.freeze({ habitCount: 2, weekChecks: 9, pausedStreak: null });
	check('repeated calls have no impression state', Array.from({ length: 20 }, () => recommend(context)).every(reason => reason === 'review'));
	check('context is not mutated', JSON.stringify(context) === '{"habitCount":2,"weekChecks":9,"pausedStreak":null}');
	for (const count of [NaN, Infinity, -Infinity, -1, 0.1]) {
		check('invalid habit count suggests nothing', recommend({ habitCount: count, weekChecks: 7 }) === null);
		check('invalid check count suggests nothing', recommend({ habitCount: 1, weekChecks: count }) === null);
	}
	check('string counts are not coerced', recommend({ habitCount: '2' as unknown as number, weekChecks: 7 }) === null);
	const features = module.COMPANION_FEATURES;
	check('only the web is offered as available today', features.filter(feature => feature.status === 'available').map(feature => feature.id).join() === 'web');
	check('Habi and the AI link are marked planned', features.filter(feature => feature.status === 'planned').map(feature => feature.id).join() === 'habi,agent');
	check('feature list is frozen', Object.isFrozen(features) && features.every(feature => Object.isFrozen(feature)));
}

function testPreference(module: CompanionModule): void {
	console.log('Local promotion preference');
	check('explicit opt-out preserved', module.normalizeCompanionPrompts(false) === false);
	check('explicit opt-in preserved', module.normalizeCompanionPrompts(true) === true);
	for (const value of [undefined, null, '', 'false', 0, 1, [], {}, NaN]) {
		check('missing or malformed preference uses documented default', module.normalizeCompanionPrompts(value) === true);
	}
}

async function main(): Promise<void> {
	// Trap all browser network transports and persistent stores before import,
	// so even module initialization cannot silently contact a service or count
	// impressions. Obsidian is the local mock; there is no network implementation.
	const transports = ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource'];
	const stores = ['localStorage', 'sessionStorage'];
	const originals = new Map<string, PropertyDescriptor | undefined>();
	let networkCalls = 0;
	let storageCalls = 0;
	for (const key of [...transports, ...stores]) {
		originals.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
		Object.defineProperty(globalThis, key, {
			configurable: true,
			get: () => {
				if (stores.includes(key)) storageCalls++;
				else networkCalls++;
				throw new Error(`Unexpected external access: ${key}`);
			},
		});
	}
	try {
		const module = await import('../../src/companion');
		testUrls(module);
		testLanguage(module);
		testImportGuide(module);
		testPlans(module);
		testRecommendations(module);
		testPreference(module);
		check('no browser network transport accessed', networkCalls === 0);
		check('no browser storage accessed', storageCalls === 0);
	} finally {
		for (const [key, original] of originals) {
			if (original) Object.defineProperty(globalThis, key, original);
			else Reflect.deleteProperty(globalThis, key);
		}
	}
	if (failures > 0) {
		console.log(`\n${failures} companion check(s) FAILED`);
		process.exitCode = 1;
	} else {
		console.log('\nAll companion checks passed.');
	}
}

void main().catch(error => {
	console.error(error);
	process.exitCode = 1;
});
