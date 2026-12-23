import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { LegalPage } from '../legal-page';

@Component({
  selector: 'app-account-deletion',
  standalone: true,
  imports: [RouterLink, NzIconModule],
  templateUrl: './account-deletion.component.html',
  styleUrl: './account-deletion.component.scss'
})
export class AccountDeletionComponent extends LegalPage {}
