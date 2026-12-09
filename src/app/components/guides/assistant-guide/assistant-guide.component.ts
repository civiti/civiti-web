import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { GUIDE_ARTICLES } from '../../../generated/guide-data';
import { SeoService } from '../../../services/seo.service';
import { guideSocialCard } from '../guide-social-card';
import {
  AGENT_PROMPT,
  CAPABILITIES_SLUG,
  CLIENTS,
  GUIDE_SLUG,
  HOW_IT_WORKS,
  PLAYBOOK_URL,
  SAFETY_POINTS,
  SERVER_REFERENCE_URL,
  TROUBLESHOOTING,
} from './assistant-guide.data';
import { CodeSpansPipe } from './code-spans.pipe';
import { CopyButtonComponent } from './copy-button/copy-button.component';
import { ExplainerPlayerComponent } from './explainer-player/explainer-player.component';

/**
 * The people's half of the guide. Everything the agent needs (rules, client routes,
 * troubleshooting) is in the playbook at PLAYBOOK_URL; this page explains the idea
 * and hands over a one-line message that points the agent there.
 */
@Component({
  selector: 'app-assistant-guide',
  standalone: true,
  imports: [RouterLink, NzIconModule, CodeSpansPipe, CopyButtonComponent, ExplainerPlayerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assistant-guide.component.html',
  styleUrl: './assistant-guide.component.scss',
})
export class AssistantGuideComponent implements OnInit {
  private readonly seo = inject(SeoService);

  // The stub in src/content/guides is the single source for title, description
  // and cover, so the /ghid card and this page cannot disagree.
  readonly article = GUIDE_ARTICLES.find((a) => a.slug === GUIDE_SLUG)!;

  readonly prompt = AGENT_PROMPT;
  readonly playbookUrl = PLAYBOOK_URL;
  // The copied message is shown with its link live, so it is split around the URL.
  readonly promptStart = AGENT_PROMPT.slice(0, AGENT_PROMPT.indexOf(PLAYBOOK_URL));
  readonly promptEnd = AGENT_PROMPT.slice(AGENT_PROMPT.indexOf(PLAYBOOK_URL) + PLAYBOOK_URL.length);

  readonly clients = CLIENTS;
  readonly steps = HOW_IT_WORKS;
  readonly safety = SAFETY_POINTS;
  readonly troubleshooting = TROUBLESHOOTING;
  readonly referenceUrl = SERVER_REFERENCE_URL;
  readonly capabilitiesGuideLink = ['/ghid', CAPABILITIES_SLUG];

  ngOnInit(): void {
    this.seo.updateMetaTags({
      title: this.article.title,
      description: this.article.description,
      ogType: 'article',
      publishedTime: this.article.publishedAt,
      ogImage: guideSocialCard(this.article),
    });
  }
}
