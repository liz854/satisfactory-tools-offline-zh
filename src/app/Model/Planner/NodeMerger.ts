import {Injectable} from '@angular/core';
import {Graph} from '@src/Model/Planner/Graph/Graph';
import {GraphEdge} from '@src/Model/Planner/Graph/GraphEdge';
import {GraphEdgeKey} from '@src/Model/Planner/Graph/GraphEdgeKey';
import {MachineBuilder} from '@src/Model/Planner/MachineBuilder';
import {NodeResizer} from '@src/Model/Planner/NodeResizer';
import {GeneratorNode} from '@src/Model/Planner/Solver/Response/GeneratorNode';
import {ItemAmountNode} from '@src/Model/Planner/Solver/Response/ItemAmountNode';
import {Node} from '@src/Model/Planner/Solver/Response/Node';
import {RecipeNode} from '@src/Model/Planner/Solver/Response/RecipeNode';

/** The reverse of NodeSplitter: splitting a node and merging the copies back gives the original machines. */
@Injectable({providedIn: 'root'})
export class NodeMerger
{

	public constructor(
		private readonly resizer: NodeResizer,
		private readonly builder: MachineBuilder,
	)
	{
	}

	/** Why these nodes cannot be merged, or null when they can. */
	public blocker(nodes: Node[]): string | null
	{
		if (nodes.length < 2) {
			return '请至少选择两个节点。';
		}
		const keys = nodes.map(node => this.keyOf(node));
		if (keys.some(key => key === null)) {
			return '只有配方节点、发电节点和物品节点可以合并。';
		}
		if (nodes.some(node => node.type !== nodes[0].type)) {
			return '只有同类型的节点才能合并。';
		}
		if (keys.some(key => key !== keys[0])) {
			return this.mismatchHint(nodes[0]);
		}
		return null;
	}

	public merge(graph: Graph, nodeIds: string[]): Graph | null
	{
		const ids = new Set(nodeIds);
		// Graph order, so merging split copies back keeps the id the first copy kept from the original.
		const nodes = graph.nodes.filter(node => ids.has(node.id));
		if (this.blocker(nodes) !== null) {
			return null;
		}

		const merged = this.mergedNode(nodes);
		if (!merged) {
			return null;
		}
		merged.x = nodes.reduce((sum, node) => sum + node.x, 0) / nodes.length;
		merged.y = nodes.reduce((sum, node) => sum + node.y, 0) / nodes.length;
		merged.locked = true;
		merged.done = nodes.every(node => node.done);

		let replaced = false;
		const mergedNodes = graph.nodes.flatMap(node => {
			if (!ids.has(node.id)) {
				return [node];
			}
			if (replaced) {
				return [];
			}
			replaced = true;
			return [merged];
		});

		return {nodes: mergedNodes, edges: this.mergedEdges(graph.edges, ids, merged.id)};
	}

	private mergedNode(nodes: Node[]): Node | null
	{
		const first = nodes[0];
		if (first instanceof RecipeNode) {
			return this.mergedRecipe(nodes as RecipeNode[]);
		}
		if (first instanceof GeneratorNode || first instanceof ItemAmountNode) {
			return this.resizer.withSize(first, this.sum(nodes.map(node => node.amount)), first.id);
		}
		return null;
	}

	private mergedRecipe(nodes: RecipeNode[]): RecipeNode
	{
		const first = nodes[0];
		const target = this.sum(nodes.map(node => node.target));
		return this.builder.node(first.id, target, this.builder.merged(nodes), first.machine, first.recipe);
	}

	/** Connections between the merged nodes become the merged node feeding itself, so every flow stays balanced. */
	private mergedEdges(edges: GraphEdge[], ids: Set<string>, mergedId: string): GraphEdge[]
	{
		const byKey = new Map<string, GraphEdge>();
		edges.forEach(edge => {
			const sourceId = ids.has(edge.sourceId) ? mergedId : edge.sourceId;
			const targetId = ids.has(edge.targetId) ? mergedId : edge.targetId;
			const key = GraphEdgeKey.of({sourceId, targetId, itemClassName: edge.itemClassName});
			const existing = byKey.get(key);
			if (existing) {
				existing.amount += edge.amount;
				existing.done = existing.done && edge.done;
			} else if (sourceId === edge.sourceId && targetId === edge.targetId) {
				byKey.set(key, {...edge});
			} else {
				// The old route ends at a node that is gone.
				byKey.set(key, {sourceId, targetId, itemClassName: edge.itemClassName, amount: edge.amount, done: edge.done});
			}
		});
		return [...byKey.values()];
	}

	private keyOf(node: Node): string | null
	{
		if (node instanceof RecipeNode) {
			return `${node.recipe.className}|${node.machine.className}`;
		}
		if (node instanceof GeneratorNode) {
			return `${node.generator.className}|${node.fuel.item.className}|${node.clockSpeed}`;
		}
		if (node instanceof ItemAmountNode) {
			return node.item.className;
		}
		return null;
	}

	private mismatchHint(node: Node): string
	{
		if (node instanceof RecipeNode) {
			return '只有配方和机器都相同的节点才能合并。';
		}
		if (node instanceof GeneratorNode) {
			return '只有燃料和时钟频率都相同的发电节点才能合并。';
		}
		return '只有物品相同的节点才能合并。';
	}

	private sum(values: number[]): number
	{
		return values.reduce((total, value) => total + value, 0);
	}

}
