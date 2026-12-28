import {Component, ChangeDetectionStrategy} from '@angular/core';
import {RouterLink} from '@angular/router';
import {FaIconComponent} from '@fortawesome/angular-fontawesome';
import {faBookOpen, faCircleInfo, faCircleQuestion, faDiagramProject, faFileImport, faMap, faPlay, faSliders} from '@fortawesome/free-solid-svg-icons';
import {FeatureCardComponent} from '@src/Components/Common/FeatureCardComponent';
import {FeatureCardItem} from '@src/Components/Common/FeatureCardItem';
import {VersionCardComponent} from '@src/Components/Home/VersionCardComponent';
import {Version} from '@src/Model/API/Schema/Version';
import {VersionManager} from '@src/Model/Data/VersionManager';
import {MapTopic} from '@src/Model/Map/MapTopic';
import {MapTopicCatalog} from '@src/Model/Map/MapTopicCatalog';
import {PlannerLocationService} from '@src/Model/Planner/PlannerLocationService';

@Component({
	templateUrl: './HomeComponent.html',
	changeDetection: ChangeDetectionStrategy.Eager,
	imports: [RouterLink, FaIconComponent, VersionCardComponent, FeatureCardComponent],
	styles: [`
		:host {
			display: block;
			margin: 0 calc(var(--bs-gutter-x, 1.5rem) * -0.5);
			padding: 0 calc(var(--bs-gutter-x, 1.5rem) * 0.5);
		}
		.home {
			max-width: 1080px;
			margin: 0 auto;
			padding: 2.5rem 0 4rem;
			display: flex;
			flex-direction: column;
			gap: 2.5rem;
		}
		.hero-brand {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			margin-bottom: 1.25rem;
		}
		.hero-brand img {
			height: 56px;
			max-width: 100%;
		}
		.hero-title {
			font-size: clamp(1.6rem, 3.2vw, 2.3rem);
			font-weight: 700;
			margin-bottom: 0.75rem;
		}
		.hero-lead {
			font-size: 1.05rem;
			color: #c5d0db;
			max-width: 44rem;
			margin-bottom: 1.5rem;
		}
		.hero-actions {
			display: flex;
			flex-wrap: wrap;
			gap: 0.75rem;
		}
		.hero-actions .btn-lg {
			display: inline-flex;
			align-items: center;
			gap: 0.6rem;
		}
		.hero-sub {
			font-size: 0.8rem;
			opacity: 0.85;
		}
		.hero-links {
			display: flex;
			flex-wrap: wrap;
			gap: 0.6rem;
			margin-top: 1.2rem;
		}
		.hero-links a {
			padding: 0.35rem 0.85rem;
			border: 1px solid rgba(255, 255, 255, 0.25);
			color: #dfe5ec;
			text-decoration: none;
		}
		.section-head {
			padding-bottom: 0.6rem;
			margin-bottom: 1rem;
			border-bottom: 1px solid rgba(255, 255, 255, 0.1);
		}
		.section-head h2 {
			font-size: 1.35rem;
			font-weight: 600;
			margin: 0 0 0.25rem;
		}
		.section-head p {
			margin: 0;
			font-size: 0.9rem;
			color: var(--sf-muted);
		}
		.version-grid {
			display: grid;
			grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
			gap: 0.75rem;
		}
		.features {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
			gap: 0.75rem;
		}
		.map-panel {
			padding: 1.25rem;
			background: rgba(var(--bs-dark-rgb), 0.7);
			border: 1px solid rgba(78, 93, 108, 0.7);
			border-left: 4px solid var(--bs-primary);
		}
		.map-topics {
			display: flex;
			flex-wrap: wrap;
			gap: 0.4rem;
			margin-bottom: 1rem;
		}
		.map-topics a {
			padding: 0.2rem 0.6rem;
			font-size: 0.85rem;
			color: inherit;
			text-decoration: none;
			background: rgba(255, 255, 255, 0.04);
			border: 1px solid rgba(78, 93, 108, 0.6);
		}
		.offline-note {
			padding: 1rem 1.25rem;
			background: rgba(32, 201, 151, 0.08);
			border: 1px solid rgba(32, 201, 151, 0.35);
		}
	`],
})
export class HomeComponent
{
	public readonly faPlay = faPlay;
	public readonly faMap = faMap;
	public readonly faFileImport = faFileImport;
	public readonly faSliders = faSliders;
	public readonly faCircleInfo = faCircleInfo;
	public readonly faCircleQuestion = faCircleQuestion;

	public constructor(
		protected readonly versionManager: VersionManager,
		private readonly plannerLocation: PlannerLocationService,
	)
	{
	}

	public get publicVersions(): Version[]
	{
		return this.versionManager.versions().filter(version => !version.custom);
	}

	public get versionsFailed(): boolean
	{
		return this.versionManager.versionsResource.error() !== undefined;
	}

	public get versionsLoading(): boolean
	{
		return this.versionManager.versionsResource.isLoading();
	}

	public retryVersions(): void
	{
		this.versionManager.versionsResource.reload();
	}

	public get featuredVersion(): Version | null
	{
		const publics = this.publicVersions;
		return publics.find(version => !version.ficsmas && version.official)
			?? publics.find(version => !version.ficsmas)
			?? publics[0]
			?? null;
	}

	public get lastVisitedVersion(): Version | null
	{
		const location = this.plannerLocation.location();
		return location === null ? null : this.versionManager.findByUrlSlug(location.versionSlug);
	}

	public get continueLink(): string[] | null
	{
		const location = this.plannerLocation.location();
		const version = this.lastVisitedVersion;
		if (location === null || version === null) {
			return null;
		}
		const link = ['/', this.versionManager.urlSlug(version), 'planner'];
		if (location.planId !== null) {
			link.push(location.planId);
		}
		return link;
	}

	public plannerLink(version: Version): string[]
	{
		return ['/', this.versionManager.urlSlug(version), 'planner'];
	}

	public mapLink(version: Version, topic: MapTopic | null = null): string[]
	{
		const link = ['/', this.versionManager.urlSlug(version), 'map'];
		return topic === null ? link : [...link, topic.slug];
	}

	public readonly collectibleTopics = MapTopicCatalog.collectibles();
	public readonly resourceTopics = MapTopicCatalog.resources();

	public get features(): FeatureCardItem[]
	{
		const featured = this.featuredVersion;
		const slug = featured === null ? null : this.versionManager.urlSlug(featured);
		return [
			{
				icon: faDiagramProject,
				title: '生产规划器',
				text: '输入目标产量，自动求解整条生产链所需的机器、配方与原料，并支持手动调整节点与分组。',
				link: slug === null ? null : ['/', slug, 'planner'],
			},
			{
				icon: faBookOpen,
				title: '图鉴',
				text: '查询游戏内物品、配方、建筑与里程碑，支持中英文名称和英文缩写搜索。',
				link: slug === null ? null : ['/', slug, 'codex'],
			},
			{
				icon: faMap,
				title: '交互式地图',
				text: '查看全部资源节点、纯度、收集品与生物分布；导入本地存档可标记已收集目标。',
				link: slug === null ? null : ['/', slug, 'map'],
			},
			{
				icon: faSliders,
				title: '完全离线运行',
				text: '游戏数据、图标、地图瓦片与求解器全部内置在本地，方案与设置仅保存在当前浏览器中。',
				link: null,
			},
		];
	}
}
