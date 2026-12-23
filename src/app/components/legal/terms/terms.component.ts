import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { LegalPage } from '../legal-page';

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [RouterLink, NzIconModule],
  templateUrl: './terms.component.html',
  styleUrl: './terms.component.scss'
})
export class TermsComponent extends LegalPage {}
