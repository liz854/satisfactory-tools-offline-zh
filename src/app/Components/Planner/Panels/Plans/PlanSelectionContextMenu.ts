import {faArrowRightToBracket, faSquareMinus, faXmark} from '@fortawesome/free-solid-svg-icons';
import {ContextMenuItem} from '@src/Components/Planner/ContextMenu/ContextMenuItem';
import {PlannerContextMenu} from '@src/Components/Planner/ContextMenu/PlannerContextMenu';
import {PlanTreeEntry} from '@src/Components/Planner/Panels/Plans/PlanTreeEntry';
import {PlanTreeSelectionHost} from '@src/Components/Planner/Panels/Plans/PlanTreeSelectionHost';
import {Plural} from '@src/Model/Plural';

/** For a right-click on one of several rows picked with Ctrl/Shift. */
export class PlanSelectionContextMenu extends PlannerContextMenu
{

	public constructor(
		private readonly entries: readonly PlanTreeEntry[],
		private readonly host: PlanTreeSelectionHost,
	)
	{
		super();
	}

	public override getTitle(): string
	{
		return `已选中 ${this.entries.length} 项`;
	}

	public getItems(): ContextMenuItem[]
	{
		const count = Plural.count(this.entries.length, 'item');
		return [
			{label: '移动到…', icon: faArrowRightToBracket, action: () => this.host.openMoveTo(this.entries, `移动 ${count}到…`)},
			{label: `删除 ${count}`, icon: faXmark, action: () => void this.host.deleteEntries(this.entries)},
			{label: '取消选择', icon: faSquareMinus, action: () => this.host.clearSelection()},
		];
	}

}
