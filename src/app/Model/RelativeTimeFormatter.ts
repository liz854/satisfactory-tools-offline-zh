export class RelativeTimeFormatter
{

	public static ago(iso: string, now: number = Date.now()): string
	{
		const then = Date.parse(iso);
		if (Number.isNaN(then)) {
			return '';
		}
		const seconds = Math.max(0, Math.round((now - then) / 1000));
		const minutes = Math.round(seconds / 60);
		const hours = Math.round(minutes / 60);
		const days = Math.round(hours / 24);

		if (seconds < 60) {
			return '刚刚';
		}
		if (minutes < 60) {
			return `${minutes} 分钟前`;
		}
		if (hours < 24) {
			return `${hours} 小时前`;
		}
		if (days === 1) {
			return '昨天';
		}
		if (days < 7) {
			return `${days} 天前`;
		}
		if (days < 30) {
			return `${Math.round(days / 7)} 周前`;
		}
		if (days < 365) {
			return `${Math.round(days / 30)} 个月前`;
		}
		return `${Math.round(days / 365)} 年前`;
	}

}
