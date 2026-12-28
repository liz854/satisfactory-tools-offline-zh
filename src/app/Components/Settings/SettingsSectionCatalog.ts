import {faDiagramProject, faFileCirclePlus, faHashtag, faHeart, faKeyboard, faMap, faTableColumns, faDesktop} from '@fortawesome/free-solid-svg-icons';
import {SettingsSection} from '@src/Components/Settings/SettingsSection';
import {SettingsCategory} from '@src/Model/Settings/SettingsCategory';

export class SettingsSectionCatalog
{

	public static readonly SECTIONS: readonly SettingsSection[] = [
		{id: 'planner', label: '规划器', icon: faTableColumns},
		{id: 'graph', label: '流程图', icon: faDiagramProject},
		{id: 'plan-defaults', label: '方案默认值', icon: faFileCirclePlus},
		{id: 'numbers', label: '数字格式', icon: faHashtag},
		{id: 'map', label: '地图', icon: faMap},
		{id: 'hotkeys', label: '快捷键', icon: faKeyboard},
	];

	public static readonly DESKTOP: SettingsSection = {id: 'desktop', label: '桌面应用', icon: faDesktop};

	public static readonly SUPPORTER: SettingsSection = {id: 'supporter', label: '赞助者', icon: faHeart};

	public static readonly CATEGORY_SECTIONS: Readonly<Record<SettingsCategory, string>> = {
		numbers: 'numbers',
		graph: 'graph',
		planner: 'planner',
		map: 'map',
		planDefaults: 'plan-defaults',
		account: 'planner',
		hotkeys: 'hotkeys',
	};

	public static labelOf(id: string): string
	{
		return [...SettingsSectionCatalog.SECTIONS, SettingsSectionCatalog.DESKTOP, SettingsSectionCatalog.SUPPORTER]
			.find(section => section.id === id)?.label ?? id;
	}

}
