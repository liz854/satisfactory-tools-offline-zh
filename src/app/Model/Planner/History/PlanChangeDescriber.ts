import {Injectable} from '@angular/core';
import {Data} from '@src/Model/Data/Data';
import {VersionManager} from '@src/Model/Data/VersionManager';
import {RateFormatter} from '@src/Model/RateFormatter';
import {EnabledRecipesResolver} from '@src/Model/Planner/EnabledRecipesResolver';
import {PlanHistoryState} from '@src/Model/Planner/History/PlanHistoryState';
import {PlanSettings} from '@src/Model/Planner/PlanSettings';
import {ProductionRequest} from '@src/Model/Planner/ProductionRequest';
import {SpecialClasses} from '@src/Model/Planner/SpecialClasses';

/** Short, human names for one history step, e.g. "Iron Plate 120 → 60/min and 2 more changes". */
@Injectable({providedIn: 'root'})
export class PlanChangeDescriber
{

	private static readonly SETTINGS_GROUPS: {label: string; keys: (keyof PlanSettings)[]}[] = [
		{label: '资源设置', keys: ['resourceWeightMode', 'resourceWeights']},
		{label: '副产物设置', keys: ['disabledByproducts']},
		{label: '电力设置', keys: ['geothermalGenerators', 'alienPowerAugmenters', 'producePowerForFactory', 'excessPowerPercent']},
		{label: '回收器设置', keys: ['sinkableItems']},
		{label: '索莫晶体设置', keys: ['maxSloops', 'sloopAccuracy']},
		{label: '超频设置', keys: ['defaultClockSpeed', 'recipeClockSpeeds', 'machineClockSpeeds', 'generatorClockSpeeds']},
		{label: '优化设置', keys: ['optimisation']},
		{label: '方案布局', keys: ['graph', 'defaultGroupingMode']},
		{label: '地图设置', keys: ['resourceArea', 'mapConveyors', 'factorySite', 'factorySpot']},
		{label: '从上级方案继承的设置项', keys: ['parentGroups']},
	];

	public constructor(
		private readonly versionManager: VersionManager,
		private readonly enabledRecipes: EnabledRecipesResolver,
		private readonly rateFormatter: RateFormatter,
	)
	{
	}

	public describe(before: PlanHistoryState, after: PlanHistoryState, notes: readonly string[], calculated: boolean): string
	{
		const changes = notes.length > 0 ? [...notes] : this.changes(before, after, calculated);
		if (changes.length === 0) {
			return '修改设置';
		}
		if (changes.length === 1) {
			return changes[0];
		}
		const more = changes.length - 1;
		return `${changes[0]} 等 ${changes.length} 项更改（另有 ${more} 项）`;
	}

	private changes(before: PlanHistoryState, after: PlanHistoryState, calculated: boolean): string[]
	{
		const data = this.versionManager.activeVersionData();
		const changes = [
			...this.requestChanges(before.requests, after.requests, data),
			...this.inputChanges(before, after, data),
			...this.settingsChanges(before.settings, after.settings, data),
		];
		if (changes.length > 0) {
			return changes;
		}
		return this.graphChanges(before, after, calculated, data);
	}

	private requestChanges(before: ProductionRequest[], after: ProductionRequest[], data: Data | null): string[]
	{
		const changes: string[] = [];
		const valid = (requests: ProductionRequest[]): ProductionRequest[] => requests.filter(request => request.itemClassName !== '');
		const old = new Map(valid(before).map(request => [request.itemClassName, request]));
		const current = new Map(valid(after).map(request => [request.itemClassName, request]));
		current.forEach((request, className) => {
			const previous = old.get(className);
			const name = this.itemName(className, data);
			if (!previous) {
				changes.push(`生产请求新增 ${name}`);
			} else if ((previous.mode ?? 'rate') !== (request.mode ?? 'rate')) {
				changes.push(request.mode === 'maximise' ? `${name}：尽可能多生产` : `${name}：${this.requestRate(request, data)}`);
			} else if ((request.mode ?? 'rate') === 'rate' && previous.ratePerMinute !== request.ratePerMinute) {
				changes.push(`${name} ${this.rateFormatter.amount(this.shownRate(previous))} → ${this.requestRate(request, data)}`);
			}
		});
		old.forEach((_, className) => {
			if (!current.has(className)) {
				changes.push(`生产请求移除 ${this.itemName(className, data)}`);
			}
		});
		return changes;
	}

	private inputChanges(before: PlanHistoryState, after: PlanHistoryState, data: Data | null): string[]
	{
		const changes: string[] = [];
		const old = new Map(before.inputs.filter(input => input.itemClassName !== '').map(input => [input.itemClassName, input]));
		const current = new Map(after.inputs.filter(input => input.itemClassName !== '').map(input => [input.itemClassName, input]));
		current.forEach((input, className) => {
			const previous = old.get(className);
			const item = data?.searchItemByClassName(className) ?? null;
			const name = item?.name ?? className;
			if (!previous) {
				changes.push(`新增输入原料 ${name}`);
			} else if (previous.amount !== input.amount || (previous.infinite ?? false) !== (input.infinite ?? false)) {
				const from = previous.infinite ? '无限' : this.rateFormatter.amount(previous.amount);
				const to = input.infinite ? '无限' : this.rateFormatter.rate(input.amount, item);
				changes.push(`输入 ${name}：${from} → ${to}`);
			} else if (previous.weight !== input.weight) {
				changes.push(`调整输入 ${name} 的权重`);
			}
		});
		old.forEach((_, className) => {
			if (!current.has(className)) {
				changes.push(`移除输入 ${this.itemName(className, data)}`);
			}
		});
		return changes;
	}

	private settingsChanges(before: PlanSettings, after: PlanSettings, data: Data | null): string[]
	{
		const changes: string[] = [];
		if (before.calculationMode !== after.calculationMode) {
			changes.push(after.calculationMode === 'automatic' ? '开启自动计算' : '关闭自动计算');
		}
		if (data !== null && JSON.stringify(before.enabledRecipes) !== JSON.stringify(after.enabledRecipes)) {
			const old = this.enabledRecipes.resolve(before, data);
			const current = this.enabledRecipes.resolve(after, data);
			changes.push(...this.toggled([...old].filter(c => !current.has(c)), [...current].filter(c => !old.has(c)), '条配方',
				className => data.searchRecipeByClassName(className)?.name ?? className));
		}
		if (JSON.stringify(before.disabledMachines) !== JSON.stringify(after.disabledMachines)) {
			const old = new Set(before.disabledMachines ?? []);
			const current = new Set(after.disabledMachines ?? []);
			changes.push(...this.toggled([...current].filter(c => !old.has(c)), [...old].filter(c => !current.has(c)), '台机器',
				className => data?.searchBuildingByClassName(className)?.name ?? className));
		}
		if (JSON.stringify(before.disabledResources) !== JSON.stringify(after.disabledResources)) {
			const old = new Set(before.disabledResources ?? []);
			const current = new Set(after.disabledResources ?? []);
			changes.push(...this.toggled([...current].filter(c => !old.has(c)), [...old].filter(c => !current.has(c)), '种资源',
				className => this.itemName(className, data)));
		}
		const oldLimits = before.resourceLimits ?? {};
		const limits = after.resourceLimits ?? {};
		new Set([...Object.keys(oldLimits), ...Object.keys(limits)]).forEach(className => {
			if (oldLimits[className] === limits[className]) {
				return;
			}
			const item = data?.searchItemByClassName(className) ?? null;
			const from = oldLimits[className] === undefined ? '无上限' : this.rateFormatter.amount(oldLimits[className]);
			const to = limits[className] === undefined ? '无上限' : this.rateFormatter.rate(limits[className], item);
			changes.push(`${item?.name ?? className} 资源上限：${from} → ${to}`);
		});
		if (JSON.stringify(before.enabledFuels) !== JSON.stringify(after.enabledFuels)) {
			const pairs = (settings: PlanSettings): Set<string> => new Set(Object.entries(settings.enabledFuels ?? {})
				.flatMap(([generator, fuels]) => fuels.map(fuel => `${generator}|${fuel}`)));
			const old = pairs(before);
			const current = pairs(after);
			const fuelName = (pair: string): string => this.itemName(pair.split('|')[1], data);
			changes.push(...this.toggled([...old].filter(pair => !current.has(pair)), [...current].filter(pair => !old.has(pair)), '种燃料', fuelName));
		}
		PlanChangeDescriber.SETTINGS_GROUPS.forEach(group => {
			if (group.keys.some(key => JSON.stringify(before[key]) !== JSON.stringify(after[key]))) {
				changes.push(`修改${group.label}`);
			}
		});
		return changes;
	}

	private toggled(off: string[], on: string[], noun: string, name: (className: string) => string): string[]
	{
		const describe = (classNames: string[], verb: string): string => classNames.length === 1
			? `${verb}“${name(classNames[0])}”`
			: `${verb} ${classNames.length} ${noun}`;
		return [
			...(off.length > 0 ? [describe(off, '禁用')] : []),
			...(on.length > 0 ? [describe(on, '启用')] : []),
		];
	}

	private graphChanges(before: PlanHistoryState, after: PlanHistoryState, calculated: boolean, data: Data | null): string[]
	{
		if (calculated) {
			return ['重新计算方案'];
		}
		type RawNode = Record<string, unknown> & {id: string};
		const nodesOf = (state: PlanHistoryState): Map<string, RawNode> =>
			new Map(((state.graph?.nodes ?? []) as unknown as RawNode[]).map(node => [node.id, node]));
		const old = nodesOf(before);
		const current = nodesOf(after);
		const added = [...current.keys()].filter(id => !old.has(id));
		const removed = [...old.keys()].filter(id => !current.has(id));
		const changed = [...current.entries()].filter(([id, node]) => old.has(id) && this.nodeKey(node) !== this.nodeKey(old.get(id)!));
		const changes: string[] = [];
		if (added.length > 0) {
			changes.push(added.length === 1 ? `添加 ${this.nodeName(current.get(added[0])!, data)}` : `添加 ${added.length} 个节点`);
		}
		if (removed.length > 0) {
			changes.push(removed.length === 1 ? `删除 ${this.nodeName(old.get(removed[0])!, data)}` : `删除 ${removed.length} 个节点`);
		}
		if (changed.length > 0) {
			const flagOnly = (flag: string): boolean => changed.every(([id, node]) =>
				this.nodeKey({...node, [flag]: undefined}) === this.nodeKey({...old.get(id)!, [flag]: undefined}));
			const count = changed.length === 1 ? this.nodeName(changed[0][1], data) : `${changed.length} 个节点`;
			if (flagOnly('locked')) {
				changes.push(`${changed[0][1]['locked'] ? '锁定' : '解锁'} ${count}`);
			} else if (flagOnly('done')) {
				changes.push(`将 ${count} 标为${changed[0][1]['done'] ? '已建造' : '未建造'}`);
			} else {
				changes.push(`修改 ${count}`);
			}
		}
		if (changes.length === 0 && JSON.stringify(before.graph?.edges) !== JSON.stringify(after.graph?.edges)) {
			changes.push('修改连线');
		}
		return changes.length > 0 ? changes : ['修改流程图'];
	}

	private nodeKey(node: Record<string, unknown>): string
	{
		return JSON.stringify({...node, x: undefined, y: undefined});
	}

	private nodeName(node: Record<string, unknown>, data: Data | null): string
	{
		const recipe = typeof node['recipeClassName'] === 'string' ? data?.searchRecipeByClassName(node['recipeClassName'])?.name : undefined;
		if (recipe !== undefined) {
			return recipe;
		}
		const itemClassName = node['itemClassName'] ?? node['item'];
		if (typeof itemClassName === 'string') {
			return this.itemName(itemClassName, data);
		}
		return typeof node['name'] === 'string' ? node['name'] : '节点';
	}

	private requestRate(request: ProductionRequest, data: Data | null): string
	{
		if (request.itemClassName === SpecialClasses.PowerTarget) {
			return this.rateFormatter.power(request.ratePerMinute);
		}
		if (request.itemClassName === SpecialClasses.SinkPointsTarget) {
			return `${this.rateFormatter.amount(request.ratePerMinute)} 积分/分钟`;
		}
		return this.rateFormatter.rate(request.ratePerMinute, data?.searchItemByClassName(request.itemClassName) ?? null);
	}

	private shownRate(request: ProductionRequest): number
	{
		return request.ratePerMinute;
	}

	private itemName(className: string, data: Data | null): string
	{
		if (className === SpecialClasses.PowerTarget) {
			return '电力';
		}
		if (className === SpecialClasses.SinkPointsTarget) {
			return '回收器积分';
		}
		return data?.searchItemByClassName(className)?.name ?? className;
	}

}
