import { Routes } from '@angular/router';
import { Error } from '../auth/error';
import { NotFound } from '../notfound/notfound';
import { BDD } from './bdd';
import { Checklist } from './checklist';
import { Conclusion } from './conclusion';
import { Introduction } from './introduction';
import { Invest } from './invest';
import { UserStoryQuality } from './quality';
import { SoftwareRequirements } from './software-requirements';
import { UserStory } from './user-story';

export default [
    { path: 'software-requirements', component: SoftwareRequirements },
    { path: 'user-story', component: UserStory },
    { path: 'quality', component: UserStoryQuality },
    { path: 'invest', component: Invest },
    { path: 'introduction', component: Introduction },
    { path: 'checklist', component: Checklist },
    { path: 'bdd', component: BDD },
    { path: 'conclusion', component: Conclusion },
    { path: 'error', component: Error },
    { path: 'not-found', component: NotFound }
] as Routes;
