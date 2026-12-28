import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, throwError} from 'rxjs';
import {catchError, map, switchMap} from 'rxjs/operators';
import {env} from '@env/env';
import {CreateVersionRequest} from '@src/Model/API/Schema/CreateVersionRequest';
import {LinkVersionsResponse} from '@src/Model/API/Schema/LinkVersionsResponse';
import {PlanCountsResponse} from '@src/Model/API/Schema/Plans/PlanCountsResponse';
import {Version} from '@src/Model/API/Schema/Version';
import {VersionDataLocation} from '@src/Model/API/Schema/VersionDataLocation';
import {VersionFile} from '@src/Model/API/Schema/VersionFile';
import {WorldDataPreview} from '@src/Model/API/Schema/World/WorldDataPreview';
import {WorldDataRequest} from '@src/Model/API/Schema/World/WorldDataRequest';
import {VersionFileCaching} from '@src/Model/API/VersionFileCaching';
import {VersionResponseParser} from '@src/Model/API/VersionResponseParser';

/** 离线版只读取打包在 /data/ 下的静态版本文件，不提供任何远端写入接口。 */
@Injectable({providedIn: 'root'})
export class VersionsApiService
{
	public constructor(
		private readonly http: HttpClient,
		private readonly versionParser: VersionResponseParser,
	)
	{
	}

	public createVersion(_request: CreateVersionRequest): Observable<Version>
	{
		return throwError(() => new Error('离线版不支持创建在线自定义版本。'));
	}

	public planCounts(): Observable<PlanCountsResponse>
	{
		return throwError(() => new HttpErrorResponse({status: 404, error: '离线版无在线统计。'}));
	}

	public getVersion(id: string): Observable<Version>
	{
		return this.listVersions().pipe(
			map(versions => versions.find(v => v.id === id || this.urlSlugOf(v) === id) ?? null),
			switchMap(version => version
				? [version]
				: throwError(() => new HttpErrorResponse({status: 404, error: '未找到本地游戏版本。'})),
			),
		);
	}

	public ensureVersionData(id: string): Observable<VersionDataLocation>
	{
		return this.getVersion(id).pipe(map(v => ({id: v.id, dataPath: v.dataPath})));
	}

	public linkVersions(_ids: string[]): Observable<LinkVersionsResponse>
	{
		return throwError(() => new Error('离线版不支持关联云端版本。'));
	}

	public unlinkVersion(_id: string): Observable<void>
	{
		return throwError(() => new Error('离线版不支持关联云端版本。'));
	}

	public worldDataPreview(_request: WorldDataRequest): Observable<WorldDataPreview>
	{
		return throwError(() => new Error('离线版不支持在线世界数据预览。'));
	}

	public loadVersionFile(version: Version): Observable<VersionFile>
	{
		return this.http.get<VersionFile>(`${env.apiUrl}/${version.dataPath}`, {cache: VersionFileCaching.mode(version.dataPath)}).pipe(
			catchError(err => throwError(() => err)),
		);
	}

	private listVersions(): Observable<Version[]>
	{
		return this.http.get<unknown>(`${env.apiUrl}/data/versions.json`).pipe(map(body => this.versionParser.parseVersionList(body)));
	}

	private urlSlugOf(version: Version): string
	{
		return version.slug ?? version.id;
	}
}
