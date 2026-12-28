import {Component, ChangeDetectionStrategy} from '@angular/core';
import {faBookOpen, faDiagramProject, faMap, faShieldHalved} from '@fortawesome/free-solid-svg-icons';
import {PageFrameComponent} from '@src/Components/Common/PageFrameComponent';
import {FeatureCardComponent} from '@src/Components/Common/FeatureCardComponent';
import {FeatureCardItem} from '@src/Components/Common/FeatureCardItem';

@Component({
	templateUrl: './AboutComponent.html',
	changeDetection: ChangeDetectionStrategy.Eager,
	imports: [PageFrameComponent, FeatureCardComponent],
	styles: [`
		.about-hero {
			display: flex;
			align-items: center;
			gap: 1rem;
			margin: 0.5rem 0 1.5rem;
		}
		.about-hero img {
			height: 56px;
		}
		.section-title {
			font-size: 0.85rem;
			font-weight: 600;
			letter-spacing: 0.05em;
			color: var(--sf-muted);
			margin: 1.75rem 0 0.75rem;
		}
		.feature-list {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
			gap: 0.75rem;
		}
		.info-box {
			background: var(--bs-dark);
			border: 1px solid #4e5d6c;
			padding: 1rem 1.25rem;
		}
	`],
})
export class AboutComponent
{
	public readonly features: FeatureCardItem[] = [
		{
			icon: faDiagramProject,
			title: '生产规划器',
			text: '基于线性规划（HiGHS，本地 WebAssembly 运行）计算生产链、机器分组、超频、电力与副产物。',
			link: null,
		},
		{
			icon: faBookOpen,
			title: '游戏图鉴',
			text: '查询物品、配方、建筑、里程碑与替代配方，实体名称采用游戏官方简体中文译名。',
			link: null,
		},
		{
			icon: faMap,
			title: '交互式地图与存档导入',
			text: '离线地图瓦片与节点数据；在本地解析 .sav 存档标记已收集物品与资源点。',
			link: null,
		},
		{
			icon: faShieldHalved,
			title: '零联网、零追踪',
			text: '已移除账户登录、云同步、分享链接、模组目录、统计分析与错误上报；网络层拦截一切非本地静态资源请求。',
			link: null,
		},
	];
}
