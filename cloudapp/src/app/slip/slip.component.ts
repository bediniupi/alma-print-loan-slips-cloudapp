import { Component, Input, OnInit, TemplateRef, ViewChild, ViewContainerRef } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CloudAppEventsService, CloudAppRestService } from '@exlibris/exl-cloudapp-angular-lib';
import { forkJoin, iif, of } from 'rxjs';
import { switchMap, tap, delay } from 'rxjs/operators';
import { Config, Profile } from '../../models/configuration';
import { Loan } from '../../models/loan';
import { User } from '../../models/user';
import { ConfigService } from '../../services/config.service';

@Component({
  selector: 'app-slip',
  templateUrl: './slip.component.html',
})
export class SlipComponent implements OnInit {
  @Input() profileName: string;
  profile: Profile;
  config: Config;
  loans: Loan[];
  user: User;
  library: string;
  loanFields: string[] = [];

  /* Templates */
  @ViewChild('viewContainer', { read: ViewContainerRef, static: false }) viewContainer: ViewContainerRef;
  @ViewChild('signatureTmpl', { read: TemplateRef }) signatureTmpl: TemplateRef<any>;
  @ViewChild('logoTmpl', { read: TemplateRef }) logoTmpl: TemplateRef<any>;
  @ViewChild('institutionTmpl', { read: TemplateRef }) institutionTmpl: TemplateRef<any>;
  @ViewChild('libraryTmpl', { read: TemplateRef }) libraryTmpl: TemplateRef<any>;
  @ViewChild('titleTmpl', { read: TemplateRef }) titleTmpl: TemplateRef<any>;
  @ViewChild('userTmpl', { read: TemplateRef }) userTmpl: TemplateRef<any>;
  @ViewChild('loansTmpl', { read: TemplateRef }) loansTmpl: TemplateRef<any>;
  views: { [key: string]: TemplateRef<any> } = { };

  constructor(
    private restService: CloudAppRestService,
    private configService: ConfigService,
    private eventsService: CloudAppEventsService,
    private sanitizer: DomSanitizer,
  ) { }

  ngOnInit() {
  }

  ngAfterViewInit() {
    this.views = {
      signature: this.signatureTmpl,
      logo: this.logoTmpl,
      inst_name: this.institutionTmpl,
      library_name: this.libraryTmpl,
      title: this.titleTmpl,
      patron: this.userTmpl,
      loan_list: this.loansTmpl
    }
  }

  load(profileName: string, links: string[]) {
    return this.configService.get().pipe(
      tap(config => {
        this.profile=config.profiles[profileName];
        /* Le colonne seguono l'ordine configurato; l'autore si può escludere dal profilo.
           L'elenco viene ricalcolato a ogni caricamento. */
        this.loanFields = this.profile.loan_order
          .filter(field => this.profile.display_authors || field !== 'author');
      }),
      switchMap(() => this.getLibraryName()),
      switchMap(() => forkJoin(links.map(l=>this.restService.call<Loan>(l)))),
      tap(loans => this.loans=loans),
      switchMap(loans => this.restService.call(`/users/${loans[0].user_id}`)),
      //tap(user => this.user=user),
      // modified version fo preferred name
      tap(user => {
        this.user = {
          ...user,
          preferred_full_name: this.calculatePreferredFullName(user),
          preferred_first_name: this.calculatePreferredFirstName(user),
          preferred_last_name: this.calculatePreferredLastName(user)
        };
      }),
      delay(10), /* Allow viewContainer to be instatiated */
      tap(() => {
        this.profile.order.forEach(o=>this.viewContainer.createEmbeddedView(this.views[o]));
      })
    );
  }

  styles(style: string) {
    /* Allow in-line style */
    return this.sanitizer.bypassSecurityTrustStyle(this.profile.styles[style] || '');
  }

  /* Stile di una colonna della tabella dei prestiti: stile della tabella + stile specifico della colonna
     (lo stile della colonna viene dopo, così può sovrascriverlo, es. display:none;) */
  fieldStyles(field: string) {
    const css = [this.profile.styles.table, this.profile.styles['loan_' + field]]
      .filter(Boolean)
      .join('; ');
    return this.sanitizer.bypassSecurityTrustStyle(css);
  }

  getLibraryName() {
    return iif(
      ()=>!this.library,
      this.eventsService.getInitData().pipe(
        switchMap(info=>this.restService.call(`/conf/libraries/${info.user.currentlyAtLibCode}`)),
        tap(library=>this.library=library.name)
      ),
      of(null)
    )
  }
  /* Nome (con eventuale secondo nome), usando i valori "preferred" se presenti */
  private calculatePreferredFirstName(user: User): string {
    const first = user.pref_first_name?.trim() ? user.pref_first_name : user.first_name;
    const middle = user.pref_middle_name?.trim() ? user.pref_middle_name : '';
    return [first, middle].filter(Boolean).join(' ');
  }

  /* Cognome, usando il valore "preferred" se presente */
  private calculatePreferredLastName(user: User): string {
    return user.pref_last_name?.trim() ? user.pref_last_name : user.last_name;
  }

  private calculatePreferredFullName(user: User): string {
    const first = this.calculatePreferredFirstName(user);
    const last = this.calculatePreferredLastName(user);

    // Rimuove eventuali elementi vuoti ed unisce con un solo spazio
    return [first, last].filter(Boolean).join(' ');
  }
}
