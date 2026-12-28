import {Component, ChangeDetectionStrategy} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {FaIconComponent} from '@fortawesome/angular-fontawesome';
import {CalculatorTab} from '@src/Components/Planner/Panels/Calculator/CalculatorTab';
import {CalculatorTabDefinition} from '@src/Components/Planner/Panels/Calculator/CalculatorTabDefinition';
import {CalculatorTabDefinitions} from '@src/Components/Planner/Panels/Calculator/CalculatorTabDefinitions';
import {RailSize} from '@src/Model/Settings/RailSize';
import {ShareLinkMode} from '@src/Model/Settings/ShareLinkMode';
import {PlannerSettings} from '@src/Model/Settings/PlannerSettings';
import {SettingsManager} from '@src/Model/Settings/SettingsManager';
import {TabLabelsMode} from '@src/Model/Settings/TabLabelsMode';
import {UnmakeableItemsDisplay} from '@src/Model/Settings/UnmakeableItemsDisplay';
import {SettingResetButtonComponent} from '@src/Components/Settings/SettingResetButtonComponent';
import {SettingsSectionComponent} from '@src/Components/Settings/SettingsSectionComponent';
import {SettingOption} from '@src/Components/Settings/SettingOption';
import {SettingOptions} from '@src/Components/Settings/SettingOptions';
import {faTableColumns} from '@fortawesome/free-solid-svg-icons';
import {ConfirmDialogService} from '@src/Components/Common/ConfirmDialogService';
import {SettingsFieldRef} from '@src/Components/Settings/SettingsFieldRef';
import {SettingsMoreComponent} from '@src/Components/Settings/SettingsMoreComponent';
import {PlannerLayoutModeService} from '@src/Components/Planner/Panel/PlannerLayoutModeService';

@Component({
	selector: 'settings-planner',
	templateUrl: './SettingsPlannerComponent.html',
	changeDetection: ChangeDetectionStrategy.Eager,
	imports: [FaIconComponent, FormsModule, SettingResetButtonComponent, SettingsSectionComponent, SettingsMoreComponent],
	styles: [`
		.more-tabs-grid {
			max-width: 480px;
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
			column-gap: 1rem;
		}
	`],
})
export class SettingsPlannerComponent
{

	public readonly sectionIcon = faTableColumns;

	public readonly moreTabsFields: readonly SettingsFieldRef[] = [{category: 'planner', field: 'moreTabs'}];

	public readonly tabsAndBarsFields: readonly SettingsFieldRef[] = [
		{category: 'planner', field: 'railSize'},
		{category: 'planner', field: 'tabLabels'},
		{category: 'planner', field: 'tabBadges'},
		{category: 'planner', field: 'groupTabs'},
		{category: 'planner', field: 'moreTabs'},
	];

	public readonly unmakeableItemsOptions: SettingOption<UnmakeableItemsDisplay>[] = [
		{
			value: 'show',
			label: '全部显示',
			description: '物品列表显示所有物品，包括当前方案无法生产的物品。',
		},
		{
			value: 'strike',
			label: '划掉无法生产的物品',
			description: '没有任何已启用配方或发电设备能生产的物品会划上删除线，并排到列表末尾。',
		},
		{
			value: 'hide',
			label: '隐藏无法生产的物品（防剧透）',
			description: '不显示任何已启用配方或发电设备无法生产的物品。',
		},
	];

	public constructor(
		private readonly settings: SettingsManager,
		private readonly confirmDialog: ConfirmDialogService,
		public readonly layoutMode: PlannerLayoutModeService,
	)
	{
	}

	public get planner(): PlannerSettings
	{
		return this.settings.planner();
	}

	public set<K extends keyof PlannerSettings>(key: K, value: PlannerSettings[K]): void
	{
		const patch: Partial<PlannerSettings> = {};
		patch[key] = value;
		this.settings.updatePlanner(patch);
	}

	public readonly railSizeOptions: {value: RailSize; label: string}[] = [
		{value: 'tiny', label: '极小'},
		{value: 'small', label: '小'},
		{value: 'normal', label: '标准'},
		{value: 'large', label: '大'},
		{value: 'huge', label: '极大'},
	];

	public readonly tabLabelsOptions: SettingOption<TabLabelsMode>[] = [
		{value: 'auto', label: '按宽度自动适配', description: '宽度足够时显示文字；宽度不足时先将末尾标签页移入“更多”，再隐藏角标，最后只留图标。'},
		{value: 'icons', label: '仅图标', description: '只显示图标，仅在当前打开的标签页上显示文字。'},
		{value: 'labels', label: '始终显示文字', description: '每个标签页都显示文字，必要时换成多行。'},
	];

	public get tabLabelsDescription(): string
	{
		return SettingOptions.describe(this.tabLabelsOptions, this.planner.tabLabels);
	}

	public readonly tabDefinitions: readonly CalculatorTabDefinition[] = CalculatorTabDefinitions.ALL;

	public isMainTab(tab: CalculatorTab): boolean
	{
		return !this.settings.planner().moreTabs.includes(tab);
	}

	/** The strip always keeps at least one tab of its own next to More. */
	public isLastMainTab(tab: CalculatorTab): boolean
	{
		return this.isMainTab(tab) && this.tabDefinitions.filter(definition => this.isMainTab(definition.id)).length === 1;
	}

	public setMainTab(tab: CalculatorTab, main: boolean): void
	{
		const moreTabs = this.settings.planner().moreTabs.filter(id => id !== tab);
		this.settings.updatePlanner({moreTabs: main ? moreTabs : [...moreTabs, tab]});
	}

	public readonly shareLinkOptions: SettingOption<ShareLinkMode>[] = [
		{value: 'snapshot', label: 'Send a snapshot', description: 'A copy of the plan as it is now. It never changes. Works without an account.'},
		{value: 'live', label: 'Send the plan itself', description: 'The other person sees it read-only, with your later changes. Folders and plans saved only on this device are still sent as a snapshot.'},
		{value: 'ask', label: 'Ask each time', description: 'Share opens a window where you pick the kind of link.'},
	];

	public get shareLinkDescription(): string
	{
		return SettingOptions.describe(this.shareLinkOptions, this.planner.shareLink);
	}

	public get unmakeableItemsDescription(): string
	{
		return SettingOptions.describe(this.unmakeableItemsOptions, this.planner.unmakeableItems);
	}

	public async resetPanels(): Promise<void>
	{
		if (await this.confirmDialog.ask({message: '确定重置所有规划器面板的位置和大小吗？', confirmLabel: '重置', danger: true})) {
			this.settings.updatePanels(null);
		}
	}

}
