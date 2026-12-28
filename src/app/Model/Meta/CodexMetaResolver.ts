import {Injectable} from '@angular/core';
import {IconUrlService} from '@src/Model/Data/IconUrlService';
import {VersionManager} from '@src/Model/Data/VersionManager';
import {ItemAmount} from '@src/Model/Data/Entities/Parts/ItemAmount';
import {Recipe} from '@src/Model/Data/Entities/Recipe';
import {PageMeta} from '@src/Model/Meta/PageMeta';

/** Mirrors the API MetaResolver::codex() and VersionMetaIndex: keep them in sync. */
@Injectable({providedIn: 'root'})
export class CodexMetaResolver
{

	/** Section → [title, plural noun, singular label for an entity without a description]. */
	private static readonly SECTIONS: Record<string, [string, string, string]> = {
		items: ['物品', '物品', '物品'],
		recipes: ['配方', '配方', '配方'],
		buildings: ['建筑', '建筑', '建筑'],
		schematics: ['图纸', '图纸', '图纸'],
	};

	public constructor(
		private readonly versionManager: VersionManager,
		private readonly iconUrls: IconUrlService,
	)
	{
	}

	public resolve(path: string): PageMeta | null
	{
		const version = this.versionManager.activeVersion()?.name ?? '';
		const [sectionKey, className] = path.split('/').filter(segment => segment !== '');
		if (sectionKey === undefined) {
			return {
				title: `图鉴（${version}）`,
				description: `可检索的幸福工厂（${version}）物品、配方、建筑与图纸图鉴。`,
			};
		}

		const section = CodexMetaResolver.SECTIONS[sectionKey];
		if (section === undefined) {
			return null;
		}
		const [sectionTitle, sectionNoun, entityLabel] = section;
		if (className === undefined) {
			return {title: `${sectionTitle} - 图鉴（${version}）`, description: `幸福工厂（${version}）的全部${sectionNoun}。`};
		}

		const data = this.versionManager.activeVersionData();
		if (data === null) {
			return null;
		}
		if (sectionKey === 'recipes') {
			const recipe = data.searchRecipeByClassName(className);
			if (!recipe) {
				return null;
			}
			return {
				title: `${recipe.name}（配方）`,
				description: (recipe.alternate ? '替代配方：' : '') + this.recipeSummary(recipe),
				image: this.iconUrls.url(recipe.products[0]?.item?.icon, 256),
			};
		}

		const entity = sectionKey === 'items'
			? data.searchItemByClassName(className)
			: sectionKey === 'buildings' ? data.searchBuildingByClassName(className) : data.searchSchematicByClassName(className);
		if (!entity) {
			return null;
		}
		return {
			title: entity.name,
			description: entity.description.trim() !== '' ? entity.description : `幸福工厂（${version}）的${entityLabel}。`,
			image: this.iconUrls.url(entity.icon, 256),
		};
	}

	private recipeSummary(recipe: Recipe): string
	{
		let summary = `${this.amounts(recipe.ingredients)} → ${this.amounts(recipe.products)}`;
		const place = recipe.producedIn[0]?.name
			?? (recipe.inCraftBench ? '制作台' : recipe.inEquipmentWorkshop ? '装备工坊' : null);
		if (place) {
			summary += ` · 在${place}`;
		}
		return `${summary}，耗时 ${this.duration(recipe.time)}`;
	}

	private amounts(amounts: ItemAmount[]): string
	{
		const parts = amounts.filter(entry => entry.item).map(entry => `${this.number(entry.amount)}× ${entry.item.name}`);
		return parts.length > 0 ? parts.join(' + ') : '无';
	}

	/** RateFormatter.duration() without the user's precision setting, so it matches the API. */
	private duration(seconds: number): string
	{
		if (seconds < 60) {
			return `${this.number(seconds)} 秒`;
		}
		const minutes = Math.floor(seconds / 60);
		const rest = seconds - minutes * 60;
		return rest > 0 ? `${minutes} 分 ${this.number(rest)} 秒` : `${minutes} 分钟`;
	}

	private number(value: number): string
	{
		const formatted = value.toFixed(4).replace(/\.?0+$/, '');
		return formatted === '-0' ? '0' : formatted;
	}

}
