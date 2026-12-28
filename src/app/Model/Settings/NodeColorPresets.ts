import {NodeColorPreset} from '@src/Model/Settings/NodeColorPreset';
import {SettingsDefaults} from '@src/Model/Settings/SettingsDefaults';

export class NodeColorPresets
{

	public static readonly ALL: readonly NodeColorPreset[] = [
		{
			id: 'old-tools',
			label: '经典配色',
			description: '旧版 Satisfactory Tools 的实色节点配色，略微加深以便看清文字。',
			colors: SettingsDefaults.SETTINGS.graph.nodeAccentColors,
			fillStrength: SettingsDefaults.SETTINGS.graph.nodeFillAmount,
		},
		{
			id: 'new-tools',
			label: '新版浅色',
			description: '新版工具最初使用的较浅节点配色。',
			colors: SettingsDefaults.NEW_TOOLS_NODE_COLORS,
			fillStrength: SettingsDefaults.NEW_TOOLS_NODE_FILL,
		},
		{
			id: 'beta',
			label: '测试版深色',
			description: '新版工具测试期间的深色节点配色。',
			colors: SettingsDefaults.NEW_TOOLS_NODE_COLORS,
			fillStrength: 0.2,
		},
		{
			id: 'colour-blind',
			label: '色盲友好',
			description: 'Okabe-Ito 配色，常见色觉障碍下也易于区分。',
			colors: {
				recipe: '#56b4e9',
				generator: '#f0e442',
				augmenter: '#e69f00',
				sink: '#d55e00',
				mine: '#009e73',
				input: '#0072b2',
				product: '#ffffff',
				byproduct: '#cc79a7',
				subplan: '#bbbbbb',
			},
			fillStrength: SettingsDefaults.NEW_TOOLS_NODE_FILL,
		},
		{
			id: 'high-contrast',
			label: '高对比度',
			description: '鲜艳明亮、易于区分的配色。',
			colors: {
				recipe: '#00b0ff',
				generator: '#ffea00',
				augmenter: '#d500f9',
				sink: '#ff1744',
				mine: '#00e676',
				input: '#18ffff',
				product: '#ff9100',
				byproduct: '#f06292',
				subplan: '#ffffff',
			},
			fillStrength: SettingsDefaults.NEW_TOOLS_NODE_FILL,
		},
	];

}
