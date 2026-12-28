import {faBook, faChartPie, faCircleQuestion, faCrosshairs, faFolderTree, faListCheck, faMap} from '@fortawesome/free-solid-svg-icons';
import {PanelDefinition} from '@src/Components/Planner/Panel/PanelDefinition';
import {CalculatorComponent} from '@src/Components/Planner/Panels/Calculator/CalculatorComponent';
import {PlannerCodexComponent} from '@src/Components/Planner/Panels/Codex/PlannerCodexComponent';
import {PlannerHelpComponent} from '@src/Components/Planner/Panels/Help/PlannerHelpComponent';
import {PlannerInspectorComponent} from '@src/Components/Planner/Panels/Inspector/PlannerInspectorComponent';
import {PlannerMapComponent} from '@src/Components/Planner/Panels/Map/PlannerMapComponent';
import {PlannerResultsComponent} from '@src/Components/Planner/Panels/Results/PlannerResultsComponent';
import {PlannerPlansComponent} from '@src/Components/Planner/Panels/Plans/PlannerPlansComponent';

/** Every panel the planner offers, in rail order. */
export class PlannerPanelCatalog
{

	/** Still "overview", the id it had before Power, Items and Build cost moved in, so saved layouts keep its place. */
	public static readonly RESULTS = 'overview';

	/** The former "Plan layout" panel, now the Rearrange ▾ options in the Production request panel. */
	public static readonly LAYOUT_OPTIONS = 'settings';

	public static readonly PANELS: readonly PanelDefinition[] = [
		{
			id: 'plans',
			helpTopic: 'panel.plans',
			hotkey: 'panel.plans',
			label: '方案',
			icon: faFolderTree,
			component: PlannerPlansComponent,
			defaultSide: 'left',
			openByDefault: true,
		},
		{
			id: 'calculator',
			helpTopic: 'panel.calculator',
			hotkey: 'panel.calculator',
			label: '生产请求',
			icon: faListCheck,
			component: CalculatorComponent,
			defaultSide: 'top',
			openByDefault: true,
		},
		{
			id: PlannerPanelCatalog.RESULTS,
			helpTopic: 'panel.overview',
			hotkey: 'panel.overview',
			label: '计算结果',
			icon: faChartPie,
			component: PlannerResultsComponent,
			defaultSide: 'right',
		},
		{
			id: 'inspector',
			helpTopic: 'panel.inspector',
			hotkey: 'panel.inspector',
			label: '检查器',
			icon: faCrosshairs,
			component: PlannerInspectorComponent,
			defaultSide: 'right',
		},
		{
			id: 'codex',
			helpTopic: 'panel.codex',
			hotkey: 'panel.codex',
			label: '图鉴',
			icon: faBook,
			component: PlannerCodexComponent,
			defaultSide: 'right',
			defaultFloatWidth: 500,
			defaultFloatHeight: 400,
		},
		{
			id: 'help',
			helpTopic: 'panel.help',
			hotkey: 'panel.help',
			label: '帮助',
			icon: faCircleQuestion,
			component: PlannerHelpComponent,
			defaultSide: 'right',
			defaultFloatWidth: 500,
			defaultFloatHeight: 400,
		},
		{
			id: 'map',
			helpTopic: 'panel.map',
			hotkey: 'panel.map',
			label: '地图',
			icon: faMap,
			component: PlannerMapComponent,
			defaultSide: 'right',
			defaultFloating: true,
			defaultFloatWidth: 640,
			defaultFloatHeight: 480,
		},
	];

}
