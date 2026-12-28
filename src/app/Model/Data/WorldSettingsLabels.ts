import {WorldDataMode} from '@src/Model/API/Schema/World/WorldDataMode';
import {WorldDataPayload} from '@src/Model/API/Schema/World/WorldDataPayload';
import {WorldDataPurity} from '@src/Model/API/Schema/World/WorldDataPurity';
import {WorldSettings} from '@src/Model/Data/WorldSettings';

export class WorldSettingsLabels
{

	public static readonly MODES: ReadonlyArray<{value: WorldDataMode; label: string}> = [
		{value: 'none', label: '原版（默认分布）'},
		{value: 'random', label: '随机资源'},
		{value: 'basic-rich', label: '基础富饶'},
		{value: 'advanced-rich', label: '高级富饶'},
		{value: 'fossil-fuel-rich', label: '化石燃料富饶'},
	];

	public static readonly PURITIES: ReadonlyArray<{value: WorldDataPurity; label: string; tag: string}> = [
		{value: 'no-change', label: '默认纯度', tag: '默认纯度'},
		{value: 'all-impure', label: '全部不纯', tag: '全部不纯'},
		{value: 'decrease', label: '纯度降低', tag: '纯度降低'},
		{value: 'all-normal', label: '全部普通', tag: '全部普通'},
		{value: 'increase', label: '纯度提高', tag: '纯度提高'},
		{value: 'all-pure', label: '全部纯净', tag: '全部纯净'},
		{value: 'all-random', label: '全部随机', tag: '纯度随机'},
	];

	/** The seed only matters once something is randomized. */
	public static isDefault(world: WorldSettings): boolean
	{
		return world.mode === 'none' && world.purity === 'no-change';
	}

	public static same(a: WorldSettings, b: WorldSettings): boolean
	{
		if (a.mode === null || a.purity === null || b.mode === null || b.purity === null) {
			return false;
		}
		if (WorldSettingsLabels.isDefault(a) || WorldSettingsLabels.isDefault(b)) {
			return WorldSettingsLabels.isDefault(a) && WorldSettingsLabels.isDefault(b);
		}
		return a.seed === b.seed && a.mode === b.mode && a.purity === b.purity;
	}

	public static describe(world: WorldSettings): string
	{
		if (WorldSettingsLabels.isDefault(world)) {
			return '默认世界';
		}
		const mode = world.mode === 'none' ? '默认' : WorldSettingsLabels.MODES.find(option => option.value === world.mode)?.label ?? '未知';
		const purity = WorldSettingsLabels.PURITIES.find(option => option.value === world.purity)?.label ?? 'unknown';
		return `${mode}资源、纯度${purity}、种子 ${world.seed}`;
	}

	/** Short lowercase labels for the generation settings that differ from the default world. */
	public static tags(world: WorldDataPayload): string[]
	{
		const tags: string[] = [];
		if (world.mode !== undefined && world.mode !== 'none') {
			const mode = WorldSettingsLabels.MODES.find(option => option.value === world.mode);
			tags.push(mode === undefined ? world.mode : `${mode.label}资源`);
		}
		if (world.purity !== undefined && world.purity !== 'no-change') {
			tags.push(WorldSettingsLabels.PURITIES.find(option => option.value === world.purity)?.tag ?? world.purity);
		}
		if (world.seed !== undefined) {
			tags.push(`种子 ${world.seed}`);
		}
		return tags;
	}

}
