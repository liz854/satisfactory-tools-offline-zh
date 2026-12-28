import {CollectibleKind} from '@src/Model/Map/CollectibleKind';

export class CollectibleCatalog
{

	public static readonly AGGRESSIVE_COLOR = '#e0523f';
	public static readonly HARMLESS_COLOR = '#4fc46b';

	public static readonly CATEGORY_ORDER: ReadonlyArray<string> = [
		'slug-blue', 'slug-yellow', 'slug-purple', 'somersloop', 'mercer', 'berry', 'nut', 'mushroom',
		'hog', 'spitter', 'stinger', 'crab', 'creature-other', 'beetle', 'bird', 'doggo', 'giraffe',
	];

	public static readonly SECTION_ORDER: ReadonlyArray<string> = ['', 'Aggressive', 'Harmless'];

	private static readonly PICKUPS: Record<string, CollectibleKind> = {
		BP_Crystal_C: new CollectibleKind('slugs', 'slug-blue', '', '蓝色蛞蝓', 'Desc_Crystal_C', null, null, '蓝色能量蛞蝓', '能量蛞蝓', '#4aa3ff'),
		BP_Crystal_mk2_C: new CollectibleKind('slugs', 'slug-yellow', '', '黄色蛞蝓', 'Desc_Crystal_mk2_C', null, null, '黄色能量蛞蝓', '能量蛞蝓', '#ffd23f'),
		BP_Crystal_mk3_C: new CollectibleKind('slugs', 'slug-purple', '', '紫色蛞蝓', 'Desc_Crystal_mk3_C', null, null, '紫色能量蛞蝓', '能量蛞蝓', '#b05cff'),
		BP_WAT1_C: new CollectibleKind('artifacts', 'somersloop', '', '索莫晶体', 'Desc_WAT1_C', null, null, '索莫晶体', '外星遗物', '#ff4d4d'),
		BP_WAT2_C: new CollectibleKind('artifacts', 'mercer', '', '梅瑟尔球', 'Desc_WAT2_C', null, null, '梅瑟尔球', '外星遗物', '#ff6ad5'),
		BP_BerryBush_C: new CollectibleKind('plants', 'berry', '', '古莓', 'Desc_Berry_C', null, null, '古莓', '植物', '#e8457a'),
		BP_NutBush_C: new CollectibleKind('plants', 'nut', '', '绿石果', 'Desc_Nut_C', null, null, '绿石果', '植物', '#c08a5a'),
		BP_Shroom_01_C: new CollectibleKind('plants', 'mushroom', '', '培根伞菌', 'Desc_Shroom_C', null, null, '培根伞菌', '植物', '#a4d65e'),
		FGItemPickup_Spawnable: new CollectibleKind('items', null, '', '', null, 'item', null, '地面掉落物', '地面掉落物', '#d9d9d9'),
	};

	private static readonly DROP_POD = new CollectibleKind('drives', null, '', '', null, 'hardDrive', null, '坠毁现场', '硬盘与战利品', '#f2a03d');

	// [section, category label] per category; the in-game names are in string tables the extractor cannot read.
	private static readonly CREATURE_CATEGORIES: Record<string, [string, string]> = {
		'hog': ['Aggressive', '野猪'],
		'spitter': ['Aggressive', '喷吐怪'],
		'stinger': ['Aggressive', '刺针怪'],
		'crab': ['Aggressive', '飞蟹孵化怪'],
		'creature-other': ['Aggressive', '其他生物'],
		'beetle': ['Harmless', '甲虫'],
		'bird': ['Harmless', '陆行鸟'],
		'doggo': ['Harmless', '蜥蜴多哥'],
		'giraffe': ['Harmless', '太空长颈鹿'],
	};

	private static readonly CREATURES: Record<string, [string, string]> = {
		Char_Hog_C: ['hog', '绒毛尾野猪'],
		Char_AlphaHog_C: ['hog', '头领野猪'],
		Char_CliffHog_C: ['hog', '悬崖野猪'],
		Char_NuclearHog_C: ['hog', '辐射野猪'],
		Char_SpitterForestSmall_C: ['spitter', '电浆喷吐怪'],
		Char_SpitterForestAlpha_C: ['spitter', '头领电浆喷吐怪'],
		Char_SpitterForestRedSmall_C: ['spitter', '红色电浆喷吐怪'],
		Char_SpitterForestRedAlpha_C: ['spitter', '头领红色电浆喷吐怪'],
		Char_SpitterDesertSmall_C: ['spitter', '沙漠电浆喷吐怪'],
		Char_SpitterDesertAlpha_C: ['spitter', '头领沙漠电浆喷吐怪'],
		Char_SpitterAquaticSmall_C: ['spitter', '水生电浆喷吐怪'],
		Char_SpitterAquaticAlpha_C: ['spitter', '头领水生电浆喷吐怪'],
		Char_Stinger_Child_C: ['stinger', '小型刺针怪'],
		Char_Stinger_C: ['stinger', '刺针怪'],
		Char_EliteStinger_C: ['stinger', '精英刺针怪'],
		Char_CrabHatcher_C: ['crab', '飞蟹孵化怪'],
		Char_BigCrabHatcher_C: ['crab', '大型飞蟹孵化怪'],
		Char_Beetle_C: ['beetle', '甲虫'],
		Char_NonFlyingBird_C: ['bird', '陆行鸟'],
		Char_SpaceRabbit_C: ['doggo', '蜥蜴多哥'],
		Char_SpaceGiraffe_C: ['giraffe', '太空长颈鹿'],
	};

	public pickup(className: string): CollectibleKind | null
	{
		return CollectibleCatalog.PICKUPS[className] ?? null;
	}

	public dropPod(): CollectibleKind
	{
		return CollectibleCatalog.DROP_POD;
	}

	public creature(className: string | undefined): CollectibleKind
	{
		const known = className === undefined ? undefined : CollectibleCatalog.CREATURES[className];
		const category = known?.[0] ?? 'creature-other';
		const [section, categoryLabel] = CollectibleCatalog.CREATURE_CATEGORIES[category];
		const aggressive = section === 'Aggressive';
		const label = known?.[1] ?? (className ?? 'Creature').replace(/^Char_/, '').replace(/_C$/, '').replace(/_/g, ' ');
		return new CollectibleKind(
			'creatures', category, section, categoryLabel, null, className ?? null, aggressive ? 'hostile' : 'friendly',
			label, aggressive ? '攻击性生物出没点' : '温和生物出没点', aggressive ? CollectibleCatalog.AGGRESSIVE_COLOR : CollectibleCatalog.HARMLESS_COLOR,
		);
	}

}
