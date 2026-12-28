import {DesktopBridge} from '@src/Model/Desktop/DesktopBridge';
import {HotkeyAction} from '@src/Model/Hotkeys/HotkeyAction';
import {HotkeyDefinition} from '@src/Model/Hotkeys/HotkeyDefinition';
import {HotkeyGroup} from '@src/Model/Hotkeys/HotkeyGroup';

/** Keys are unique across the whole list on purpose, so the same key never does two things depending on focus. */
export class HotkeyCatalog
{

	public static readonly DEFINITIONS: HotkeyDefinition[] = [
		{action: 'graph.addNode', group: 'graph', label: '添加节点', hint: '在画布中央打开添加窗口。', default: {key: 'a'}},
		{action: 'graph.createSubplan', group: 'graph', label: '新建空白子方案', default: {key: 'a', shift: true}},
		{action: 'graph.inspectNode', group: 'graph', label: '查看节点或连线详情', default: {key: 'i'}},
		{action: 'graph.openSubplan', group: 'graph', label: '打开子方案', default: {key: 'o'}},
		{action: 'graph.convertToSubplan', group: 'graph', label: '将所选内容转为子方案', default: {key: 'g'}},
		{action: 'graph.unpackSubplan', group: 'graph', label: '拆分子方案', hint: '把子方案中的节点移入当前方案并删除子方案。', default: {key: 'g', shift: true}},
		{action: 'graph.toggleLock', group: 'graph', label: '锁定或解锁节点', default: {key: 'l'}},
		{action: 'graph.toggleDone', group: 'graph', label: '标记完成或未完成', default: {key: 'Enter'}},
		{action: 'graph.deleteNode', group: 'graph', label: '删除节点或连线', default: {key: 'Delete'}},
		{action: 'graph.splitByInputs', group: 'graph', label: '按输入拆分节点', default: null},
		{action: 'graph.splitByOutputs', group: 'graph', label: '按输出拆分节点', default: null},
		{action: 'graph.splitByBoth', group: 'graph', label: '按输入和输出拆分节点', default: null},
		{action: 'graph.mergeNodes', group: 'graph', label: '合并节点', hint: '将所选配方或物品相同的节点合并为一个。', default: null},
		{action: 'graph.shrinkToConnections', group: 'graph', label: '收缩到已连接部分', default: null},
		{action: 'graph.growToConnections', group: 'graph', label: '扩展到全部连接节点', default: null},
		{action: 'graph.disableItem', group: 'graph', label: '禁用节点的配方或物品', hint: '取决于节点类型：配方、燃料、副产物或资源。', default: null},
		{action: 'graph.disableMachine', group: 'graph', label: '禁用节点的机器', hint: '取决于节点类型：生产机器或发电设备。', default: null},
		{action: 'graph.removeItem', group: 'graph', label: '从生产目标中移除产物或输入', default: null},
		{action: 'graph.convertNodeType', group: 'graph', label: '转换节点类型', hint: '资源与输入互转，副产物与产物互转。', default: null},
		{action: 'graph.findNode', group: 'graph', label: '查找节点', hint: '再次按跳转到下一个匹配项。', keywords: 'search', default: {key: 'f', ctrl: true}},
		{action: 'graph.selectAll', group: 'graph', label: '全选节点', default: {key: 'a', ctrl: true}},

		{action: 'planner.calculate', group: 'planner', label: '计算方案', default: {key: 'Enter', ctrl: true}},
		{action: 'planner.rearrange', group: 'planner', label: '重新排列流程图', default: {key: 'r'}},
		{action: 'planner.undo', group: 'planner', label: '撤销', default: {key: 'z', ctrl: true}},
		{action: 'planner.redo', group: 'planner', label: '重做', default: {key: 'z', ctrl: true, shift: true}},
		{action: 'planner.redoAlt', group: 'planner', label: '重做（备用按键）', default: HotkeyCatalog.isMac() ? null : {key: 'y', ctrl: true}},
		{action: 'planner.cancel', group: 'planner', label: '取消计算', hint: '计算过程中按 Esc 也可取消。', default: null},
		{action: 'planner.zoomIn', group: 'planner', label: '放大', default: {key: '+', ctrl: true}},
		{action: 'planner.zoomOut', group: 'planner', label: '缩小', default: {key: '-', ctrl: true}},
		{action: 'planner.zoomFit', group: 'planner', label: '缩放至适应屏幕', default: {key: 'f'}},
		{action: 'planner.export', group: 'planner', label: '将流程图导出为图片', default: {key: 'e'}},
		{action: 'planner.lockLayout', group: 'planner', label: '冻结或解冻布局', default: {key: 'l', shift: true}},

		{action: 'calculator.request', group: 'calculator', label: '生产目标', keywords: 'output request production', default: {key: '1'}},
		{action: 'calculator.resources', group: 'calculator', label: '资源', default: {key: '2'}},
		{action: 'calculator.recipes', group: 'calculator', label: '配方', default: {key: '3'}},
		{action: 'calculator.machines', group: 'calculator', label: '机器', default: {key: '4'}},
		{action: 'calculator.input', group: 'calculator', label: '输入', default: {key: '5'}},
		{action: 'calculator.byproducts', group: 'calculator', label: '副产物', default: {key: '6'}},
		{action: 'calculator.power', group: 'calculator', label: '发电设备', keywords: 'power fuel', default: {key: '7'}},
		{action: 'calculator.sink', group: 'calculator', label: '回收器', default: {key: '8'}},
		{action: 'calculator.sloops', group: 'calculator', label: '索莫晶体', default: {key: '9'}},
		{action: 'calculator.overclocking', group: 'calculator', label: '超频', default: {key: '0'}},
		{action: 'calculator.optimisation', group: 'calculator', label: '优化', default: {key: '-'}},

		{action: 'panel.plans', group: 'panels', label: '方案面板', default: {key: '1', alt: true}},
		{action: 'panel.calculator', group: 'panels', label: '生产请求面板', default: {key: '2', alt: true}},
		{action: 'panel.overview', group: 'panels', label: '计算结果面板', default: {key: '3', alt: true}},
		{action: 'panel.inspector', group: 'panels', label: '检查器面板', default: {key: '4', alt: true}},
		{action: 'panel.power', group: 'panels', label: '结果：电力', default: {key: '5', alt: true}},
		{action: 'panel.items', group: 'panels', label: '结果：物品', default: {key: '6', alt: true}},
		{action: 'panel.buildCost', group: 'panels', label: '结果：建造成本', default: {key: '7', alt: true}},
		{action: 'panel.plannerSettings', group: 'panels', label: '布局选项（排列 ▾）', default: {key: '8', alt: true}},
		{action: 'panel.codex', group: 'panels', label: '图鉴面板', default: {key: '9', alt: true}},
		{action: 'panel.help', group: 'panels', label: '帮助面板', default: {key: '0', alt: true}},
		{action: 'panel.map', group: 'panels', label: '地图面板', default: {key: 'm', ctrl: true}},

		{action: 'plans.newPlan', group: 'plans', label: '新建方案', default: DesktopBridge.detected() ? {key: 'n', ctrl: true} : {key: 'n'}},
		{action: 'plans.newFolder', group: 'plans', label: '新建文件夹', default: DesktopBridge.detected() ? {key: 'n', ctrl: true, shift: true} : {key: 'n', shift: true}},
		{action: 'plans.rename', group: 'plans', label: '重命名当前方案或文件夹', default: {key: 'F2'}},
		{action: 'plans.clone', group: 'plans', label: '克隆当前方案或文件夹', default: {key: 'd', ctrl: true}},
		{action: 'plans.delete', group: 'plans', label: '删除当前方案或文件夹', default: {key: 'Delete', ctrl: true}},
		{action: 'plans.pickPlanIcon', group: 'plans', label: '为当前方案选择图标', default: null},
		{action: 'plans.resetPlanIcon', group: 'plans', label: '重置当前方案图标', default: null},
		{action: 'plans.importFile', group: 'plans', label: '从文件导入方案', default: {key: 'o', ctrl: true}},
		{action: 'plans.exportFile', group: 'plans', label: '将当前方案或文件夹导出到文件', hint: '未打开方案或文件夹时，将导出全部方案。', default: {key: 'e', ctrl: true}},
		{action: 'plans.importOldTools', group: 'plans', label: '从旧版 Satisfactory Tools 导入', default: {key: 'i', alt: true}},

		{action: 'app.search', group: 'app', label: '全局搜索', hint: '也能找到页面、设置和操作。', keywords: 'command palette find', default: {key: 'k', ctrl: true}},
		{action: 'app.searchSlash', group: 'app', label: '全局搜索（备用按键）', default: {key: '/'}},
		{action: 'app.searchAlt', group: 'app', label: '全局搜索（第三按键）', default: {key: 'q', ctrl: true}},
		{action: 'app.shortcuts', group: 'app', label: '显示键盘快捷键', keywords: 'hotkeys keys cheat sheet', default: {key: '?'}},
		{action: 'app.settings', group: 'app', label: '打开设置', default: {key: ',', ctrl: true}},
		{action: 'app.home', group: 'app', label: '返回首页', default: null},
		{action: 'app.back', group: 'app', label: '返回上一页', hint: '与页面上的返回链接一致，例如“返回规划器”。', default: {key: 'Escape'}},
	];

	private static isMac(): boolean
	{
		return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
	}

	public static readonly GROUPS: {group: HotkeyGroup; label: string; description: string}[] = [
		{group: 'graph', label: '画布操作', description: '对选中的节点执行操作。'},
		{group: 'planner', label: '方案与画布', description: '计算、撤销与画布视图操作。'},
		{group: 'calculator', label: '生产请求', description: '切换到生产请求面板的对应标签页。'},
		{group: 'panels', label: '面板', description: '打开面板；若已在最前则关闭它。'},
		{group: 'plans', label: '方案管理', description: '对当前打开的方案及其文件夹执行操作。'},
		{group: 'app', label: '全局', description: '在所有页面都可使用。'},
	];

	private static byAction: Map<HotkeyAction, HotkeyDefinition> | null = null;

	public static definition(action: HotkeyAction): HotkeyDefinition | null
	{
		if (HotkeyCatalog.byAction === null) {
			HotkeyCatalog.byAction = new Map(HotkeyCatalog.DEFINITIONS.map(definition => [definition.action, definition]));
		}
		return HotkeyCatalog.byAction.get(action) ?? null;
	}

	public static definitionsOf(group: HotkeyGroup): HotkeyDefinition[]
	{
		return HotkeyCatalog.DEFINITIONS.filter(definition => definition.group === group);
	}

	/** The action's name for lists that only have its id. */
	public static label(action: string): string | null
	{
		return HotkeyCatalog.definition(action as HotkeyAction)?.label ?? null;
	}

}
