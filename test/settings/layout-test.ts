// The checklist comes first: settings start with checklist rows, then the
// optional AI coach, then the Habitude app. The coach ribbon icon appears
// only once the coach is set up; the checklist icon and the coach command
// are always there.
//
// Only fake keys are used; nothing here touches the network.
//
// Build & run:
//   esbuild test/settings/layout-test.ts --bundle --platform=node \
//     --alias:obsidian=./test/stress/mock-obsidian.ts \
//     --outfile=test/settings/dist/layout-test.cjs --format=cjs --log-level=warning \
//   && node test/settings/dist/layout-test.cjs

import type { App, Command } from 'obsidian';
import HabitudePlugin from '../../src/main';
import { HabitudeSettingTab } from '../../src/settings';
import { clearUiLocale, setUiLocale, t, type UiLocale } from '../../src/i18n';
import { DEFAULT_SETTINGS, type PluginSettings } from '../../src/types';

let failures = 0;

function check(name: string, cond: boolean, extra = ''): void {
	if (cond) {
		console.log(`  PASS ${name}`);
	} else {
		failures++;
		console.log(`  FAIL ${name}${extra}`);
	}
}

const CHECKLIST_ROWS = ['settings.dataFolder.name', 'settings.weekStart.name', 'settings.checkmarkColor.name', 'settings.sharing.name'];
const COACH_ROWS = ['settings.provider.name', 'settings.llmKey.name', 'settings.llmModel.name', 'settings.baseUrl.name', 'settings.coachLanguage.name'];
const APP_ROWS = ['transfer.title', 'settings.companionExplore.name', 'settings.companionPrompts.name'];

function settingNames(settings: PluginSettings): string[] {
	const plugin = { settings } as unknown as HabitudePlugin;
	return new HabitudeSettingTab({} as App, plugin).getSettingDefinitions()
		.map((row) => ('name' in row && typeof row.name === 'string' ? row.name : ''));
}

function testSettingsOrder(): void {
	for (const locale of ['en', 'ko'] as UiLocale[]) {
		console.log(`settings order (${locale}):`);
		setUiLocale(locale);
		const expected = [...CHECKLIST_ROWS, ...COACH_ROWS, ...APP_ROWS].map((key) => t(key));
		for (const settings of [DEFAULT_SETTINGS, { ...DEFAULT_SETTINGS, llmProvider: 'custom' as const }]) {
			const names = settingNames({ ...settings });
			check(`${settings.llmProvider}: rows are checklist, then coach, then Habitude app`,
				JSON.stringify(names) === JSON.stringify(expected), ` (got ${names.join(' | ')})`);
		}
		const names = settingNames({ ...DEFAULT_SETTINGS });
		check('first row is the data folder', names[0] === t('settings.dataFolder.name'));
		check('no coach row before the last checklist row',
			Math.max(...CHECKLIST_ROWS.map((key) => names.indexOf(t(key)))) < Math.min(...COACH_ROWS.map((key) => names.indexOf(t(key)))));
		check('Habitude app rows are last', names.slice(-APP_ROWS.length).join() === APP_ROWS.map((key) => t(key)).join());
	}
	clearUiLocale();
}

interface LoadedPlugin {
	plugin: HabitudePlugin;
	ribbons: string[];
	commands: string[];
}

/** Run the real onload with stubbed Obsidian services and record ribbon icons and commands. */
async function loadPlugin(stored: unknown): Promise<LoadedPlugin> {
	const plugin = Object.create(HabitudePlugin.prototype) as HabitudePlugin;
	const ribbons: string[] = [];
	const commands: string[] = [];
	plugin.app = {
		vault: { on: () => ({}) },
		workspace: { getLeavesOfType: () => [] },
	} as unknown as HabitudePlugin['app'];
	plugin.loadData = async () => stored;
	plugin.saveData = async () => {};
	plugin.registerView = () => {};
	plugin.registerEvent = () => {};
	plugin.addSettingTab = () => {};
	plugin.addStatusBarItem = () => ({ setText: () => {} }) as unknown as HTMLElement;
	plugin.updateStatusBar = async () => {};
	plugin.addCommand = (command: Command) => { commands.push(command.id); return command; };
	plugin.addRibbonIcon = (icon: string) => { ribbons.push(icon); return {} as HTMLElement; };
	await plugin.onload();
	return { plugin, ribbons, commands };
}

async function testCoachRibbon(): Promise<void> {
	console.log('\ncoach ribbon icon:');
	const fresh = await loadPlugin(null);
	check('new install: only the checklist icon', fresh.ribbons.join() === 'check-square', ` (got ${fresh.ribbons.join()})`);
	check('new install: coach command still registered', fresh.commands.includes('open-coach'));
	check('new install: checklist command registered', fresh.commands.includes('open-checklist'));

	const unconfigured: [string, unknown][] = [
		['cloud provider without a key', { llmProvider: 'openai', llmApiKey: '' }],
		['blank key', { llmProvider: 'gemini', llmApiKey: '   ' }],
		['custom endpoint without a base URL', { llmProvider: 'custom', llmModel: 'local-model' }],
		['custom endpoint without a model', { llmProvider: 'custom', llmBaseUrl: 'http://localhost:8080/v1' }],
	];
	for (const [label, stored] of unconfigured) {
		const { ribbons } = await loadPlugin(stored);
		check(`${label}: no coach icon`, ribbons.join() === 'check-square', ` (got ${ribbons.join()})`);
	}

	const configured: [string, unknown][] = [
		['Gemini key', { llmProvider: 'gemini', llmApiKey: 'FAKE-KEY-1' }],
		['Claude key', { llmProvider: 'anthropic', llmApiKey: 'FAKE-KEY-2' }],
		['Ollama on this computer', { llmProvider: 'ollama' }],
		['LM Studio on this computer', { llmProvider: 'lmstudio', llmModel: 'local-model' }],
		['custom endpoint with base URL and model', { llmProvider: 'custom', llmBaseUrl: 'http://localhost:8080/v1', llmModel: 'local-model' }],
		['pre-0.4.2 Gemini key', { geminiApiKey: 'FAKE-LEGACY-KEY' }],
	];
	for (const [label, stored] of configured) {
		const { ribbons } = await loadPlugin(stored);
		check(`${label}: checklist icon, then coach icon`, ribbons.join() === 'check-square,sparkles', ` (got ${ribbons.join()})`);
	}

	console.log('\nsetting up the coach later:');
	const later = await loadPlugin(null);
	later.plugin.settings.llmApiKey = 'FAKE-KEY-3';
	await later.plugin.saveSettings();
	check('coach icon appears after the key is saved', later.ribbons.join() === 'check-square,sparkles', ` (got ${later.ribbons.join()})`);
	await later.plugin.saveSettings();
	later.plugin.syncCoachRibbon();
	check('coach icon is added only once', later.ribbons.filter((icon) => icon === 'sparkles').length === 1);

	const unchanged = await loadPlugin(null);
	unchanged.plugin.settings.weekStart = 0;
	await unchanged.plugin.saveSettings();
	check('a checklist setting change adds no coach icon', unchanged.ribbons.join() === 'check-square');
}

async function main(): Promise<void> {
	testSettingsOrder();
	await testCoachRibbon();
	if (failures > 0) {
		console.log(`\n${failures} check(s) FAILED`);
		process.exit(1);
	}
	console.log('\nAll settings order and ribbon checks passed.');
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
});
