import {CalculationModeOption} from '@src/Components/Planner/Panels/Calculator/CalculationModeOption';

export class CalculationModeOptions
{

	public static readonly ALL: readonly CalculationModeOption[] = [
		{mode: 'automatic', label: '自动', description: '每次修改后自动重新计算'},
		{mode: 'manual-fresh', label: '手动（替换）', description: '替换当前流程图'},
		{mode: 'manual-upgrade', label: '手动（合并）', description: '添加到当前流程图，相同节点会合并。'},
		{mode: 'manual-append', label: '手动（新增）', description: '在现有流程图旁新增计算结果，不合并节点。'},
	];

}
