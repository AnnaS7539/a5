import { Component, input, output } from '@angular/core';
import { IonButton, IonCheckbox, IonInput, IonItem } from '@ionic/angular';

export interface CategoryChecklist {
  label: string;
  options: string[];
  selected: string[];
  done: boolean;
  disabled: boolean;
}

export interface ItemChange {
  item: string;
  checked: boolean;
}

@Component({
  selector: 'app-care-category',
  imports: [IonItem, IonCheckbox, IonButton, IonInput],
  template: `
    @let task = category();
    <ion-item>
      <ion-checkbox [checked]="task.done" [disabled]="task.disabled" (ionChange)="categoryChange.emit($event.detail.checked)">
        {{ task.label }}
      </ion-checkbox>

      <ion-button slot="end" fill="clear" (click)="expanded = !expanded">
        {{ expanded ? 'Hide' : 'Details' }}
      </ion-button>
    </ion-item>

    @if (expanded) {
      @for (item of task.options; track item) {
        <ion-item class="ion-padding-start">
          <ion-checkbox
            [checked]="task.selected.includes(item)"
            [disabled]="task.disabled"
            (ionChange)="changeItem.emit({ item, checked: $event.detail.checked })"
            >{{ item }}</ion-checkbox
          >
        </ion-item>
      }

      <ion-item class="ion-padding-start">
        <ion-input label="Custom activity" [value]="draft"
          [disabled]="task.disabled" maxlength="80"
          (ionInput)="draft = $event.detail.value ?? ''"
          (keyup.enter)="submit()"></ion-input>
        <ion-button slot="end" fill="clear" [disabled]="task.disabled || !draft.trim()" (click)="submit()">
          Add
        </ion-button>
      </ion-item>
    }
  `,
})
export class CareCategoryComponent {
  readonly category = input.required<CategoryChecklist>();
  readonly categoryChange = output<boolean>();
  readonly changeItem = output<ItemChange>();
  readonly custom = output<string>();
  expanded = false;
  draft = '';

  // add custom activity
  submit(): void {
    const label = this.draft.trim();
    if (!label || this.category().disabled) return;
    this.custom.emit(label);
    this.draft = '';
  }
}
