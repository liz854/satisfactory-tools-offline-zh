export class Plural
{

	private static readonly NOUN_ZH: Record<string, string> = {
		'plan': '个方案',
		'plans': '个方案',
		'selected plan': '个已选方案',
		'subplan': '个子方案',
		'subplans': '个子方案',
		'item': '个物品',
		'items': '个物品',
		'folder': '个文件夹',
		'folders': '个文件夹',
		'subfolder': '个子文件夹',
		'game version': '个游戏版本',
		'mod': '个模组',
		'mods': '个模组',
		'version': '个版本',
		'versions': '个版本',
		'recipe': '个配方',
		'recipes': '个配方',
		'machine': '台机器',
		'machines': '台机器',
		'building': '个建筑',
		'buildings': '个建筑',
		'raw resource': '种原材料',
		'power shard': '个能量碎片',
		'line': '行',
		'lines': '行',
		'change': '处更改',
		'changes': '处更改',
		'note': '条提示',
		'notes': '条提示',
		'node': '个节点',
		'nodes': '个节点',
		'unknown entry': '项未知内容',
		'unknown entries': '项未知内容',
		'connection': '条连接',
		'connections': '条连接',
		'problem': '个问题',
		'problems': '个问题',
		'topic': '个主题',
		'topics': '个主题',
		'input': '项输入',
		'inputs': '项输入',
		'share': '个分享',
		'somersloop': '颗索莫晶体',
		'Converter recipe': '个转化站配方',
	};

	public static count(n: number, singular: string, plural?: string): string
	{
		const zh = Plural.NOUN_ZH[singular] ?? (plural !== undefined ? Plural.NOUN_ZH[plural] : undefined);
		if (zh !== undefined) {
			return `${n} ${zh}`;
		}
		return `${n} ${Plural.word(n, singular, plural)}`;
	}

	public static word(n: number, singular: string, plural?: string): string
	{
		if (Plural.NOUN_ZH[singular] !== undefined && singular !== 'loses its') {
			return Plural.NOUN_ZH[singular];
		}
		if (/[\u4e00-\u9fff]/.test(singular)) {
			return singular;
		}
		return n === 1 ? singular : plural ?? `${singular}s`;
	}

}
