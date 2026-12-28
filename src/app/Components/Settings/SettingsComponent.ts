import {Component, ChangeDetectionStrategy, OnDestroy, computed, signal, Signal, WritableSignal} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {FaIconComponent} from '@fortawesome/angular-fontawesome';
import {faRotateLeft} from '@fortawesome/free-solid-svg-icons';
import {PageFrameComponent} from '@src/Components/Common/PageFrameComponent';
import {SettingsGraphComponent} from '@src/Components/Settings/SettingsGraphComponent';
import {SettingsHotkeysComponent} from '@src/Components/Settings/SettingsHotkeysComponent';
import {SettingsNumbersComponent} from '@src/Components/Settings/SettingsNumbersComponent';
import {SettingsPlanDefaultsComponent} from '@src/Components/Settings/SettingsPlanDefaultsComponent';
import {SettingsMapComponent} from '@src/Components/Settings/SettingsMapComponent';
import {SettingsPlannerComponent} from '@src/Components/Settings/SettingsPlannerComponent';
import {SettingsSection} from '@src/Components/Settings/SettingsSection';
import {SettingsSectionCatalog} from '@src/Components/Settings/SettingsSectionCatalog';
import {SettingsManager} from '@src/Model/Settings/SettingsManager';
import {ConfirmDialogService} from '@src/Components/Common/ConfirmDialogService';

@Component({
	templateUrl: './SettingsComponent.html',
	changeDetection: ChangeDetectionStrategy.Eager,
	imports: [FaIconComponent, PageFrameComponent, SettingsNumbersComponent, SettingsGraphComponent, SettingsPlannerComponent, SettingsMapComponent, SettingsPlanDefaultsComponent, SettingsHotkeysComponent],
	styles: [`
		.settings-nav {
			display: flex;
			flex-direction: column;
			gap: 0.35rem;
		}
		.settings-nav button {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			width: 100%;
			padding: 0.6rem 0.85rem;
			text-align: left;
			color: #dde4ef;
			background: var(--bs-dark);
			border: 1px solid #4e5d6c;
			border-left: 3px solid transparent;
			transition: border-color 0.15s, background 0.15s;
		}
		.settings-nav button:hover {
			border-color: var(--bs-primary);
			border-left-color: var(--bs-primary);
		}
		.settings-nav button.active {
			background: linear-gradient(90deg, rgba(var(--bs-primary-rgb), 0.22), var(--bs-dark) 70%);
			border-color: rgba(var(--bs-primary-rgb), 0.6);
			border-left-color: var(--bs-primary);
			color: #fff;
		}
		.nav-icon {
			width: 1.75rem;
			height: 1.75rem;
			display: inline-flex;
			align-items: center;
			justify-content: center;
			color: var(--sf-orange-text);
			font-size: 0.85rem;
			flex-shrink: 0;
		}
		@media (max-width: 767.98px) {
			.settings-nav {
				flex-direction: row;
				flex-wrap: wrap;
			}
			.settings-nav button {
				width: auto;
				flex: 1 1 auto;
			}
		}
	`],
})
export class SettingsComponent implements OnDestroy
{

	public readonly sections: SettingsSection[];

	public readonly visibleSections: Signal<SettingsSection[]>;

	public readonly faRotateLeft = faRotateLeft;

	private readonly activeSectionSignal: WritableSignal<string>;
	public readonly activeSection: Signal<string>;

	private readonly subscription: Subscription;

	public constructor(
		private readonly confirmDialog: ConfirmDialogService,
		protected readonly settings: SettingsManager,
		private readonly route: ActivatedRoute,
		private readonly router: Router,
	)
	{
		this.sections = [...SettingsSectionCatalog.SECTIONS];
		this.visibleSections = computed(() => this.sections);
		this.activeSectionSignal = signal<string>(this.sections[0].id);
		this.activeSection = this.activeSectionSignal.asReadonly();

		this.subscription = route.paramMap.subscribe(params => {
			const section = params.get('section');
			if (section !== null && this.sections.some(candidate => candidate.id === section)) {
				this.activeSectionSignal.set(section);
				return;
			}
			void this.router.navigate(['/settings', this.sections[0].id], {replaceUrl: true});
		});
	}

	public ngOnDestroy(): void
	{
		this.subscription.unsubscribe();
	}

	public async resetAll(): Promise<void>
	{
		if (await this.confirmDialog.ask({
			message: '确定将所有设置恢复为默认值吗？\n\n使用“方案默认值”的现有方案也会一并改变。面板位置和大小保持不变。',
			confirmLabel: '恢复默认',
			danger: true,
		})) {
			this.settings.reset();
		}
	}

	public selectSection(id: string): void
	{
		void this.router.navigate(['/settings', id]);
	}

}
