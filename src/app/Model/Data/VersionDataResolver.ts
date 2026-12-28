import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, RedirectCommand, Router, RouterStateSnapshot} from '@angular/router';
import {Observable, of} from 'rxjs';
import {VersionManager} from '@src/Model/Data/VersionManager';
import {MissingVersionState} from '@src/Model/Data/MissingVersionState';

@Injectable({providedIn: 'root'})
export class VersionDataResolver
{
	public constructor(
		private readonly versionManager: VersionManager,
		private readonly router: Router,
		private readonly missingVersion: MissingVersionState,
	)
	{
	}

	public resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<null | RedirectCommand>
	{
		const slug = route.paramMap.get('versionSlug')!;
		const version = this.versionManager.findByUrlSlug(slug);
		this.missingVersion.set(null);

		const canonical = version === null ? this.differentCase(slug) : null;
		if (canonical !== null) {
			const tree = this.router.parseUrl(state.url);
			const segments = tree.root.children['primary']?.segments;
			if (segments !== undefined && segments.length > 0) {
				segments[0].path = canonical;
			}
			return of(new RedirectCommand(tree, {replaceUrl: true}));
		}

		if (!version) {
			this.missingVersion.set(slug);
			return of(null);
		}

		this.versionManager.setActiveVersion(slug);
		return of(null);
	}

	private differentCase(slug: string): string | null
	{
		const lower = slug.toLowerCase();
		const version = this.versionManager.versions().find(candidate => this.versionManager.urlSlug(candidate).toLowerCase() === lower);
		return version ? this.versionManager.urlSlug(version) : null;
	}
}
