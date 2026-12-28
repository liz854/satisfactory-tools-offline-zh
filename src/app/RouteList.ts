import {Type} from '@angular/core';
import {Routes, UrlMatchResult, UrlSegment} from '@angular/router';
import {ContentComponent} from '@src/Components/Root/ContentComponent';
import {HomeComponent} from '@src/Components/Home/HomeComponent';
import {VersionContextComponent} from '@src/Components/Version/VersionContextComponent';
import {MapTopicCatalog} from '@src/Model/Map/MapTopicCatalog';
import {NotFoundComponent} from '@src/Components/Errors/NotFoundComponent';
import {VersionsResolver} from '@src/Model/Data/VersionsResolver';
import {VersionDataResolver} from '@src/Model/Data/VersionDataResolver';
import {SettingsResolver} from '@src/Model/Settings/SettingsResolver';

export class RouteList
{
	public static codexMatcher(segments: UrlSegment[]): UrlMatchResult | null
	{
		if (segments.length < 1 || segments[0].path !== 'codex') {
			return null;
		}
		return {consumed: segments, posParams: {}};
	}

	public static helpMatcher(segments: UrlSegment[]): UrlMatchResult | null
	{
		if (segments.length < 1 || segments.length > 2 || segments[0].path !== 'help') {
			return null;
		}
		return {consumed: segments, posParams: {}};
	}

	public static plannerMatcher(segments: UrlSegment[]): UrlMatchResult | null
	{
		if (segments.length < 1 || segments.length > 2 || segments[0].path !== 'planner') {
			return null;
		}
		const posParams: Record<string, UrlSegment> = {};
		if (segments.length === 2) {
			posParams['planId'] = segments[1];
		}
		return {consumed: segments, posParams};
	}

	public static mapTopicMatcher(segments: UrlSegment[]): UrlMatchResult | null
	{
		if (segments.length !== 2 || segments[0].path !== 'map' || MapTopicCatalog.find(segments[1].path) === null) {
			return null;
		}
		return {consumed: segments, posParams: {topic: segments[1]}};
	}

	public static legacyMatcher(_segments: UrlSegment[]): UrlMatchResult | null
	{
		return null;
	}

	public static loadCodexPage(): Promise<Type<unknown>>
	{
		return import('@src/Components/Codex/CodexPageComponent').then(module => module.CodexPageComponent);
	}

	public static loadMapPage(): Promise<Type<unknown>>
	{
		return import('@src/Components/Map/MapPageComponent').then(module => module.MapPageComponent);
	}

	public static loadHelpPage(): Promise<Type<unknown>>
	{
		return import('@src/Components/Help/HelpPageComponent').then(module => module.HelpPageComponent);
	}

	public static loadAbout(): Promise<Type<unknown>>
	{
		return import('@src/Components/About/AboutComponent').then(module => module.AboutComponent);
	}

	public static loadPlanner(): Promise<Type<unknown>>
	{
		return import('@src/Components/Planner/PlannerComponent').then(module => module.PlannerComponent);
	}

	public static loadSettings(): Promise<Type<unknown>>
	{
		return import('@src/Components/Settings/SettingsComponent').then(module => module.SettingsComponent);
	}

	public static isReservedSegment(segment: string): boolean
	{
		const pages = RouteList.routes[0].children ?? [];
		return segment === 'help'
			|| RouteList.LEGACY_FIRST_SEGMENTS.includes(segment)
			|| pages.some(route => route.path !== undefined && route.path.split('/')[0] === segment);
	}

	private static readonly LEGACY_FIRST_SEGMENTS: ReadonlyArray<string> = ['0.8', '1.0', '1.0-ficsmas', 'production', 'codex', 'items'];

	public static routes: Routes = [
		{
			path: '',
			component: ContentComponent,
			resolve: {
				versions: VersionsResolver,
				settings: SettingsResolver,
			},
			children: [
				{
					path: '',
					component: HomeComponent,
				},
				{
					path: 'settings',
					title: '设置',
					loadComponent: RouteList.loadSettings,
				},
				{
					path: 'settings/:section',
					title: '设置',
					loadComponent: RouteList.loadSettings,
				},
				{
					path: 'about',
					title: '关于',
					data: {description: '幸福工厂工具离线版说明、功能范围与许可信息。'},
					loadComponent: RouteList.loadAbout,
				},
				{
					matcher: RouteList.helpMatcher,
					title: '帮助',
					data: {description: '幸福工厂工具使用指南与功能参考。'},
					loadComponent: RouteList.loadHelpPage,
				},
				{
					path: ':versionSlug',
					component: VersionContextComponent,
					resolve: {
						versionData: VersionDataResolver,
					},
					children: [
						{
							path: '',
							redirectTo: 'planner',
							pathMatch: 'full',
						},
						{
							matcher: RouteList.codexMatcher,
							title: '图鉴（{V}）',
							data: {description: '查询幸福工厂（{V}）的物品、配方、建筑与里程碑图鉴。'},
							loadComponent: RouteList.loadCodexPage,
						},
						{
							path: 'map',
							title: '交互式地图（{V}）',
							data: {description: MapTopicCatalog.MAP_DESCRIPTION},
							loadComponent: RouteList.loadMapPage,
						},
						{
							matcher: RouteList.mapTopicMatcher,
							loadComponent: RouteList.loadMapPage,
						},
						{
							matcher: RouteList.plannerMatcher,
							title: '生产计算器与规划器（{V}）',
							data: {preload: true},
							loadComponent: RouteList.loadPlanner,
						},
						{
							path: '**',
							component: NotFoundComponent,
						},
					],
				},
				{
					path: '**',
					component: NotFoundComponent,
				},
			],
		},
	];
}
