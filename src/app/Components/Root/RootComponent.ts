import {Component, ChangeDetectionStrategy, HostListener, Signal, signal} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {ConfirmDialogComponent} from '@src/Components/Common/ConfirmDialogComponent';
import {PageLoaderComponent} from '@src/Components/Common/PageLoaderComponent';
import {HelpImageViewerComponent} from '@src/Components/Help/HelpImageViewerComponent';
import {NavbarComponent} from '@src/Components/Root/NavbarComponent';
import {HotkeyService} from '@src/Model/Hotkeys/HotkeyService';
import {PageScrollbarService} from '@src/PageScrollbarService';
import {RouteChunkPrefetcher} from '@src/Model/Routing/RouteChunkPrefetcher';

@Component({
    selector: 'root',
    templateUrl: './RootComponent.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RouterOutlet,
        HelpImageViewerComponent,
        ConfirmDialogComponent,
        NavbarComponent,
        PageLoaderComponent,
    ]
})
export class RootComponent
{
    private readonly pageShownSignal = signal(false);
    public readonly pageShown: Signal<boolean> = this.pageShownSignal.asReadonly();

    public constructor(
        private readonly hotkeys: HotkeyService,
        pageScrollbar: PageScrollbarService,
        chunkPrefetcher: RouteChunkPrefetcher,
    )
    {
        chunkPrefetcher.start(window.location.pathname);
        pageScrollbar.start();
    }

    public onPageShown(): void
    {
        this.pageShownSignal.set(true);
    }

    @HostListener('document:touchstart')
    public onTouchStart(): void
    {
        document.body.classList.add('touch-input');
    }

    @HostListener('document:dragstart', ['$event'])
    public onDragStart(event: DragEvent): void
    {
        if (event.target instanceof HTMLImageElement && event.target.closest('[draggable="true"]') === null) {
            event.preventDefault();
        }
    }

    @HostListener('document:keydown', ['$event'])
    public onKeyDown(event: KeyboardEvent): void
    {
        if (this.hotkeys.handle(event)) {
            event.preventDefault();
        }
    }
}
