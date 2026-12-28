import {Injectable} from '@angular/core';
import {Router} from '@angular/router';
import {faFileLines} from '@fortawesome/free-solid-svg-icons';
import {SettingsSectionCatalog} from '@src/Components/Settings/SettingsSectionCatalog';
import {VersionManager} from '@src/Model/Data/VersionManager';
import {MapTopicCatalog} from '@src/Model/Map/MapTopicCatalog';
import {PlannerLocationService} from '@src/Model/Planner/PlannerLocationService';
import {SearchCommand} from '@src/Model/Search/SearchCommand';
import {SearchCommandSource} from '@src/Model/Search/SearchCommandSource';
import {SearchVersionSource} from '@src/Model/Search/SearchVersionSource';

/** The pages of the site; planner, codex and map ones open in the version the search looks at. */
@Injectable({providedIn: 'root'})
export class PageSearchCommands implements SearchCommandSource
{

	private static readonly CODEX_SECTIONS: ReadonlyArray<[string, string]> = [
		['items', '物品'],
		['recipes', '配方'],
		['buildings', '建筑'],
		['schematics', '图纸'],
	];

	public constructor(
		private readonly router: Router,
		private readonly versionManager: VersionManager,
		private readonly versionSource: SearchVersionSource,
		private readonly plannerLocation: PlannerLocationService,
	)
	{
	}

	public searchCommands(): SearchCommand[]
	{
		const commands: SearchCommand[] = [
			{...this.page('home', '首页', ['/'], 'home versions 首页 版本'), hotkey: 'app.home'},
			this.page('help', '帮助', ['/help'], 'tutorials guide articles 帮助 教程'),
			{...this.page('settings', '设置', ['/settings'], 'options preferences 设置'), hotkey: 'app.settings'},
			...SettingsSectionCatalog.SECTIONS.map(section => this.page(`settings-${section.id}`, `${section.label}设置`, ['/settings', section.id], null)),
			this.page('about', '关于离线版', ['/about'], 'credits contact 关于'),
		];

		const version = this.versionSource.version();
		if (version !== null) {
			const slug = this.versionManager.urlSlug(version);
			const location = this.plannerLocation.location();
			const planner = ['/', slug, 'planner'];
			if (location !== null && location.versionSlug === slug && location.planId !== null) {
				planner.push(location.planId);
			}
			commands.push(
				this.page('planner', '规划器', planner, 'calculator production plans 规划 计算 生产', version.name),
				this.page('codex', '图鉴', ['/', slug, 'codex'], 'wiki items recipes buildings 图鉴', version.name),
				...PageSearchCommands.CODEX_SECTIONS.map(([section, label]) => this.page(`codex-${section}`, `图鉴：${label}`, ['/', slug, 'codex', section], null, version.name)),
				this.page('map', '交互式地图', ['/', slug, 'map'], 'interactive world resource nodes 地图 资源', version.name),
				...MapTopicCatalog.TOPICS.map(topic => this.page(`map-${topic.slug}`, topic.heading, ['/', slug, 'map', topic.slug], topic.label, `地图 · ${version.name}`)),
			);
		}
		return commands;
	}

	private page(id: string, label: string, link: string[], keywords: string | null, detail: string | null = null): SearchCommand
	{
		return {
			id: `page:${id}`,
			type: 'page',
			label,
			detail,
			keywords: keywords ?? undefined,
			icon: faFileLines,
			run: () => void this.router.navigate(link),
		};
	}

}
