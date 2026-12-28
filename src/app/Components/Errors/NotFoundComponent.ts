import {Component, ChangeDetectionStrategy, Input, OnDestroy} from '@angular/core';
import {RouterLink} from '@angular/router';
import {PageFrameComponent} from '@src/Components/Common/PageFrameComponent';
import {NavbarSearchComponent} from '@src/Components/Root/NavbarSearchComponent';
import {VersionManager} from '@src/Model/Data/VersionManager';
import {Version} from '@src/Model/API/Schema/Version';
import {PageMetaService} from '@src/Model/Meta/PageMetaService';

@Component({
	selector: 'not-found-page',
	templateUrl: './NotFoundComponent.html',
	changeDetection: ChangeDetectionStrategy.Eager,
	imports: [PageFrameComponent, NavbarSearchComponent, RouterLink],
})
export class NotFoundComponent implements OnDestroy
{

	/** Set when the address names a game version nobody has. Not named "versionSlug": route input binding would fill that from the URL on every page under a version. As a routed page the binding sets it to undefined, hence the truthy check in the template. */
	@Input() public missingVersionSlug: string | null = null;

	public constructor(
		private readonly versionManager: VersionManager,
		private readonly pageMeta: PageMetaService,
	)
	{
		this.pageMeta.set({title: '页面未找到', description: null});
	}

	public get latestStable(): Version | null
	{
		const publics = this.versionManager.versions().filter(version => !version.custom);
		return publics.find(version => version.official && !version.experimental)
			?? publics.find(version => !version.experimental)
			?? null;
	}

	public link(version: Version): string[]
	{
		return ['/', this.versionManager.urlSlug(version)];
	}

	public ngOnDestroy(): void
	{
		this.pageMeta.clear();
	}

}
