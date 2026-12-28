import {Injectable} from '@angular/core';
import {NodeTooltipContent} from '@src/Components/Planner/Tooltip/NodeTooltipContent';
import {NodeTooltipRow} from '@src/Components/Planner/Tooltip/NodeTooltipRow';
import {NodeTooltipSection} from '@src/Components/Planner/Tooltip/NodeTooltipSection';
import {PlanBreakdownService} from '@src/Model/Planner/Breakdown/PlanBreakdownService';
import {PowerDraw} from '@src/Model/Planner/PowerDraw';
import {AugmenterNode} from '@src/Model/Planner/Solver/Response/AugmenterNode';
import {ByproductNode} from '@src/Model/Planner/Solver/Response/ByproductNode';
import {GeneratorNode} from '@src/Model/Planner/Solver/Response/GeneratorNode';
import {InputNode} from '@src/Model/Planner/Solver/Response/InputNode';
import {MineNode} from '@src/Model/Planner/Solver/Response/MineNode';
import {Node} from '@src/Model/Planner/Solver/Response/Node';
import {NodeIO} from '@src/Model/Planner/Solver/Response/NodeIO';
import {ProductNode} from '@src/Model/Planner/Solver/Response/ProductNode';
import {RecipeNode} from '@src/Model/Planner/Solver/Response/RecipeNode';
import {SinkNode} from '@src/Model/Planner/Solver/Response/SinkNode';
import {SubplanNode} from '@src/Model/Planner/Solver/Response/SubplanNode';
import {RateFormatter} from '@src/Model/RateFormatter';

/** What hovering a node body shows: the full details the zoomed-out view leaves out. */
@Injectable({providedIn: 'root'})
export class NodeHoverTooltipPresenter
{

	public constructor(
		private readonly rateFormatter: RateFormatter,
		private readonly breakdown: PlanBreakdownService,
	)
	{
	}

	public content(node: Node, displayName: string): NodeTooltipContent
	{
		return {
			title: displayName,
			lines: [...this.summaryLines(node), ...this.flagLines(node)],
			sections: this.ioSections(node),
		};
	}

	private summaryLines(node: Node): string[]
	{
		if (node instanceof RecipeNode) {
			return [
				...node.groups.map(group => {
					const sloops = group.sloops > 0 ? `，每台 ${group.sloops} 颗索莫晶体` : '';
					return `${group.machines} 台 ${node.machine.name}，频率 ${this.rateFormatter.clock(group.clockSpeed)}%${sloops}`;
				}),
				`耗电：${this.powerText(node.powerDraw())}`,
			];
		}
		if (node instanceof GeneratorNode) {
			return [
				`${node.wholeGenerators()} 台 ${node.generator.name}，频率 ${this.rateFormatter.clock(node.clockSpeed)}%`,
				`燃料：${node.fuel.item.name}`,
				`发电：${this.rateFormatter.power(node.powerProduction())}`,
			];
		}
		if (node instanceof AugmenterNode) {
			const extra = node.extraPower();
			const boosted = node.boosted > 0 ? `，其中 ${this.rateFormatter.amount(node.boosted)} 台已增幅` : '';
			return [
				`${this.rateFormatter.amount(node.amount)} 台 ${node.building.name}${boosted}`,
				`额外提升 ${this.rateFormatter.power(extra.flatBonus)} 及 ${this.rateFormatter.percent(extra.multiplier - 1)}`,
			];
		}
		if (node instanceof SinkNode) {
			return [
				`回收：${this.rateFormatter.rate(node.amount, node.item)} ${node.item.name}`,
				`${this.rateFormatter.amount(node.sinkPoints())} points/min`,
			];
		}
		if (node instanceof MineNode) {
			return [`原料：${this.rateFormatter.rate(node.amount, node.item)}`];
		}
		if (node instanceof InputNode) {
			return [`输入：${this.rateFormatter.rate(node.amount, node.item)}`];
		}
		if (node instanceof ProductNode) {
			return [`产品：${this.rateFormatter.rate(node.amount, node.item)}`];
		}
		if (node instanceof ByproductNode) {
			return [`副产物：${this.rateFormatter.rate(node.amount, node.item)}`];
		}
		if (node instanceof SubplanNode) {
			return this.subplanLines(node);
		}
		return [];
	}

	private subplanLines(node: SubplanNode): string[]
	{
		if (node.idle) {
			return ['子方案（未使用）'];
		}
		const lines = [node.buildCount > 1 ? `子方案，${node.buildCount} 份拷贝` : '子方案'];
		const totals = this.breakdown.subplanTotals(node.subplanId);
		const builds = node.builds();
		if (totals.machines > 0) {
			lines.push(`共 ${this.rateFormatter.machineCount(totals.machines * builds)} 台机器`);
		}
		const net = (totals.consumption - totals.production) * builds;
		if (!this.rateFormatter.isZero(net)) {
			lines.push(net > 0 ? `耗电：${this.rateFormatter.power(net)}` : `发电：${this.rateFormatter.power(-net)}`);
		}
		return lines;
	}

	private flagLines(node: Node): string[]
	{
		return [
			...(node.locked && !(node instanceof SubplanNode) ? ['已锁定'] : []),
			...(node.done ? ['已建造'] : []),
		];
	}

	/** Item nodes already say their one rate in the summary. */
	private ioSections(node: Node): NodeTooltipSection[]
	{
		if (node instanceof MineNode || node instanceof InputNode || node instanceof ProductNode || node instanceof ByproductNode || node instanceof SinkNode) {
			return [];
		}
		return [
			{heading: '输入', rows: this.rows(node.inputs)},
			{heading: '输出', rows: this.rows(node.outputs)},
		].filter(section => section.rows.length > 0);
	}

	private rows(ios: NodeIO[]): NodeTooltipRow[]
	{
		const byItem = new Map<string, {io: NodeIO; amount: number}>();
		ios.forEach(io => {
			const entry = byItem.get(io.item.className);
			if (entry) {
				entry.amount += io.maxAmount;
			} else {
				byItem.set(io.item.className, {io, amount: io.maxAmount});
			}
		});
		return [...byItem.values()].map(entry => ({label: entry.io.item.name, value: this.rateFormatter.rate(entry.amount, entry.io.item)}));
	}

	private powerText(draw: PowerDraw): string
	{
		return draw.isVariable() ? this.rateFormatter.powerRange(draw.min, draw.max) : this.rateFormatter.power(draw.average);
	}

}
