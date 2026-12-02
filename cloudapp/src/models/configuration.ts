import { FormGroup, FormControl, FormArray } from "@angular/forms"
import { FormGroupUtil } from "@exlibris/exl-cloudapp-angular-lib"

export interface Config {
  profiles: {[key: string]: Profile}
}

export interface Profile {
  two_columns: boolean;
  display_authors: boolean;
  institution_logo: string;
  styles: {
    body: string;
    table: string;
    institution_logo: string;
    institution: string;
    library: string;
    title: string;
    user: string;
    user_last_name: string;
    user_first_name: string;
    user_id: string;
    loan_item_barcode: string;
    loan_title: string;
    loan_author: string;
    loan_loan_date: string;
    loan_due_date: string;
    loan_call_number: string;
    loans: string;
    signature: string;
  },
  labels: {
    slip_title: string;
    institution_name: string;
    date_format: string;
    signature: string;
    date_text: string;
  },
  order: string[];
  user_order: string[];
  loan_order: string[];
}

export const ORDER_FIELDS = [ 'logo', 'inst_name', 'library_name', 'title', 'patron', 'loan_list', 'signature'];

/* Elementi che compongono la riga dell'utente (riordinabili e nascondibili con CSS) */
export const USER_ORDER_FIELDS = [ 'last_name', 'first_name', 'id' ];

/* Colonne (campi) della tabella dei prestiti (riordinabili e nascondibili con CSS) */
export const LOAN_ORDER_FIELDS = [ 'item_barcode', 'title', 'author', 'loan_date', 'due_date', 'call_number' ];

export const defaultProfile: Profile = {
  two_columns: false,
  display_authors: true,
  institution_logo: "",
  labels: {
    slip_title: "Loan receipt",
    institution_name: "[MyInstitution]",
    date_format:  "dd/MM/yyyy",
    signature: "Signature ______________________",
    date_text: "Date"
  },
  styles: {
    body: "font-family: Arial, Helvetica, sans-serif;",
    table: "border:1px solid black; border-collapse: collapse; padding: 5px; margin-bottom: 10px;",
    institution_logo: "width:100px;",
    institution: "font-size: medium;",
    library: "font-size: medium;",
    title: "padding-top:10px; font-size: large;",
    user: "font-size: small; font-weight:bold;",
    user_last_name: "margin-right: 0.3em;",
    user_first_name: "margin-right: 0.3em;",
    user_id: "",
    loan_item_barcode: "",
    loan_title: "",
    loan_author: "",
    loan_loan_date: "",
    loan_due_date: "",
    loan_call_number: "",
    loans: "padding-top: 20px;",
    signature: "padding-top:50px;",
  },
  order: [...ORDER_FIELDS],
  user_order: [...USER_ORDER_FIELDS],
  loan_order: [...LOAN_ORDER_FIELDS]
}


export const defaultConfig: Config = {
  profiles: {default: defaultProfile}
}


export const profileFormGroup = (profile: Profile = defaultProfile) => FormGroupUtil.toFormGroup(profile);
export const configFormGroup = (config: Config) => FormGroupUtil.toFormGroup(config);
