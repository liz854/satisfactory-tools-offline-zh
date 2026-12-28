import {Injectable} from '@angular/core';
import {Observable, throwError} from 'rxjs';
import {OldGameVersion} from '@src/Model/OldTools/OldGameVersion';
import {OldProductionRequest} from '@src/Model/OldTools/OldProductionRequest';

@Injectable({providedIn: 'root'})
export class OldToolsLegacySolverService
{
	public solve(_request: OldProductionRequest, _gameVersion: OldGameVersion): Observable<Record<string, number>>
	{
		return throwError(() => new Error('离线版不支持远端旧版求解服务。'));
	}
}
