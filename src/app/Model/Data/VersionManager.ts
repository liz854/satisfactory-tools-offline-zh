import {computed, effect, Injectable, signal, untracked} from '@angular/core';
import {httpResource} from '@angular/common/http';
import {env} from '@env/env';
import {VersionFile} from '@src/Model/API/Schema/VersionFile';
import {VersionFileCaching} from '@src/Model/API/VersionFileCaching';
import {VersionResponseParser} from '@src/Model/API/VersionResponseParser';
import {Version} from '@src/Model/API/Schema/Version';
import {WorldDataPayload} from '@src/Model/API/Schema/World/WorldDataPayload';
import {Data} from '@src/Model/Data/Data';
import {Item} from '@src/Model/Data/Entities/Item';
import {DataTransformer} from '@src/Model/Data/DataTransformer';
import {LocalCustomVersionsService} from '@src/Model/Data/LocalCustomVersionsService';

/** 纯离线版本管理器：只加载 /data/versions.json 与对应的静态数据文件。 */
@Injectable({providedIn: 'root'})
export class VersionManager
{
	private versionDataPathSignal = signal<string | null>(null);

	public readonly versionsResource = httpResource<Version[]>(
		() => `${env.apiUrl}/data/versions.json`,
		{parse: body => this.versionParser.parseVersionList(body)},
	);
	public readonly versionDataResource = httpResource<VersionFile>(() => {
		const path = this.versionDataPathSignal();
		return path ? {url: `${env.apiUrl}/${path}`, cache: VersionFileCaching.mode(path)} : undefined;
	});

	public constructor(
		private readonly versionParser: VersionResponseParser,
		private readonly transformer: DataTransformer,
		private readonly localStore: LocalCustomVersionsService,
	)
	{
		effect(() => {
			const slug = this.activeVersionSlugSignal();
			if (slug === null || this.activeVersionIdSignal() !== null) {
				return;
			}
			if (this.versions().some(v => this.urlSlug(v) === slug)) {
				untracked(() => this.setActiveVersion(slug));
			}
		});
	}

	private activeVersionSlugSignal = signal<string | null>(null);
	private activeVersionIdSignal = signal<string | null>(null);
	private activeVersionResolvedSignal = signal<Version | null>(null);

	public versions = computed<Version[]>(() => this.versionsResource.hasValue() ? this.versionsResource.value() : []);

	public ready = computed(() => !this.versionsResource.isLoading());

	public activeVersion = computed<Version | null>(() => {
		const slug = this.activeVersionSlugSignal();
		if (slug === null) {
			return null;
		}
		return this.versions().find(v => this.urlSlug(v) === slug) ?? this.activeVersionResolvedSignal();
	});

	public activeVersionData = computed<Data | null>(() => {
		const file = this.versionDataResource.hasValue() ? this.versionDataResource.value() : null;
		return file ? this.transformer.transform(file, this.worldDataOf(this.activeVersion())?.limits ?? null) : null;
	});

	public worldDataOf(version: Version | null | undefined): WorldDataPayload | null
	{
		if (!version) {
			return null;
		}
		if (version.worldData !== null || !version.custom || version.baseVersion === null) {
			return version.worldData;
		}
		return this.findById(version.baseVersion)?.worldData ?? null;
	}

	public urlSlug(version: Version): string
	{
		return version.slug ?? version.id;
	}

	public gameVersionRange(version: Version): string | null
	{
		const gameVersions = version.gameVersions ?? [];
		if (gameVersions.length < 2) {
			return null;
		}
		return `${gameVersions[0]} – ${gameVersions[gameVersions.length - 1]}`;
	}

	public findByUrlSlug(slugOrId: string): Version | null
	{
		return this.versions().find(v => this.urlSlug(v) === slugOrId) ?? null;
	}

	public findById(id: string): Version | null
	{
		return this.versions().find(v => v.id === id) ?? null;
	}

	public activeItem(className: string): Item | null
	{
		return this.activeVersionData()?.searchItemByClassName(className) ?? null;
	}

	public activeIcon(className: string): string | null
	{
		return this.activeVersionData()?.iconForClassName(className) ?? null;
	}

	public defaultPublicVersion(ficsmas: boolean): Version | null
	{
		const publics = this.versions().filter(v => !v.custom);
		const flavour = publics.filter(v => v.ficsmas === ficsmas);
		return flavour.find(v => v.official && !v.experimental)
			?? flavour.find(v => !v.experimental)
			?? flavour[0]
			?? publics[0]
			?? null;
	}

	public readonly versionsUnavailable = computed(() => this.versionsResource.error() !== undefined);

	public retry(): void
	{
		this.versionsResource.reload();
		if (this.versionDataResource.error() !== undefined) {
			this.versionDataResource.reload();
		}
	}

	public setActiveVersion(slugOrId: string): void
	{
		const version = this.findByUrlSlug(slugOrId);
		this.activeVersionSlugSignal.set(slugOrId);
		this.activeVersionIdSignal.set(version?.id ?? null);
		this.activeVersionResolvedSignal.set(version);
		this.versionDataPathSignal.set(version?.dataPath ?? null);
	}

	public clearActiveVersion(): void
	{
		this.activeVersionSlugSignal.set(null);
		this.activeVersionIdSignal.set(null);
		this.activeVersionResolvedSignal.set(null);
		this.versionDataPathSignal.set(null);
	}

	public registerCreatedVersion(_version: Version): void
	{
	}

	public removeCustomVersion(version: Version): void
	{
		this.localStore.remove(version.id);
	}
}
