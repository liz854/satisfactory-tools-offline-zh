import {MapTopic} from '@src/Model/Map/MapTopic';
import {MapTopicCatalog} from '@src/Model/Map/MapTopicCatalog';

/** Which map topic page shows where an item comes from. */
export class CodexMapTopics
{

	private static readonly BY_ITEM: Record<string, string> = {
		Desc_OreIron_C: 'iron-ore',
		Desc_OreCopper_C: 'copper-ore',
		Desc_Stone_C: 'limestone',
		Desc_Coal_C: 'coal',
		Desc_OreGold_C: 'caterium-ore',
		Desc_RawQuartz_C: 'raw-quartz',
		Desc_Sulfur_C: 'sulfur',
		Desc_OreBauxite_C: 'bauxite',
		Desc_OreUranium_C: 'uranium',
		Desc_SAM_C: 'sam',
		Desc_LiquidOil_C: 'crude-oil',
		Desc_Water_C: 'water',
		Desc_NitrogenGas_C: 'nitrogen-gas',
		Desc_WAT1_C: 'somersloops',
		Desc_WAT2_C: 'mercer-spheres',
		Desc_Crystal_C: 'power-slugs',
		Desc_Crystal_mk2_C: 'power-slugs',
		Desc_Crystal_mk3_C: 'power-slugs',
		Desc_Berry_C: 'plants',
		Desc_Nut_C: 'plants',
		Desc_Shroom_C: 'plants',
		Desc_HogParts_C: 'creatures',
		Desc_SpitterParts_C: 'creatures',
		Desc_StingerParts_C: 'creatures',
		Desc_HatcherParts_C: 'creatures',
	};

	/** Link texts; resource topics read "Show all Bauxite nodes on the map". */
	private static readonly TEXTS: Record<string, string> = {
		'somersloops': '在地图上查看全部索莫晶体',
		'mercer-spheres': '在地图上查看全部梅瑟尔球',
		'power-slugs': '在地图上查看全部能量蛞蝓',
		'hard-drives': '在地图上查看全部含硬盘的坠毁现场',
		'plants': '在地图上查看全部植物',
		'creatures': '在地图上查看生物分布',
	};

	public static forItem(className: string): MapTopic | null
	{
		const slug = CodexMapTopics.BY_ITEM[className];
		return slug === undefined ? null : MapTopicCatalog.find(slug);
	}

	public static hardDrives(): MapTopic | null
	{
		return MapTopicCatalog.find('hard-drives');
	}

	public static linkText(topic: MapTopic): string
	{
		return CodexMapTopics.TEXTS[topic.slug] ?? `在地图上查看：${topic.heading}`;
	}

}
