import { formatDate } from '@angular/common';
import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { OnInit, WritableSignal } from '@angular/core';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCol, IonContent, IonGrid, IonHeader, IonImg, IonDatetime, IonDatetimeButton, IonPopover, IonItem, IonList, IonProgressBar, IonRow, IonTitle, IonToast, IonToolbar } from '@ionic/angular';

import { addCustomActivity, categories, deletedRecord, listCustomActivities, readCareRecord, saveCareRecord } from '../care-records';
import type { CustomActivity } from '../care-records';

import { CareCategoryComponent } from './care-category.component';
import type { CategoryChecklist, ItemChange } from './care-category.component';

type ChecklistStatus = 'ready' | 'saving' | 'saved';

interface DayChecklist {
  completed: Set<string>;
  details: Record<string, string[]>;
  rewardUnlocked?: boolean;
  status: WritableSignal<ChecklistStatus>;
}

@Component({
  selector: 'app-today',
  templateUrl: 'today.page.html',
  styleUrls: ['today.page.scss'],
  imports: [IonToast, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonProgressBar, IonGrid, IonRow, IonCol, IonImg, IonList, IonItem, IonDatetime, IonDatetimeButton, IonPopover, CareCategoryComponent, IonButton],
})
export class TodayPage implements OnInit {
  selectedDate = this.localToday();
  readonly tasks = categories;
  readonly showSaved = signal(false);
  readonly customActivities = signal<CustomActivity[]>([]);
  private readonly checklists = new Map<string, WritableSignal<DayChecklist | undefined>>();

  // reset the checklist deleted from history
  constructor() {
    deletedRecord.pipe(takeUntilDestroyed()).subscribe((date) => {
      this.checklists.delete(date);
      if (this.selectedDate === date) void this.selectDate(date);
    });
  }

  // show photo for the last completed task
  get progressPhoto(): string {
    const lastTask = Array.from(this.checklist?.completed ?? []).at(-1);
    return this.tasks.find((task) => task.label === lastTask)?.photo ?? 'assets/care/sleep.png';
  }

  ngOnInit(): void {
    void this.selectDate(this.selectedDate);
  }

  async ionViewWillEnter(): Promise<void> {
    this.customActivities.set(await listCustomActivities());
  }

  localToday(): string {
    return formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
  }

  get checklist(): DayChecklist | undefined {
    return this.checklists.get(this.selectedDate)?.();
  }

  // load checklist or reuse edits for this date
  async selectDate(value: string | string[] | null | undefined): Promise<void> {
    if (typeof value !== 'string' || !value) return;
    const date = value.slice(0, 10);
    this.selectedDate = date;
    if (this.checklists.has(date)) return;

    const checklist = signal<DayChecklist | undefined>(undefined);
    this.checklists.set(date, checklist);
    try {
      const record = await readCareRecord(date);
      checklist.set({
        completed: new Set(record?.completedTasks),
        details: record?.details ?? {},
        rewardUnlocked: record?.rewardUnlocked,
        status: signal<ChecklistStatus>(record ? 'saved' : 'ready'),
      });
    } catch {
      this.checklists.delete(date);
    }
  }

  // clear details when unchecking a task
  setTaskDone(day: DayChecklist, task: string, done: boolean): void {
    if (day.status() === 'saving') return;
    if (done) {
      day.completed.add(task);
    } else {
      day.completed.delete(task);
      delete day.details[task];
    }
    day.status.set('ready');
  }

  // combine default, custom and saved items
  categoryFor(task: (typeof categories)[number], day: DayChecklist): CategoryChecklist {
    const selected = day.details[task.label] ?? [];
    const custom = this.customActivities().filter((activity) => activity.category === task.label);
    return {
      label: task.label,
      options: [...new Set([...task.options, ...custom.map((activity) => activity.label), ...selected])],
      selected,
      done: day.completed.has(task.label),
      disabled: day.status() === 'saving',
    };
  }

  // update progress for checked items
  setItem(day: DayChecklist, category: string, { item, checked }: ItemChange): void {
    if (day.status() === 'saving') return;
    const items = new Set(day.details[category]);
    if (checked) items.add(item);
    else items.delete(item);
    day.details[category] = [...items];
    const counts = (name: string) => category !== 'Food & Water' || name !== 'Medication';
    if (checked && counts(item)) {
      day.completed.delete(category);
      day.completed.add(category);
    } 
    else if (!checked && counts(item) && ![...items].some(counts)) {
      day.completed.delete(category);
    }
    day.status.set('ready');
  }

  // reuse a matching activity or add a new one
  async addItem(day: DayChecklist, task: (typeof categories)[number], name: string): Promise<void> {
    const existing = this.categoryFor(task, day).options.find((item) => item.toLowerCase() === name.toLowerCase());
    this.setItem(day, task.label, { item: existing ?? name, checked: true });
    if (existing) return;
    await addCustomActivity(task.label, name);
    this.customActivities.set(await listCustomActivities());
  }

  // save to IndexedDB
  async save(): Promise<void> {
    const day = this.checklist;
    if (!day || day.status() !== 'ready') return;

    day.status.set('saving');
    try {
      const record = await saveCareRecord({
        date: this.selectedDate,
        completedTasks: [...day.completed],
        details: day.details,
        rewardUnlocked: day.rewardUnlocked,
      });
      day.rewardUnlocked = record.rewardUnlocked;
      day.status.set('saved');
      this.showSaved.set(true);
    } catch {
      day.status.set('ready');
    }
  }
}
