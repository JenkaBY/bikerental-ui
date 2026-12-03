/// <reference types="@angular/localize" />

import { bootstrapApplication } from '@angular/platform-browser';
import { rememberLocaleFromBase } from '@bikerental/shared';
import { appConfig } from './app/app.config';
import { App } from './app/app';

rememberLocaleFromBase();
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
