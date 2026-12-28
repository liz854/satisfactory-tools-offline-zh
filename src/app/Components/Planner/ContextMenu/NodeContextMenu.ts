import {faArrowRightArrowLeft, faArrowsSplitUpAndLeft, faBan, faBook, faBoxOpen, faCheck, faCompress, faCrosshairs, faDiagramProject, faExpand, faFolderOpen, faLock, faLockOpen, faRotateLeft, faTrashCan, faXmark} from '@fortawesome/free-solid-svg-icons';
import {ContextMenuItem} from '@src/Components/Planner/ContextMenu/ContextMenuItem';
import {NodeResizeOptions} from '@src/Components/Planner/ContextMenu/NodeResizeOptions';
import {NodeSplitOptions} from '@src/Components/Planner/ContextMenu/NodeSplitOptions';
import {PlannerContextMenu} from '@src/Components/Planner/ContextMenu/PlannerContextMenu';
import {PanelLayoutService} from '@src/Components/Planner/Panel/PanelLayoutService';
import {PlannerActionsService} from '@src/Components/Planner/PlannerActionsService';
import {PlannerGraphService} from '@src/Components/Planner/PlannerGraphService';
import {PlannerPanelLinks} from '@src/Components/Planner/PlannerPanelLinks';
import {HotkeyAction} from '@src/Model/Hotkeys/HotkeyAction';
import {NodeSplitMode} from '@src/Model/Planner/NodeSplitMode';
import {ByproductNode} from '@src/Model/Planner/Solver/Response/ByproductNode';
import {ItemAmountNode} from '@src/Model/Planner/Solver/Response/ItemAmountNode';
import {GeneratorNode} from '@src/Model/Planner/Solver/Response/GeneratorNode';
import {InputNode} from '@src/Model/Planner/Solver/Response/InputNode';
import {MineNode} from '@src/Model/Planner/Solver/Response/MineNode';
import {Node} from '@src/Model/Planner/Solver/Response/Node';
import {ProductNode} from '@src/Model/Planner/Solver/Response/ProductNode';
import {RecipeNode} from '@src/Model/Planner/Solver/Response/RecipeNode';
import {SubplanNode} from '@src/Model/Planner/Solver/Response/SubplanNode';

export class NodeContextMenu extends PlannerContextMenu
{

	private static readonly TYPE_LABELS: Record<string, string> = {
		input: '输入节点',
		mine: '资源节点',
		product: '产品节点',
		byproduct: '副产物节点',
	};

	public constructor(
		private readonly node: Node,
		private readonly resize: NodeResizeOptions,
		private readonly splits: NodeSplitOptions,
		private readonly conversion: ItemAmountNode | null,
		private readonly actions: PlannerActionsService,
		private readonly panelLayout: PanelLayoutService,
		private readonly plannerGraph: PlannerGraphService,
		private readonly panelLinks: PlannerPanelLinks,
		/** Opened from the inspector: inspecting, locking and opening a subplan are buttons there already. */
		private readonly inInspector = false,
	)
	{
		super();
	}

	public override getTitle(): string
	{
		return this.node.getDisplayName();
	}

	public getItems(): ContextMenuItem[]
	{
		const items: ContextMenuItem[] = this.inInspector ? [] : [
			{
				label: 'Inspect node…',
				icon: faCrosshairs,
				hotkey: 'graph.inspectNode',
				action: () => {
					this.plannerGraph.selectNodeById(this.node.id);
					// focusPanel, not openPanel: an inspector hidden behind another tab must come to the front.
					this.panelLayout.focusPanel('inspector');
				},
			},
		];

		if (this.node instanceof SubplanNode && !this.inInspector) {
			const subplanId = this.node.subplanId;
			items.push({
				label: 'Open subplan',
				icon: faFolderOpen,
				hotkey: 'graph.openSubplan',
				action: () => this.actions.requestSubplanOpen(subplanId),
			});
		}

		items.push({
			label: this.node.done ? 'Mark as not done' : 'Mark as done',
			icon: this.node.done ? faRotateLeft : faCheck,
			hotkey: 'graph.toggleDone',
			action: () => this.actions.requestNodeDone({nodeIds: [this.node.id], done: !this.node.done}),
		});

		if (this.node.canToggleLock() && !this.inInspector) {
			items.push({
				label: this.node.locked ? 'Unlock node' : 'Lock node',
				icon: this.node.locked ? faLockOpen : faLock,
				hotkey: 'graph.toggleLock',
				action: () => this.actions.requestNodeLock({nodeIds: [this.node.id], locked: !this.node.locked}),
			});
		}

		items.push(...this.requestItems());

		if (this.conversion) {
			const conversion = this.conversion;
			items.push({
				label: `转换为${NodeContextMenu.TYPE_LABELS[conversion.type] ?? conversion.type}`,
				icon: faArrowRightArrowLeft,
				hotkey: 'graph.convertNodeType',
				action: () => this.actions.requestNodeUpdate(conversion),
			});
		}

		const codexPath = this.codexPath();
		if (codexPath !== null) {
			items.push({
				label: 'Show in codex',
				icon: faBook,
				action: () => this.panelLinks.openCodex(codexPath),
			});
		}

		items.push({
			label: '拆分或调整数量',
			icon: faArrowsSplitUpAndLeft,
			action: () => undefined,
			children: [
				...(this.node instanceof SubplanNode ? [] : [
					this.splitItem('inputs', 'graph.splitByInputs', '按输入连线拆分', this.splits.inputs, '每条输入连线拆出一个节点'),
					this.splitItem('outputs', 'graph.splitByOutputs', '按输出连线拆分', this.splits.outputs, '每条输出连线拆出一个节点'),
					this.splitItem('both', 'graph.splitByBoth', '按输入和输出连线拆分', this.splits.both, '每个新节点各有一个来源和一个去向'),
				]),
				this.resizeItem('graph.shrinkToConnections', '缩减至连线需求', faCompress, this.resize.minimise),
				this.resizeItem('graph.growToConnections', '扩展至连线供给', faExpand, this.resize.maximise),
			],
		});

		if (this.node instanceof SubplanNode) {
			items.push({
				label: 'Unpack subplan',
				icon: faBoxOpen,
				hotkey: 'graph.unpackSubplan',
				hint: '将子方案内的节点移入当前方案并删除该子方案，其下属子方案也会一并移入。',
				action: () => this.actions.requestSubplanUnpack(this.node.id),
			});
		} else {
			items.push({
				label: 'Convert to subplan',
				icon: faDiagramProject,
				hotkey: 'graph.convertToSubplan',
				action: () => this.actions.requestSubplanConvert([this.node.id]),
			});
		}

		items.push({
			label: 'Delete node',
			icon: faTrashCan,
			hotkey: 'graph.deleteNode',
			action: () => this.actions.requestNodeDelete([this.node.id]),
		});

		return items;
	}

	private codexPath(): string | null
	{
		const node = this.node;
		if (node instanceof RecipeNode) {
			return `recipes/${node.recipe.className}`;
		}
		if (node instanceof GeneratorNode) {
			return `buildings/${node.generator.className}`;
		}
		if (node instanceof ItemAmountNode) {
			return `items/${node.item.className}`;
		}
		return null;
	}

	private requestItems(): ContextMenuItem[]
	{
		const node = this.node;

		if (node instanceof RecipeNode) {
			return [
				{
					label: 'Disable recipe',
					icon: faBan,
					hotkey: 'graph.disableItem',
					action: () => this.actions.requestRecipeDisable(node.recipe.className),
				},
				{
					label: `禁用机器（${node.machine.name}）`,
					icon: faBan,
					hotkey: 'graph.disableMachine',
					action: () => this.actions.requestMachineDisable(node.machine.className),
				},
			];
		}

		if (node instanceof GeneratorNode) {
			return [
				{
					label: `禁用燃料（${node.fuel.item.name}）`,
					icon: faBan,
					hotkey: 'graph.disableItem',
					action: () => this.actions.requestFuelDisable({
						generatorClassName: node.generator.className,
						fuelItemClassName: node.fuel.item.className,
					}),
				},
				{
					label: 'Disable generator',
					icon: faBan,
					hotkey: 'graph.disableMachine',
					action: () => this.actions.requestGeneratorDisable(node.generator.className),
				},
			];
		}

		if (node instanceof ByproductNode) {
			return [{
				label: 'Disable byproduct',
				icon: faBan,
				hotkey: 'graph.disableItem',
				action: () => this.actions.requestByproductDisable(node.item.className),
			}];
		}

		if (node instanceof ProductNode) {
			return [{
				label: 'Remove product',
				icon: faXmark,
				hotkey: 'graph.removeItem',
				action: () => this.actions.requestProductRemove(node.item.className),
			}];
		}

		if (node instanceof MineNode) {
			return [{
				label: 'Disable resource',
				icon: faBan,
				hotkey: 'graph.disableItem',
				action: () => this.actions.requestResourceDisable(node.item.className),
			}];
		}

		if (node instanceof InputNode) {
			return [{
				label: 'Remove input',
				icon: faXmark,
				hotkey: 'graph.removeItem',
				action: () => this.actions.requestInputRemove(node.item.className),
			}];
		}

		return [];
	}

	private splitItem(mode: NodeSplitMode, hotkey: HotkeyAction, label: string, count: number, description: string): ContextMenuItem
	{
		return {
			label,
			icon: faArrowsSplitUpAndLeft,
			hotkey,
			disabled: count < 2,
			hint: `拆分为 ${count} 个节点，${description}。`,
			action: () => this.actions.requestNodeSplit({nodeId: this.node.id, mode}),
		};
	}

	private resizeItem(hotkey: HotkeyAction, label: string, icon: ContextMenuItem['icon'], replacement: Node | null): ContextMenuItem
	{
		return {
			label,
			icon,
			hotkey,
			disabled: replacement === null,
			action: () => {
				if (replacement) {
					this.actions.requestNodeUpdate(replacement);
				}
			},
		};
	}

}
