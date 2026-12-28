import {faBolt, faGaugeHigh, faIndustry, faListCheck, faMountain, faRecycle, faRightFromBracket, faRightToBracket, faScroll, faSliders, faWandMagicSparkles} from '@fortawesome/free-solid-svg-icons';
import {CalculatorTab} from '@src/Components/Planner/Panels/Calculator/CalculatorTab';
import {CalculatorTabDefinition} from '@src/Components/Planner/Panels/Calculator/CalculatorTabDefinition';

/** Shared by the tab strip, the planner's hotkeys and the Settings page, which lets the user pick the tabs listed under More. In tab order, which is also the order of the keys on the number row. */
export class CalculatorTabDefinitions
{

	public static readonly ALL: readonly CalculatorTabDefinition[] = [
		{id: 'request', label: '生产目标', icon: faListCheck, hotkey: 'calculator.request', helpTopic: 'request.production'},
		{id: 'resources', label: '资源', icon: faMountain, hotkey: 'calculator.resources', helpTopic: 'request.resources'},
		{id: 'recipes', label: '配方', icon: faScroll, hotkey: 'calculator.recipes', helpTopic: 'request.recipes'},
		{id: 'machines', label: '机器', icon: faIndustry, hotkey: 'calculator.machines', helpTopic: 'request.machines'},
		{id: 'input', label: '输入', icon: faRightToBracket, hotkey: 'calculator.input', helpTopic: 'request.input'},
		{id: 'byproducts', label: '副产物', icon: faRightFromBracket, hotkey: 'calculator.byproducts', helpTopic: 'request.byproducts'},
		{id: 'power', label: '发电设备', icon: faBolt, hotkey: 'calculator.power', helpTopic: 'request.power'},
		{id: 'sink', label: '回收器', icon: faRecycle, hotkey: 'calculator.sink', helpTopic: 'request.sink'},
		{id: 'sloops', label: '索莫晶体', icon: faWandMagicSparkles, hotkey: 'calculator.sloops', helpTopic: 'request.sloops'},
		{id: 'overclocking', label: '超频', icon: faGaugeHigh, hotkey: 'calculator.overclocking', helpTopic: 'request.overclocking'},
		{id: 'optimisation', label: '优化', icon: faSliders, hotkey: 'calculator.optimisation', helpTopic: 'request.optimisation'},
	];

	public static readonly DEFAULT_MORE: readonly CalculatorTab[] = ['machines', 'byproducts', 'sink', 'sloops', 'overclocking', 'optimisation'];

	public static labelOf(tab: CalculatorTab): string
	{
		return CalculatorTabDefinitions.ALL.find(definition => definition.id === tab)?.label ?? tab;
	}

}
