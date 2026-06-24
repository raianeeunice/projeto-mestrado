import { Routes } from '@angular/router';
import { Error } from '../auth/error';
import { AnalyzeUserStory } from './analyze-user-story';

export default [
    { path: '', component: AnalyzeUserStory },
    { path: 'error', component: Error }
] as Routes;
