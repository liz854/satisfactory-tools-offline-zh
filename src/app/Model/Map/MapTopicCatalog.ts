import {MapLayerCodec} from '@src/Model/Map/MapLayerCodec';
import {MapLayerState} from '@src/Model/Map/MapLayerState';
import {MapTopic} from '@src/Model/Map/MapTopic';

export class MapTopicCatalog
{
	public static readonly MAP_HEADING = '交互式地图';
	public static readonly MAP_DESCRIPTION = '幸福工厂（{V}）交互式地图：资源节点、油井与气井、能量蛞蝓、索莫晶体、梅瑟尔球、硬盘、植物与生物分布。';

	private static readonly COLLECTED = '导入本地游戏存档后，可标记已经收集的目标。';

	private static readonly ARTIFACTS: ReadonlyArray<string> = ['somersloop', 'mercer'];

	private static readonly NODE_RESOURCES: ReadonlyArray<[string, string, string]> = [
		['iron-ore', 'OreIron', '铁矿石'],
		['copper-ore', 'OreCopper', '铜矿石'],
		['limestone', 'Stone', '石灰石'],
		['coal', 'Coal', '煤'],
		['caterium-ore', 'OreGold', '钦金矿石'],
		['raw-quartz', 'RawQuartz', '粗石英'],
		['sulfur', 'Sulfur', '硫磺'],
		['bauxite', 'Bauxite', '铝土矿'],
		['uranium', 'OreUranium', '铀'],
		['sam', 'SAM', 'SAM物质'],
	];

	public static readonly TOPICS: ReadonlyArray<MapTopic> = [
		new MapTopic('somersloops', '索莫晶体', '索莫晶体位置', '幸福工厂（{V}）地图上的全部索莫晶体位置。' + MapTopicCatalog.COLLECTED, 'artifacts', ['somersloop']),
		new MapTopic('mercer-spheres', '梅瑟尔球', '梅瑟尔球位置', '幸福工厂（{V}）地图上的全部梅瑟尔球位置。' + MapTopicCatalog.COLLECTED, 'artifacts', ['mercer']),
		new MapTopic('power-slugs', '能量蛞蝓', '能量蛞蝓位置', '幸福工厂（{V}）地图上的蓝、黄、紫三色能量蛞蝓位置。' + MapTopicCatalog.COLLECTED, 'slugs'),
		new MapTopic('hard-drives', '硬盘', '硬盘位置', '幸福工厂（{V}）地图上全部坠毁现场硬盘的位置。' + MapTopicCatalog.COLLECTED, 'drives'),
		new MapTopic('plants', '植物', '植物位置', '幸福工厂（{V}）地图上古莓、绿石果和培根伞菌的分布。' + MapTopicCatalog.COLLECTED, 'plants'),
		new MapTopic('creatures', '生物', '生物位置', '幸福工厂（{V}）地图上各类生物的出没位置。', 'creatures'),
		...MapTopicCatalog.NODE_RESOURCES.map(([slug, key, name]) => MapTopicCatalog.resourceTopic(slug, key, name, `${name}节点`, `全部${name}节点`)),
		MapTopicCatalog.resourceTopic('crude-oil', 'LiquidOil', '原油', '原油节点与油井', '全部原油节点与油井'),
		MapTopicCatalog.resourceTopic('water', 'Water', '水', '水井', '全部水井'),
		MapTopicCatalog.resourceTopic('nitrogen-gas', 'NitrogenGas', '氮气', '氮气井', '全部氮气井'),
		MapTopicCatalog.resourceTopic('geysers', 'geyser', '间歇泉', '间歇泉位置', '全部间歇泉'),
	];

	public static collectibles(): MapTopic[]
	{
		return MapTopicCatalog.TOPICS.filter(topic => topic.layer !== 'nodes');
	}

	public static resources(): MapTopic[]
	{
		return MapTopicCatalog.TOPICS.filter(topic => topic.layer === 'nodes');
	}

	public static find(slug: string): MapTopic | null
	{
		return MapTopicCatalog.TOPICS.find(topic => topic.slug === slug) ?? null;
	}

	public static layers(topic: MapTopic): MapLayerState
	{
		let state = MapLayerState.default().withLayer('nodes', false).withLayer(topic.layer, true);
		if (topic.shownCategories !== null) {
			const shown = topic.shownCategories;
			state = state.withShown(MapTopicCatalog.layerCategories(topic).filter(category => !shown.includes(category)), false);
		}
		return state;
	}

	private static layerCategories(topic: MapTopic): ReadonlyArray<string>
	{
		if (topic.layer === 'artifacts') {
			return MapTopicCatalog.ARTIFACTS;
		}
		return MapLayerCodec.RESOURCES.flatMap(resource => MapLayerCodec.PURITIES.map(purity => `${resource}.${purity}`));
	}

	private static resourceTopic(slug: string, key: string, label: string, heading: string, subject: string): MapTopic
	{
		return new MapTopic(
			slug,
			label,
			heading,
			`幸福工厂（{V}）交互式地图上的${subject}及纯度分布。`,
			'nodes',
			MapLayerCodec.PURITIES.map(purity => `${key}.${purity}`),
		);
	}
}
