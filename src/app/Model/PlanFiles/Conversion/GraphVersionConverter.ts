import {Injectable} from '@angular/core';
import {Building} from '@src/Model/Data/Entities/Building';
import {Formulas} from '@src/Model/Planner/Formulas';
import {Graph} from '@src/Model/Planner/Graph/Graph';
import {GraphEdge} from '@src/Model/Planner/Graph/GraphEdge';
import {MachineGroup} from '@src/Model/Planner/Solver/Response/MachineGroup';
import {ImportIssueCollector} from '@src/Model/PlanFiles/Conversion/ImportIssueCollector';
import {RecipeChangeDetector} from '@src/Model/PlanFiles/Conversion/RecipeChangeDetector';
import {VersionConversionContext} from '@src/Model/PlanFiles/Conversion/VersionConversionContext';
import {Plural} from '@src/Model/Plural';

/**
 * Works on the stored (raw) graph: reviving needs every class to exist, which is exactly what is not guaranteed here.
 * Kept nodes keep their built machines; their rates follow the new recipe, so the plan is flagged for recalculation.
 */
@Injectable({providedIn: 'root'})
export class GraphVersionConverter
{

	private static readonly itemNodeLabels: Record<string, string> = {
		mine: '资源',
		input: '输入',
		product: '产品',
		byproduct: '副产物',
		sink: '回收器',
	};

	public constructor(private readonly recipeChanges: RecipeChangeDetector)
	{
	}

	public convert(graph: Graph, context: VersionConversionContext, issues: ImportIssueCollector): {graph: Graph; changed: boolean}
	{
		const removed = new Set<string>();
		// Changed recipes may have lost ingredients or products; connections carrying those must go.
		const allowedItems = new Map<string, {inputs: Set<string>; outputs: Set<string>}>();
		let changed = false;

		const nodes: Record<string, unknown>[] = [];
		for (const raw of (graph.nodes as unknown as Record<string, unknown>[])) {
			const result = this.convertNode(raw, context, issues);
			if (result === null) {
				removed.add(raw['id'] as string);
				changed = true;
				continue;
			}
			changed ||= result.changed;
			if (result.allowed !== null) {
				allowedItems.set(raw['id'] as string, result.allowed);
			}
			nodes.push(result.node);
		}

		let unusedConnections = 0;
		const edges = (graph.edges ?? []).filter((edge: GraphEdge) => {
			if (removed.has(edge.sourceId) || removed.has(edge.targetId) || !context.target.searchItemByClassName(edge.itemClassName)) {
				return false;
			}
			const source = allowedItems.get(edge.sourceId);
			const target = allowedItems.get(edge.targetId);
			if ((source && !source.outputs.has(edge.itemClassName)) || (target && !target.inputs.has(edge.itemClassName))) {
				unusedConnections++;
				return false;
			}
			return true;
		});
		if (unusedConnections > 0) {
			issues.warn(`已移除 ${Plural.count(unusedConnections, 'connection')}（变更后的配方不再使用该物品）`);
			changed = true;
		}
		if (edges.length !== (graph.edges ?? []).length) {
			changed = true;
		}

		return {graph: {...graph, nodes: nodes as unknown as Graph['nodes'], edges}, changed};
	}

	private convertNode(
		raw: Record<string, unknown>,
		context: VersionConversionContext,
		issues: ImportIssueCollector,
	): {node: Record<string, unknown>; changed: boolean; allowed: {inputs: Set<string>; outputs: Set<string>} | null} | null
	{
		switch (raw['type']) {
			case 'recipe':
				return this.convertRecipeNode(raw, context, issues);
			case 'generator':
				return this.convertGeneratorNode(raw, context, issues);
			case 'augmenter': {
				const className = raw['buildingClassName'] as string;
				if (!context.target.searchBuildingByClassName(className)) {
					issues.warn(`已移除节点：${context.buildingName(className)}（目标版本无此建筑）`);
					return null;
				}
				return {node: raw, changed: false, allowed: null};
			}
			case 'subplan':
				// The subplan's own conversion decides its IO; the node is refreshed from it when the plan opens.
				return {node: {...raw, inputs: this.knownIO(raw['inputs'], context), outputs: this.knownIO(raw['outputs'], context)}, changed: false, allowed: null};
			case 'mine':
			case 'input':
			case 'product':
			case 'byproduct':
			case 'sink': {
				// The pre-rework aggregate sink node stored an `items` array.
				const className = (raw['itemClassName'] as string | undefined)
					?? (raw['items'] as {itemClassName: string}[] | undefined)?.[0]?.itemClassName;
				if (className === undefined || !context.hasItem(className)) {
					const name = className === undefined ? 'unknown item' : context.itemName(className);
					issues.warn(`已移除节点：${name}（${GraphVersionConverter.itemNodeLabels[raw['type'] as string]}）——目标版本无此物品`);
					return null;
				}
				return {node: raw, changed: false, allowed: null};
			}
			default:
				issues.warn(`已移除类型未知的节点“${String(raw['type'])}”`);
				return null;
		}
	}

	private convertRecipeNode(
		raw: Record<string, unknown>,
		context: VersionConversionContext,
		issues: ImportIssueCollector,
	): {node: Record<string, unknown>; changed: boolean; allowed: {inputs: Set<string>; outputs: Set<string>} | null} | null
	{
		const recipeClassName = raw['recipeClassName'] as string;
		const recipe = context.target.searchRecipeByClassName(recipeClassName);
		if (!recipe) {
			issues.warn(`已移除节点：${context.recipeName(recipeClassName)}（目标版本无此配方）`);
			return null;
		}

		const machines = recipe.producedIn;
		const machineClassName = raw['machineClassName'] as string;
		let machine = machines.find(building => building.className === machineClassName);
		let node: Record<string, unknown> = raw;
		let changed = false;
		let swapped = false;

		if (!machine) {
			if (machines.length === 0) {
				issues.warn(`已移除节点：${recipe.name}（已没有可生产此配方的机器）`);
				return null;
			}
			machine = machines[0];
			node = {...node, machineClassName: machine.className};
			issues.warn(`机器变更：${recipe.name} 现由 ${machine.name} 生产（原为 ${context.buildingName(machineClassName)}）——保留机器数量`);
			changed = swapped = true;
		}

		let allowed: {inputs: Set<string>; outputs: Set<string>} | null = null;
		const sourceRecipe = context.source?.searchRecipeByClassName(recipeClassName);
		const sourceMachine = context.source?.searchBuildingByClassName(machineClassName);
		if (sourceRecipe) {
			const changes = this.recipeChanges.changes(sourceRecipe, recipe);
			if (changes.length > 0) {
				issues.warn(`配方变更：${recipe.name}（变更项：${changes.join('、')}）——保留机器数量`);
				changed = true;
				allowed = {
					inputs: new Set(recipe.ingredients.map(entry => entry.item?.className)),
					outputs: new Set(recipe.products.map(entry => entry.item?.className)),
				};
			}
			if (this.recipeChanges.powerDiffers(sourceRecipe, recipe)) {
				issues.info(`耗电量变化：${recipe.name}`);
			}
		}
		if (sourceMachine && !swapped) {
			if (VersionConversionContext.differs(sourceMachine.manufacturingSpeed, machine.manufacturingSpeed)) {
				issues.warn(`机器速度变化：${machine.name}——保留机器数量`);
				changed = true;
			}
			if (VersionConversionContext.differs(sourceMachine.powerUsage, machine.powerUsage)
				|| VersionConversionContext.differs(sourceMachine.powerUsageExponent, machine.powerUsageExponent)) {
				issues.info(`耗电量变化：${machine.name}`);
			}
		}

		// Only re-fitted when the limits may have moved: the data is not trusted to describe every machine's limits fully.
		if (Array.isArray(node['groups']) && (swapped || (sourceMachine !== undefined && this.limitsDiffer(sourceMachine, machine)))) {
			const groups = node['groups'] as MachineGroup[];
			const fitted = groups.map(group => this.fitGroup(group, machine));
			if (fitted.some((group, index) => group !== groups[index])) {
				node = {...node, groups: fitted, ...this.fittedBuild(node['build'], machine)};
				issues.warn(`时钟频率或索莫晶体已按 ${machine.name} 的上限调整`);
				changed = true;
			}
		}

		return {node, changed, allowed};
	}

	private convertGeneratorNode(
		raw: Record<string, unknown>,
		context: VersionConversionContext,
		issues: ImportIssueCollector,
	): {node: Record<string, unknown>; changed: boolean; allowed: null} | null
	{
		const generatorClassName = raw['generatorClassName'] as string;
		const fuelClassName = raw['fuelItemClassName'] as string;
		const generator = context.target.searchBuildingByClassName(generatorClassName);
		if (!generator) {
			issues.warn(`已移除发电节点：${context.buildingName(generatorClassName)}（目标版本无此发电设备）`);
			return null;
		}
		const fuel = generator.fuel.find(candidate => candidate.item?.className === fuelClassName);
		if (!fuel) {
			issues.warn(`已移除发电节点：${generator.name}（不再消耗燃料 ${context.itemName(fuelClassName)}）`);
			return null;
		}

		let node: Record<string, unknown> = raw;
		let changed = false;
		const sourceGenerator = context.source?.searchBuildingByClassName(generatorClassName);
		const sourceFuel = sourceGenerator?.fuel.find(candidate => candidate.item?.className === fuelClassName);
		if (sourceGenerator && sourceFuel) {
			const fuelUseChanged = VersionConversionContext.differs(Formulas.generatorBurnRate(sourceGenerator, sourceFuel), Formulas.generatorBurnRate(generator, fuel))
				|| VersionConversionContext.differs(Formulas.generatorSupplementalRate(sourceGenerator), Formulas.generatorSupplementalRate(generator))
				|| VersionConversionContext.differs(sourceFuel.byproductAmount ?? 0, fuel.byproductAmount ?? 0)
				|| sourceFuel.byproduct?.className !== fuel.byproduct?.className
				|| sourceFuel.supplementalItem?.className !== fuel.supplementalItem?.className;
			if (fuelUseChanged) {
				issues.warn(`燃料变更：${generator.name} 改用 ${fuel.item.name} 发电——保留发电设备数量`);
				changed = true;
			}
			if (VersionConversionContext.differs(sourceGenerator.powerProduction, generator.powerProduction)) {
				issues.info(`发电量变化：${generator.name}`);
			}
			const clockSpeed = raw['clockSpeed'] as number | undefined;
			if (clockSpeed !== undefined && this.limitsDiffer(sourceGenerator, generator)) {
				const fitted = this.fitClock(clockSpeed, generator);
				if (fitted !== clockSpeed) {
					node = {...node, clockSpeed: fitted};
					issues.warn(`时钟频率已按 ${generator.name} 的上限调整`);
					changed = true;
				}
			}
		}
		return {node, changed, allowed: null};
	}

	private knownIO(raw: unknown, context: VersionConversionContext): {itemClassName: string; amount: number}[]
	{
		return ((raw as {itemClassName: string; amount: number}[] | undefined) ?? [])
			.filter(io => context.target.searchItemByClassName(io.itemClassName) !== undefined);
	}

	private limitsDiffer(source: Building, target: Building): boolean
	{
		return source.canOverclock !== target.canOverclock
			|| VersionConversionContext.differs(source.minOverclock, target.minOverclock)
			|| VersionConversionContext.differs(source.maxOverclock, target.maxOverclock)
			|| source.canSloop !== target.canSloop
			|| source.sloopSlots !== target.sloopSlots;
	}

	/** Same instance when nothing had to change, so the caller can tell. */
	private fittedBuild(raw: unknown, machine: Building): Record<string, unknown>
	{
		const build = raw as {pinned?: unknown; manualRest?: unknown} | null | undefined;
		if (!build || !Array.isArray(build.pinned)) {
			return {};
		}
		const fitted: Record<string, unknown> = {...build, pinned: (build.pinned as MachineGroup[]).map(group => this.fitGroup(group, machine))};
		if (Array.isArray(build.manualRest)) {
			fitted['manualRest'] = (build.manualRest as MachineGroup[]).map(group => this.fitGroup(group, machine));
		}
		return {build: fitted};
	}

	private fitGroup(group: MachineGroup, machine: Building): MachineGroup
	{
		const clockSpeed = this.fitClock(group.clockSpeed, machine);
		const current = group.sloops ?? 0;
		const sloops = Math.min(current, machine.canSloop ? machine.sloopSlots : 0);
		return clockSpeed === group.clockSpeed && sloops === current ? group : {...group, clockSpeed, sloops};
	}

	private fitClock(clockSpeed: number, machine: Building): number
	{
		if (!machine.canOverclock) {
			return 100;
		}
		return Math.min(Math.max(clockSpeed, machine.minOverclock), machine.maxOverclock);
	}

}
