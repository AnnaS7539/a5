import { Component, inject, Input, signal } from '@angular/core';
import { AlertController, IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonDatetime, IonDatetimeButton, IonPopover, IonItem, IonTitle, IonToolbar } from '@ionic/angular';

import { categories, deleteCareRecord, listCareRecords, loadDailyFact } from '../care-records';
import type { CareRecord } from '../care-records';

@Component({
  selector: 'app-history',
  templateUrl: 'history.page.html',
  styleUrl: 'history.page.scss',
  imports: [IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonContent, IonHeader, IonDatetime, IonDatetimeButton, IonPopover, IonItem, IonTitle, IonToolbar],
})
export class HistoryPage {
  private readonly alerts = inject(AlertController);
  @Input() date = '';

  filterByDate(value: string | string[] | null | undefined): void {
    if (typeof value === 'string') this.date = value.slice(0, 10);
  }
  readonly categories = categories;
  readonly records = signal<CareRecord[] | undefined>(undefined);
  readonly pendingFacts = signal<string[]>([]);

  // delete this day's record
  async remove(date: string): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Delete record?',
      message: `Delete the care record for ${date}?`,
      buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'Delete', role: 'destructive' }],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;
    await deleteCareRecord(date);
    this.records.update((records) => records?.filter((record) => record.date !== date));
  }

  // load the cat fact for this date
  async getFact(date: string): Promise<void> {
    if (this.pendingFacts().includes(date)) return;
    this.pendingFacts.update((dates) => [...dates, date]);
    try {
      const fact = await loadDailyFact(date);
      this.records.update((records) => records?.map((record) => (record.date === date ? { ...record, fact } : record)));
    } finally {
      this.pendingFacts.update((dates) => dates.filter((pending) => pending !== date));
    }
  }

  // refresh history when the tab opens
  async ionViewWillEnter(): Promise<void> {
    this.records.set(await listCareRecords());
  }

  get visibleRecords(): CareRecord[] | undefined {
    return this.records()?.filter((record) => !this.date || record.date === this.date);
  }
}
