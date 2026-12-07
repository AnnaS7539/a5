import { TitleCasePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AlertController, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton, IonToast } from '@ionic/angular';

import { Appearance, fontSizes, themeColors } from '../appearance';
import { addCustomActivity, categories, listCustomActivities, removeCustomActivity } from '../care-records';
import type { CustomActivity } from '../care-records';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrl: 'settings.page.scss',
  imports: [TitleCasePipe, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonSelect, IonSelectOption, IonInput, IonButton, IonToast],
})
export class SettingsPage {
  readonly appearance = inject(Appearance);
  private readonly alerts = inject(AlertController);
  readonly colors = themeColors;
  readonly sizes = fontSizes;
  readonly categories = categories;
  readonly activities = signal<CustomActivity[]>([]);
  readonly busy = signal(false);
  readonly message = signal('');
  category = categories[0].label;
  name = '';

  // refresh activities when settings opens
  async ionViewWillEnter(): Promise<void> {
    this.busy.set(true);
    try {
      this.activities.set(await listCustomActivities());
      this.message.set('');
    } catch {
      this.message.set('Could not load custom activities. Open Settings again to retry.');
    } finally {
      this.busy.set(false);
    }
  }

  // check for duplicates in this category
  async add(): Promise<void> {
    const label = this.name.trim();
    if (!label || this.busy()) return;
    const defaults = categories.find((category) => category.label === this.category)?.options ?? [];
    const key = label.toLowerCase();
    const matchesDefault = defaults.some((option) => option.toLowerCase() === key);
    const matchesCustom = this.activities().some((item) => item.category === this.category && item.label.toLowerCase() === key);
    if (matchesDefault || matchesCustom) {
      const alert = await this.alerts.create({
        header: 'Activity already exists',
        message: 'Choose a different name for this activity.',
        buttons: ['OK'],
      });
      await alert.present();
      return;
    }
    await this.changeActivity({ category: this.category, label }, 'add');
  }

  // save the change and refresh the list
  async changeActivity(activity: CustomActivity, action: 'add' | 'remove'): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      if (action === 'add') {
        await addCustomActivity(activity.category, activity.label);
        this.name = '';
      } else {
        await removeCustomActivity(activity);
      }
      this.activities.set(await listCustomActivities());
      this.message.set(action === 'add' ? 'Activity added.' : 'Activity removed from future checklists.');
    } catch {
      this.message.set('Could not update custom activities. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
