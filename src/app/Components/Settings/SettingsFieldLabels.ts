import {CalculatorTab} from '@src/Components/Planner/Panels/Calculator/CalculatorTab';
import {CalculatorTabDefinitions} from '@src/Components/Planner/Panels/Calculator/CalculatorTabDefinitions';
import {SettingsFieldLabel} from '@src/Components/Settings/SettingsFieldLabel';
import {AccountSettings} from '@src/Model/Settings/AccountSettings';
import {GraphSettings} from '@src/Model/Settings/GraphSettings';
import {NodeColors} from '@src/Model/Settings/NodeColors';
import {NumberSettings} from '@src/Model/Settings/NumberSettings';
import {MapSettings} from '@src/Model/Settings/MapSettings';
import {PlanDefaultsSettings} from '@src/Model/Settings/PlanDefaultsSettings';
import {PlannerSettings} from '@src/Model/Settings/PlannerSettings';

/** Labels the settings conflict dialog shows for each settings field. */
export class SettingsFieldLabels
{

	// Typed as Record<keyof …> on purpose: adding a settings field without a
	// label here is a compile error, so the dialog can never silently skip one.
	public static readonly NUMBERS: Record<keyof NumberSettings, SettingsFieldLabel> = {
		decimalSeparator: {label: '小数点符号', format: SettingsFieldLabels.choice({dot: '点号（1234.5）', comma: '逗号（1234,5）'})},
		itemAmountPrecision: {label: '物品数量小数位数', format: SettingsFieldLabels.decimals},
		clockSpeedPrecision: {label: '时钟速度小数位数', format: SettingsFieldLabels.decimals},
		machineCountPrecision: {label: '机器数量小数位数', format: SettingsFieldLabels.decimals},
		powerDisplay: {label: '电力显示方式', format: SettingsFieldLabels.choice({scaled: '自动换算单位（MW/GW/TW）', mw: '仅显示 MW'})},
		showFluidUnit: {label: '显示流体单位 m³', format: SettingsFieldLabels.yesNo},
	};

	public static readonly GRAPH: Record<Exclude<keyof GraphSettings, 'nodeAccentColors' | 'nodeColorsVersion'>, SettingsFieldLabel> = {
		sloopGlow: {label: '索莫晶体光晕', format: SettingsFieldLabels.yesNo},
		simplifyWhenZoomedOut: {label: '缩小时简化流程图显示', format: SettingsFieldLabels.yesNo},
		showEdgeItemIcons: {label: '连线上显示物品图标', format: SettingsFieldLabels.yesNo},
		showEdgeLabelBoxes: {label: '连线标签显示背景框', format: SettingsFieldLabels.yesNo},
		edgeColor: {label: '连线颜色', format: value => String(value)},
		edgeLabelBoxBorder: {label: '连线标签框描边', format: value => value === null ? '与连线相同' : String(value)},
		edgeLabelBoxFill: {label: '连线标签框填充色', format: value => String(value)},
		edgeWidth: {label: '连线粗细', format: value => `${value} 像素`},
		edgeArrowSize: {label: '箭头大小', format: value => `${value} 像素`},
		autoDoneConnections: {label: '节点标记完成时同步标记连线', format: SettingsFieldLabels.yesNo},
		showNodeItemIcons: {label: '节点上显示物品图标', format: SettingsFieldLabels.yesNo},
		showNodeBuildingIcons: {label: '节点上显示建筑图标', format: SettingsFieldLabels.yesNo},
		showSubplanItemIcons: {label: '子方案上显示输入/输出图标', format: SettingsFieldLabels.yesNo},
		showSloopCornerIcon: {label: '节点角落显示索莫晶体图标', format: SettingsFieldLabels.yesNo},
		machineDisplay: {
			label: '机器数量显示方式',
			format: SettingsFieldLabels.choice({
				'total-and-groups': '机器总数与分组',
				'decimal': '小数机器数量',
				'percent': '总时钟速度百分比',
				'groups-only': '仅显示机器分组',
			}),
		},
		nodeScale: {label: '节点大小', format: SettingsFieldLabels.percent},
		edgeScale: {label: '连线标签大小', format: SettingsFieldLabels.percent},
		nodeFillAmount: {label: '节点填充强度', format: SettingsFieldLabels.percent},
	};

	public static readonly PLANNER: Record<keyof PlannerSettings, SettingsFieldLabel> = {
		unmakeableItems: {
			label: '方案无法生产的物品',
			format: SettingsFieldLabels.choice({show: '全部显示', strike: '划删除线', hide: '隐藏'}),
		},
		railSize: {
			label: '操作栏按钮大小',
			format: SettingsFieldLabels.choice({tiny: '极小', small: '小', normal: '标准', large: '大', huge: '极大'}),
		},
		tabBadges: {label: '生产请求标签页显示数量角标', format: SettingsFieldLabels.yesNo},
		tabLabels: {
			label: '生产请求标签页文字',
			format: SettingsFieldLabels.choice({auto: '按宽度自动适配', icons: '仅显示图标', labels: '始终显示文字'}),
		},
		groupTabs: {label: '将不常用的生产请求标签页收进“更多”', format: SettingsFieldLabels.yesNo},
		moreTabs: {
			label: '“更多”中列出的标签页',
			format: value => (value as CalculatorTab[]).map(tab => CalculatorTabDefinitions.labelOf(tab)).join('、') || '无',
		},
		helpButtons: {label: '在设置和工具旁显示帮助按钮', format: SettingsFieldLabels.yesNo},
		modLabels: {label: '在配方、物品和建筑上显示模组标签', format: SettingsFieldLabels.yesNo},
		supporterHearts: {label: '显示赞助者分享方案的爱心标记', format: SettingsFieldLabels.yesNo},
		shareLink: {label: '分享链接发送的内容', format: SettingsFieldLabels.choice({snapshot: '快照', live: '方案本身', ask: '每次询问'})},
		keepShareWindowOpen: {label: '保持分享窗口打开', format: SettingsFieldLabels.yesNo},
	};

	public static readonly MAP: Record<keyof MapSettings, SettingsFieldLabel> = {
		coordinates: {label: '地图坐标格式', format: SettingsFieldLabels.choice({game: '游戏内坐标', engine: '引擎单位'})},
		arachnophobia: {label: '蜘蛛恐惧症模式', format: SettingsFieldLabels.yesNo},
	};

	public static readonly PLAN_DEFAULTS: Record<keyof PlanDefaultsSettings, SettingsFieldLabel> = {
		alternateRecipes: {label: '默认启用替代配方', format: SettingsFieldLabels.yesNo},
		conversionRecipes: {label: '默认启用资源转化配方', format: SettingsFieldLabels.yesNo},
		graphDirection: {label: '默认流程图方向', format: SettingsFieldLabels.choice({left: '从左到右', down: '从上到下', right: '从右到左', up: '从下到上'})},
		graphEdgeShape: {label: '默认连线形状', format: SettingsFieldLabels.choice({multisegment: '折线（带转角）', straight: '直线'})},
		graphNodeSpacing: {label: '默认节点间距'},
		graphLayerSpacing: {label: '默认层间距'},
		groupingMode: {
			label: '默认机器分组方式',
			format: SettingsFieldLabels.choice({
				'underclock-last': '降低最后一台机器的时钟',
				'overclock-last': '超频最后一台机器',
				'clock-equally': '所有机器时钟一致',
				'no-clocking': '仅使用整数台机器',
			}),
		},
	};

	public static readonly ACCOUNT: Record<keyof AccountSettings, SettingsFieldLabel> = {
		signInPrompts: {label: '登录提醒', format: SettingsFieldLabels.yesNo},
		errorReports: {label: '发送错误报告', format: SettingsFieldLabels.yesNo},
	};

	public static readonly NODE_COLORS: Record<keyof NodeColors, string> = {
		recipe: '配方节点颜色',
		generator: '发电设备颜色',
		augmenter: '外星电力增幅器颜色',
		sink: '回收器颜色',
		mine: '资源节点颜色',
		input: '输入节点颜色',
		product: '产物颜色',
		byproduct: '副产物颜色',
		subplan: '子方案颜色',
	};

	public static yesNo(value: unknown): string
	{
		return value ? '是' : '否';
	}

	public static decimals(value: unknown): string
	{
		return `${value} 位小数`;
	}

	public static percent(value: unknown): string
	{
		return `${Math.round(Number(value) * 100)}%`;
	}

	public static choice(labels: Record<string, string>): (value: unknown) => string
	{
		return value => labels[String(value)] ?? String(value);
	}

}
