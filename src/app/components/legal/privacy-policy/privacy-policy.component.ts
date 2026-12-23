import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { LegalPage } from '../legal-page';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [RouterLink, NzIconModule],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.scss'
})
export class PrivacyPolicyComponent extends LegalPage {}
