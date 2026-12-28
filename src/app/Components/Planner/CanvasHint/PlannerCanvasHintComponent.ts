import {Component, ChangeDetectionStrategy, computed} from '@angular/core';
import {PanelLayoutService} from '@src/Components/Planner/Panel/PanelLayoutService';
import {FolderCanvasCardComponent} from '@src/Components/Planner/CanvasHint/FolderCanvasCardComponent';
import {HotkeyService} from '@src/Model/Hotkeys/HotkeyService';
import {PlanManager} from '@src/Model/Planner/PlanManager';

@Component({
	selector: 'planner-canvas-hint',
	imports: [FolderCanvasCardComponent],
	template: `
		@if (phoneStart()) {
			<div class="canvas-hint phone-start">
				<button type="button" class="btn btn-primary" (click)="openRequest()">选择你想生产的物品</button>
				@if (hasPlans()) {
					<div class="mt-2">或者 <button type="button" class="btn btn-link p-0 align-baseline" (click)="openPlans()">打开已有方案</button></div>
				}
			</div>
		} @else if (folderOpen()) {
			<folder-canvas-card/>
		} @else if (text(); as hint) {
			<div class="canvas-hint">{{ hint }}</div>
		}
	`,
	changeDetection: ChangeDetectionStrategy.Eager,
	styles: `
		:host {
			display: flex;
			align-items: center;
			justify-content: center;
			height: 100%;
			padding: 1rem;
			pointer-events: none;
		}
		.canvas-hint {
			max-width: 24rem;
			padding: 0.75rem 1rem;
			text-align: center;
			color: #c5d0db;
			background: rgba(var(--bs-dark-rgb), 0.85);
			border: 1px dashed #6a7d91;
		}
		.phone-start {
			pointer-events: auto;
		}
		/* On a phone the zoom buttons sit bottom-left; the folder card stays above them. */
		:host(.phone-folder) {
			align-items: flex-start;
		}
	`,
	host: {
		'[class.phone-folder]': 'folderOpen() && layout.isMobile()',
	},
})
export class PlannerCanvasHintComponent
{

	public readonly phoneStart = computed(() => this.layout.isMobile()
		&& this.planManager.activePlan() === null
		&& this.planManager.activeFolder() === null);

	public readonly folderOpen = computed(() => this.planManager.activeFolder() !== null);

	public readonly hasPlans = computed(() => this.planManager.plans().length > 0 || this.planManager.localPlans().length > 0);

	public readonly text = computed<string | null>(() => {
		if (this.planManager.activeFolder() !== null) {
			return null;
		}
		const plan = this.planManager.activePlan();
		if (!plan) {
			return '在“生产请求”面板中选择你想生产的物品，工厂流程图将显示在这里。';
		}
		if ((plan.graph?.nodes.length ?? 0) > 0) {
			return null;
		}
		if (this.planManager.activePlanReadOnly()) {
			return '此方案为空。';
		}
		if (!plan.requests.some(request => request.itemClassName !== '')) {
			return '在“生产请求”面板中添加物品即可生成工厂流程图。' + this.byHandText();
		}
		if (this.planManager.activeSettings()?.calculationMode !== 'automatic') {
			return '点击“计算”生成工厂流程图。';
		}
		return null;
	});

	public constructor(
		private readonly planManager: PlanManager,
		private readonly hotkeys: HotkeyService,
		public readonly layout: PanelLayoutService,
	)
	{
	}

	public openRequest(): void
	{
		this.layout.setMobilePanel('calculator');
	}

	public openPlans(): void
	{
		this.layout.setMobileDrawerOpen(true);
	}

	private byHandText(): string
	{
		if (this.layout.isMobile()) {
			return '也可在此处长按以手动添加节点。';
		}
		const key = this.hotkeys.label('graph.addNode');
		return key === '' ? '也可在此处右键手动添加节点。' : `也可按 ${key} 或在此处右键手动添加节点。`;
	}

}
