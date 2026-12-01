import { EnvironmentProviders, Provider } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AngularFireDatabase } from '@angular/fire/compat/database';
import { Papa } from 'ngx-papaparse';
import { of } from 'rxjs';

import { WINDOW } from '@core/tokens/window.token';

/**
 * Shared TestBed doubles used by unit specs.
 *
 * These exist so component/service specs can be created without booting a real
 * Firebase connection, a browser {@link Window}, a Material dialog, or the
 * router. They intentionally expose only the surface the specs exercise.
 */

/** Provides the global `window` for components/services that inject the WINDOW token. */
export const windowProvider: Provider = {
  provide: WINDOW,
  useValue: window,
};

/** Minimal in-memory stand-in for AngularFire's compat `AngularFireDatabase`. */
export const angularFireDatabaseProvider: Provider = {
  provide: AngularFireDatabase,
  useValue: {
    database: {
      ref: () => ({
        push: () => ({ key: 'mock-key' }),
        set: () => Promise.resolve(),
        update: () => Promise.resolve(),
        remove: () => Promise.resolve(),
        once: () => Promise.resolve({ val: () => null }),
        orderByChild: () => ({
          equalTo: () => ({ once: () => Promise.resolve({ val: () => null }) }),
        }),
      }),
    },
    list: () => ({
      snapshotChanges: () => of([]),
      stateChanges: () => of([]),
      update: () => Promise.resolve(),
      remove: () => Promise.resolve(),
      push: () => Promise.resolve({ key: 'mock-key' }),
    }),
  },
};

/** Minimal `ActivatedRoute` double: no params, empty route data. */
export const activatedRouteProvider: Provider = {
  provide: ActivatedRoute,
  useValue: {
    data: of({}),
    params: of({}),
    queryParams: of({}),
    firstChild: null,
    snapshot: { data: {}, params: {}, queryParams: {} },
  },
};

/** Minimal `MatDialog` double for components that open dialogs. */
export const matDialogProvider: Provider = {
  provide: MatDialog,
  useValue: { open: () => ({ afterClosed: () => of(undefined) }) },
};

/** Material dialog doubles for components that are opened inside a dialog. */
export const dialogProviders: Provider[] = [
  { provide: MatDialogRef, useValue: { close: () => undefined } },
  { provide: MAT_DIALOG_DATA, useValue: {} },
];

/** Minimal `MatSnackBar` double avoiding overlay/portal setup. */
export const snackBarProvider: Provider = {
  provide: MatSnackBar,
  useValue: { open: () => ({ afterDismissed: () => of(undefined) }), dismiss: () => undefined },
};

/** Minimal `Papa` (ngx-papaparse) double. */
export const papaProvider: Provider = {
  provide: Papa,
  useValue: {
    parse: () => ({ data: [], errors: [], meta: {} }),
    unparse: () => '',
  },
};

/**
 * The full set of provider doubles usable by any spec. Sufficient for every
 * standalone component/service in the Angular app without a real backend.
 */
export const testProviders: (Provider | EnvironmentProviders)[] = [
  provideNoopAnimations(),
  provideRouter([]),
  windowProvider,
  angularFireDatabaseProvider,
  activatedRouteProvider,
  snackBarProvider,
  papaProvider,
  matDialogProvider,
  ...dialogProviders,
];
