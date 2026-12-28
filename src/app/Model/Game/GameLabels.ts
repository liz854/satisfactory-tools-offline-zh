import {Injectable} from '@angular/core';
import {Game} from '@src/Model/Game/Game';
import {RelativeTimeFormatter} from '@src/Model/RelativeTimeFormatter';

@Injectable({providedIn: 'root'})
export class GameLabels
{

	public name(game: Game): string
	{
		return game.sessionName || '本地游戏';
	}

	/** A game with no save behind it only holds what was marked on the map. */
	public loaded(game: Game): string
	{
		return game.saveIdentifier === null && game.sessionName === null
			? '在地图上手动标记'
			: `从存档导入（${RelativeTimeFormatter.ago(game.loadedAt)}）`;
	}

}
