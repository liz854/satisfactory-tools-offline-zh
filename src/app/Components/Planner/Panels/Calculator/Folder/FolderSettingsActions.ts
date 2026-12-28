import {Injectable} from '@angular/core';
import {ConfirmDialogService} from '@src/Components/Common/ConfirmDialogService';
import {FolderGroupMode} from '@src/Model/Planner/FolderGroupMode';
import {PlanManager} from '@src/Model/Planner/PlanManager';
import {SettingsGroup} from '@src/Model/Planner/SettingsGroup';
import {SettingsGroups} from '@src/Model/Planner/SettingsGroups';

/** Shared by the folder header and the tabs' own "for plans inside" buttons, so both ask the same question. */
@Injectable({providedIn: 'root'})
export class FolderSettingsActions
{

	public static readonly MODE_LABELS: Record<FolderGroupMode, string> = {
		default: '作为新方案默认值',
		fixed: '对所有方案统一生效',
		pool: '共享资源池',
	};

	public static readonly MODE_HINTS: Record<FolderGroupMode, string> = {
		default: '每个方案可以修改自己的副本',
		fixed: '内部所有方案统一使用且不可单独修改',
		pool: '内部所有方案共同使用同一组资源上限',
	};

	public constructor(
		private readonly planManager: PlanManager,
		private readonly confirmDialog: ConfirmDialogService,
	)
	{
	}

	public async setGroupMode(folderId: string, group: SettingsGroup, mode: FolderGroupMode): Promise<boolean>
	{
		const folder = this.planManager.folders().find(f => f.id === folderId);
		if (!folder || folder.settings === null || this.planManager.folderGroupMode(folder, group) === mode) {
			return false;
		}
		if (mode !== 'default' && this.planManager.fixGroupsBlocker(folderId) !== null) {
			return false;
		}
		if (this.planManager.folderGroupMode(folder, group) === 'default') {
			const count = this.planManager.innerPlans(folderId).length;
			const label = SettingsGroups.labelOf(group);
			const what = mode === 'pool' ? '共享资源上限' : `${label}设置`;
			if (count > 0 && !await this.confirmDialog.ask({
				message: `将文件夹的${what}应用到“${folder.name}”内的 ${count} 个方案？这些方案各自的${label}设置将被覆盖。`,
				confirmLabel: '应用',
			})) {
				return false;
			}
		}
		this.planManager.setFolderGroupMode(folderId, group, mode);
		return true;
	}

	/** Gives the folder its own settings first when it has none: they start as a copy of what it used so far. */
	public async sharePool(folderId: string): Promise<boolean>
	{
		const folder = this.planManager.folders().find(f => f.id === folderId);
		if (!folder || this.planManager.customSettingsBlocker(folderId) !== null || this.planManager.fixGroupsBlocker(folderId) !== null) {
			return false;
		}
		const enabled = folder.settings === null;
		if (enabled) {
			this.planManager.enableFolderSettings(folderId);
		}
		const done = await this.setGroupMode(folderId, 'resources', 'pool');
		if (!done && enabled) {
			this.planManager.setFolderSettings(folderId, null);
		}
		return done;
	}

	public summary(folderId: string): string
	{
		const folder = this.planManager.folders().find(f => f.id === folderId);
		if (!folder) {
			return '';
		}
		if (folder.settings === null) {
			const parent = this.planManager.folders().find(f => f.id === folder.parentId);
			return parent ? `沿用上级文件夹“${parent.name}”的设置` : '沿用你的默认设置';
		}
		if (folder.fixedGroups.length === 0) {
			return '作为新方案的默认值';
		}
		const labels = folder.fixedGroups.map(group => group === 'resources' && folder.resourcePool ? '资源（共享资源池）' : SettingsGroups.labelOf(group));
		return `对所有方案统一生效：${labels.join('、')}`;
	}

}
