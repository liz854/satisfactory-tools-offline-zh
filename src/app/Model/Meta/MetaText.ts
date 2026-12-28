/** Mirrors tools-api app/Model/Services/Meta/MetaText.php: keep them in sync. Code points are counted, not UTF-16 units, to match PHP mb_ functions. */
export class MetaText
{

	public static readonly SITE_NAME = '幸福工厂工具';
	public static readonly TITLE_SUFFIX = ' - ' + MetaText.SITE_NAME;
	public static readonly HOME_TITLE = MetaText.SITE_NAME + ' - 生产计算器与规划器（离线版）';
	public static readonly DESCRIPTION_MAX_LENGTH = 200;

	public static readonly DEFAULT_DESCRIPTION = '幸福工厂（Satisfactory）离线生产计算器与规划器：计算生产链所需的机器、配方与资源，内置图鉴与交互式地图。所有数据与方案均保存在本地，无需联网。';

	/** Tag-like markup only (`<b>`, `</color>`, `<img src=…/>`), so a bare "<" in text survives. */
	private static readonly TAG_PATTERN = /<\/?[A-Za-z][^<>]*>/gu;

	public static title(title: string): string
	{
		const collapsed = MetaText.collapse(title);
		return collapsed === '' ? MetaText.SITE_NAME : collapsed + MetaText.TITLE_SUFFIX;
	}

	public static description(text: string): string
	{
		// Repeated until nothing matches: removing "<b>" from "<a<b>>" leaves a new tag "<a >", and one pass would leave it for the next call.
		let stripped = text;
		for (let previous = ''; previous !== stripped;) {
			previous = stripped;
			stripped = stripped.replace(MetaText.TAG_PATTERN, ' ');
		}
		const collapsed = MetaText.collapse(stripped);
		const characters = Array.from(collapsed);
		if (characters.length <= MetaText.DESCRIPTION_MAX_LENGTH) {
			return collapsed;
		}

		let cut = characters.slice(0, MetaText.DESCRIPTION_MAX_LENGTH - 1).join('');
		const space = cut.lastIndexOf(' ');
		// A single overlong word is cut mid-word rather than dropped whole.
		if (space > 0) {
			cut = cut.slice(0, space);
		}
		return cut.replace(/[\s,.;:–-]+$/u, '') + '…';
	}

	private static collapse(text: string): string
	{
		return text.replace(/\s+/gu, ' ').trim();
	}

}
