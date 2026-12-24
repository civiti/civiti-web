import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './guards';

// Route structure based on ux.md user journey with lazy loading
// Header config: headerTitle, showBackButton, backUrl, hideHeader
export const routes: Routes = [
  // Homepage. Must be a real component, not a redirect: a route with
  // `redirectTo` cannot be prerendered, so `/` used to ship a bare CSR shell.
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent),
    data: {
      animation: 'HomePage',
      showFooter: true,
      seo: {
        title: 'Sesizări către primărie, online și gratuit',
        description: 'Raportează gropi, trotuare blocate, gunoi neridicat sau iluminat defect și trimite sesizarea prin email direct autorității responsabile. Gratuit, fără cont pentru vizualizare.',
      }
    }
  },
  // Authentication routes - hide header on auth pages
  {
    path: 'auth',
    children: [
      {
        path: 'register',
        loadComponent: () => import('./components/auth/registration-gateway/registration-gateway.component').then(m => m.RegistrationGatewayComponent),
        data: { animation: 'AuthPage', hideHeader: true }
      },
      {
        path: 'signup',
        loadComponent: () => import('./components/auth/user-registration/user-registration.component').then(m => m.UserRegistrationComponent),
        data: { animation: 'SignupPage', hideHeader: true }
      },
      {
        path: 'login',
        loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent),
        data: { animation: 'LoginPage', hideHeader: true }
      },
      {
        path: 'callback',
        loadComponent: () => import('./components/auth/oauth-callback/oauth-callback.component').then(m => m.OauthCallbackComponent),
        data: { animation: 'CallbackPage', hideHeader: true }
      },
      {
        path: 'forgot-password',
        loadComponent: () => import('./components/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
        data: { animation: 'ForgotPasswordPage', hideHeader: true }
      },
      {
        path: 'reset-password',
        loadComponent: () => import('./components/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent),
        data: { animation: 'ResetPasswordPage', hideHeader: true }
      }
    ]
  },
  // User dashboard routes - requires authentication
  {
    path: 'dashboard',
    loadComponent: () => import('./components/user/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
    data: { animation: 'DashboardPage', headerTitle: 'Panoul meu' }
  },
  {
    path: 'my-issues',
    loadComponent: () => import('./components/user/my-issues/my-issues.component').then(m => m.MyIssuesComponent),
    canActivate: [authGuard],
    data: { animation: 'MyIssuesPage', headerTitle: 'Problemele mele', showBackButton: true, backUrl: '/dashboard' }
  },
  {
    path: 'edit-issue/:id',
    loadComponent: () => import('./components/user/edit-issue/edit-issue.component').then(m => m.EditIssueComponent),
    canActivate: [authGuard],
    data: { animation: 'EditIssuePage', headerTitle: 'Editează problema', showBackButton: true, backUrl: '/my-issues' }
  },
  // Issue creation routes - requires authentication
  {
    path: 'create-issue',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./components/issue-creation/issue-type-selection/issue-type-selection.component').then(m => m.IssueTypeSelectionComponent),
        data: { animation: 'CreateIssuePage', headerTitle: 'Raportează o problemă', showBackButton: true, backUrl: '/bucuresti' }
      },
      {
        path: 'photo',
        loadComponent: () => import('./components/issue-creation/photo-upload/photo-upload.component').then(m => m.PhotoUploadComponent),
        data: { animation: 'PhotoUploadPage', headerTitle: 'Documentează problema', showBackButton: true, backUrl: '/create-issue' }
      },
      {
        path: 'details',
        loadComponent: () => import('./components/issue-creation/issue-details/issue-details.component').then(m => m.IssueDetailsComponent),
        data: { animation: 'IssueDetailsPage', headerTitle: 'Detalii problemă', showBackButton: true, backUrl: '/create-issue/photo' }
      },
      {
        path: 'authorities',
        loadComponent: () => import('./components/issue-creation/authority-selection/authority-selection.component').then(m => m.AuthoritySelectionComponent),
        data: { animation: 'AuthoritySelectionPage', headerTitle: 'Selectează autoritățile', showBackButton: true, backUrl: '/create-issue/details' }
      },
      {
        path: 'review',
        loadComponent: () => import('./components/issue-creation/issue-review/issue-review.component').then(m => m.IssueReviewComponent),
        data: { animation: 'IssueReviewPage', headerTitle: 'Verificare finală', showBackButton: true, backUrl: '/create-issue/authorities' }
      }
    ]
  },
  // Admin routes - requires admin role
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./components/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
        data: { animation: 'AdminDashboardPage', headerTitle: 'Panou de administrare' }
      },
      {
        path: 'approval',
        loadComponent: () => import('./components/admin/approval-interface/approval-interface.component').then(m => m.ApprovalInterfaceComponent),
        data: { animation: 'AdminApprovalPage', headerTitle: 'Aprobare probleme', showBackButton: true, backUrl: '/admin/dashboard', headerSubtitle: 'Revizuiește și aprobă sesizările comunității' }
      },
      {
        path: 'issue/:id',
        loadComponent: () => import('./components/admin/admin-issue-detail/admin-issue-detail.component').then(m => m.AdminIssueDetailComponent),
        data: { animation: 'AdminIssueDetailPage', headerTitle: 'Revizuire problemă', showBackButton: true, backUrl: '/admin/approval' }
      },
      { path: 'issues/:id', redirectTo: 'issue/:id' },
      {
        path: 'activity',
        loadComponent: () => import('./components/admin/activity-log/activity-log.component').then(m => m.ActivityLogComponent),
        data: { animation: 'AdminActivityPage', headerTitle: 'Jurnal de activitate', showBackButton: true, backUrl: '/admin/dashboard' }
      },
      {
        path: 'asistent-ai',
        loadComponent: () => import('./components/admin/admin-assistant/admin-assistant.component').then(m => m.AdminAssistantComponent),
        data: { animation: 'AdminAssistantPage', headerTitle: 'Asistent AI', showBackButton: true, backUrl: '/admin/dashboard' }
      }
    ]
  },
  // Legacy landing page. The city picker now lives on the homepage, so this
  // only exists to catch links already in the wild. In production the 301 in
  // vercel.json intercepts it before it ever reaches Angular; this route is the
  // dev-server and in-app-navigation equivalent.
  {
    path: 'location',
    redirectTo: '',
    pathMatch: 'full'
  },
  // Never linked internally — kept for inbound links and the old sitemap entry.
  {
    path: 'issues',
    redirectTo: '/bucuresti',
    pathMatch: 'full'
  },
  // Links in petitions and notification emails that were already sent, plus
  // 'admin/issues/:id' above. As with 'location', production answers these with
  // the redirects in vercel.json.
  { path: 'issues/:id', redirectTo: 'issue/:id' },
  { path: 'issue/:id/edit', redirectTo: 'edit-issue/:id' },
  {
    path: 'bucuresti',
    loadComponent: () => import('./components/city-hub/city-hub.component').then(m => m.CityHubComponent),
    data: {
      animation: 'CityHubPage',
      headerTitle: 'Probleme active',
      showFooter: true,
      seo: {
        title: 'Probleme Civice în București',
        description: 'Vezi și raportează probleme locale în București. Infrastructură, mediu, siguranță publică și alte probleme raportate de cetățeni.',
      }
    }
  },
  {
    path: 'ghid',
    children: [
      {
        path: '',
        loadComponent: () => import('./components/guides/guide-list/guide-list.component').then(m => m.GuideListComponent),
        data: {
          animation: 'GuideListPage',
          headerTitle: 'Ghid civic',
          showFooter: true,
          seo: {
            title: 'Ghid Civic',
            description: 'Ghid de participare civică. Află-ți drepturile și cum poți raporta probleme în comunitatea ta.',
          }
        }
      },
      // Listed in GUIDE_ARTICLES like any guide, but with its own component: it
      // needs a copy button and a video. Its agent playbook is the static file
      // public/ghid/asistent-ai.md, served before routing. Must stay above ':slug'.
      {
        path: 'asistent-ai',
        loadComponent: () => import('./components/guides/assistant-guide/assistant-guide.component').then(m => m.AssistantGuideComponent),
        data: {
          animation: 'AssistantGuidePage',
          headerTitle: 'Ghid civic',
          showFooter: true,
        }
      },
      {
        path: ':slug',
        loadComponent: () => import('./components/guides/guide-detail/guide-detail.component').then(m => m.GuideDetailComponent),
        data: {
          animation: 'GuideDetailPage',
          headerTitle: 'Ghid civic',
          showFooter: true,
        }
      }
    ]
  },
  {
    path: 'issue/:id',
    loadComponent: () => import('./components/issue-detail/issue-detail.component').then(m => m.IssueDetailComponent),
    data: {
      animation: 'DetailPage',
      headerTitle: 'Detalii problemă',
      showBackButton: true,
      backUrl: '/bucuresti',
      // Without this the footer is suppressed (app.ts gates on it), leaving
      // issue pages with two outbound internal links on the entire document.
      showFooter: true,
    }
  },
  {
    path: 'despre',
    loadComponent: () => import('./components/about/despre.component').then(m => m.DespreComponent),
    data: {
      animation: 'DesprePage',
      headerTitle: 'Despre Civiti',
      showFooter: true,
      seo: {
        title: 'Despre Civiti — Povestea platformei',
        description: 'Cine este în spatele Civiti, de ce a fost creată platforma, cum funcționează și cum poți contribui. Proiect independent, open source, pentru cetățenii din România.',
      }
    }
  },
  // Legal pages - public, no auth required (linked from mobile app for App Store review)
  {
    path: 'privacy',
    loadComponent: () => import('./components/legal/privacy-policy/privacy-policy.component').then(m => m.PrivacyPolicyComponent),
    data: {
      animation: 'PrivacyPage',
      showFooter: true,
      seo: {
        title: 'Politica de Confidențialitate',
        description: 'Politica de confidențialitate a platformei Civiti. Află cum colectăm, utilizăm și protejăm datele tale personale.'
      }
    }
  },
  {
    path: 'terms',
    loadComponent: () => import('./components/legal/terms/terms.component').then(m => m.TermsComponent),
    data: {
      animation: 'TermsPage',
      showFooter: true,
      seo: {
        title: 'Termeni și Condiții',
        description: 'Termenii și condițiile de utilizare a platformei Civiti pentru cetățeni și comunități.'
      }
    }
  },
  // The app stores ask for a public page like this one, usable without the app.
  {
    path: 'stergere-cont',
    loadComponent: () => import('./components/legal/account-deletion/account-deletion.component').then(m => m.AccountDeletionComponent),
    data: {
      animation: 'AccountDeletionPage',
      showFooter: true,
      seo: {
        title: 'Ștergerea Contului',
        description: 'Cum îți ștergi contul Civiti din aplicația mobilă sau prin email, ce date se șterg și ce rămâne public.'
      }
    }
  },
  // Fallback route
  {
    path: '**',
    redirectTo: ''
  }
];
