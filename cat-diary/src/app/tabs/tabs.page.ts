import { Component, EnvironmentInjector, inject, signal } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { paw, pawOutline, calendar, calendarOutline, settings, settingsOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  readonly selectedTab = signal('');
  public environmentInjector = inject(EnvironmentInjector);

  constructor() {
    addIcons({ paw, pawOutline, calendar, calendarOutline, settings, settingsOutline });
  }
}
