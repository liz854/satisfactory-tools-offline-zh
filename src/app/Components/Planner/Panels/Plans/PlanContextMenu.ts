import {faArrowRightToBracket, faClone, faFileExport, faImage, faPen, faRotateLeft, faXmark} from '@fortawesome/free-solid-svg-icons';
import {ContextMenuItem} from '@src/Components/Planner/ContextMenu/ContextMenuItem';
import {PlannerContextMenu} from '@src/Components/Planner/ContextMenu/PlannerContextMenu';
import {PlanTreeMenuHost} from '@src/Components/Planner/Panels/Plans/PlanTreeMenuHost';
import {Plan} from '@src/Model/Planner/Plan';

export class PlanContextMenu extends PlannerContextMenu
{

	public constructor(
		private readonly plan: Plan,
		private readonly displayName: string,
		private readonly host: PlanTreeMenuHost,
	)
	{
		super();
	}

	public override getTitle(): string
	{
		return this.displayName;
	}

	public getItems(): ContextMenuItem[]
	{
		const items: ContextMenuItem[] = [
			{
				label: '重命名…',
				icon: faPen,
				hotkey: 'plans.rename',
				action: () => this.host.startRenamePlan(this.plan.id, this.plan.name),
			},
			{
				label: '选择图标…',
				icon: faImage,
				hotkey: 'plans.pickPlanIcon',
				action: () => this.host.pickPlanIcon(this.plan),
			},
		];

		if (this.plan.autoIcon === false) {
			items.push({
				label: '使用自动图标',
				icon: faRotateLeft,
				hotkey: 'plans.resetPlanIcon',
				action: () => this.host.resetPlanIcon(this.plan),
			});
		}

		items.push({
			label: '移动到…',
			icon: faArrowRightToBracket,
			hint: this.plan.parentPlanId !== null ? '移入文件夹后，子方案将成为独立方案。' : undefined,
			action: () => this.host.openMoveTo([{type: 'plan', id: this.plan.id}], `将“${this.displayName}”移动到…`),
		});

		items.push({
			label: this.plan.parentPlanId !== null ? '克隆子方案' : '克隆方案',
			icon: faClone,
			hotkey: 'plans.clone',
			action: () => this.host.clonePlan(this.plan, this.displayName),
		});

		items.push({
			label: '导出为文件…',
			icon: faFileExport,
			hotkey: 'plans.exportFile',
			action: () => this.host.exportPlan(this.plan),
		});

		items.push({
			label: this.plan.parentPlanId !== null ? '删除子方案' : '删除方案',
			icon: faXmark,
			hotkey: 'plans.delete',
			action: () => this.host.deletePlan(this.plan),
		});

		return items;
	}

}
