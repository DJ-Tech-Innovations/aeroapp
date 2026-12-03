import type { Tour, TourStep } from '@/components/tour';

/**
 * Admin portal tours, one per page (keyed by Inertia component). Steps whose section isn't shown (missing permission,
 * collapsed sidebar on phones) are skipped, so each person only sees what they can use.
 */

const table = (what: string): TourStep => ({ target: 'table', icon: 'list', title: `Your ${what}`, body: `Every ${what.replace(/s$/, '')} is listed here. Use the menu at the end of a row for more actions.` });
const filters = (body: string): TourStep => ({ target: 'filters', icon: 'filter', title: 'Search and filter', body });

const dashboard: Tour = {
    id: 'admin.dashboard',
    steps: [
        { icon: 'plane-alt', title: 'Welcome to the admin portal!', body: 'This short tour shows how AeroApp works. In three steps: you build tools and quizzes, publish them as a content pack, and learners download that pack to study, even offline. Tap Next to continue.' },
        { target: 'dash-stats', icon: 'apps', title: 'Everything at a glance', body: 'How many tools, quizzes and users you have, and the overall pass rate.' },
        { target: 'page-actions', icon: 'rocket-lunch', title: 'Quick actions', body: 'Create a new tool, or review your changes and publish them to learners.' },
        { target: 'dash-activity', icon: 'chart-histogram', title: 'Quiz activity', body: 'How many quizzes and exams learners submitted each day over the last two weeks.' },
        { target: 'dash-pack', icon: 'box', title: 'Content pack', body: 'The version learners have now, and how many changes are waiting to be published.' },
        { target: 'dash-recent', icon: 'time-past', title: 'Recent activity', body: 'The latest changes made by you and your team.' },
        { target: 'dash-attention', icon: 'triangle-warning', title: 'Needs attention', body: 'The quizzes with the lowest scores. These topics may need more teaching.' },
        { target: 'admin-menu', icon: 'menu-burger', title: 'The menu', body: 'Tap here to open the menu with every section of the portal.' },
        { target: 'nav-group-content', icon: 'tools', title: 'Step 1: Content', body: 'Tools and Quizzes are where you write the learning material. Content packs is where you publish it. The Media library holds videos, photos and 3D files.' },
        { target: 'nav-group-learning', icon: 'school', title: 'Step 2: Learning', body: 'Classes group students under an instructor. Results shows every quiz and exam attempt.' },
        { target: 'nav-group-administration', icon: 'shield-check', title: 'Step 3: Administration', body: 'Add people in Users, decide what they can do in Roles & permissions, see who changed what in the Audit trail, and set up your organization in Settings.' },
        { target: 'admin-learner-app', icon: 'graduation-cap', title: 'See what learners see', body: 'Open the learner app to check your content the way students will.' },
        { target: 'admin-account', icon: 'user', title: 'Your account', body: 'Your profile, password, dark or light mode, and these tips (turn them off or replay them).' },
        { target: 'help', icon: 'interrogation', title: 'Help on every page', body: 'Click the question mark on any page to see its tips again. That is the end of the tour!' },
    ],
};

const tools: Tour = {
    id: 'admin.tools',
    steps: [
        { target: 'page-header', icon: 'tools', title: 'The tool catalogue', body: 'Every tool learners can study. Changes reach learners only after you publish a content pack.' },
        { target: 'page-actions', icon: 'add', title: 'Add tools', body: 'Create one tool at a time, or import many at once from an Excel file.' },
        filters('Search by name, or filter by category and by status (published or draft).'),
        { ...table('tools'), body: 'Click a tool to edit it. The Media column shows if it has a 3D model and a video. Drafts are not sent to learners.' },
    ],
};

const toolEdit: Tour = {
    id: 'admin.tool',
    steps: [
        { icon: 'pencil', title: 'Editing a tool', body: 'A tool page has a few sections. Fill them in from top to bottom, then save. Here is what each one is for.' },
        { target: 'section-identity', icon: 'id-badge', title: 'Identity', body: 'Name, category, brand and model: how learners find the tool.' },
        { target: 'section-content', icon: 'book-alt', title: 'Learning content', body: 'What the tool is for, how it works, how to use it, maintenance and safety. Learners can listen to all of this.' },
        { target: 'section-model', icon: 'cube', title: '3D model & parts', body: 'Use a GLB file, or generate a 3D model from photos. Then place numbered points on the parts learners should know.' },
        { target: 'section-voice', icon: 'volume', title: 'Voice-over', body: 'Leave it empty and the app reads your text aloud automatically.' },
        { target: 'section-video', icon: 'video-camera', title: 'Video tutorial', body: 'Add a video from the Media library. It is saved on learners\' devices so it plays offline.' },
        { target: 'section-refs', icon: 'books', title: 'References', body: 'At least one source, like an FAA handbook or the manufacturer\'s manual.' },
        { target: 'editor-outline', icon: 'list', title: 'Jump to a section', body: 'Click a section name to scroll straight to it.' },
        { target: 'editor-save', icon: 'disk', title: 'Publish switch and save', body: '"Include in next pack" on means learners get this tool in the next content pack. Off keeps it as a draft. Remember to save!' },
    ],
};

const toolImport: Tour = {
    id: 'admin.tools.import',
    steps: [
        { target: 'import-steps', icon: 'file-excel', title: 'Import from Excel', body: 'Download the template (or export your current tools), then fill in one row per tool.' },
        { target: 'import-upload', icon: 'upload', title: 'Check, then import', body: '"Check file" only reads the workbook and lists any problems. Nothing is saved until you click Import.' },
    ],
};

const quizzes: Tour = {
    id: 'admin.quizzes',
    steps: [
        { target: 'page-header', icon: 'list-check', title: 'Quizzes and exams', body: 'Quizzes give instant feedback for practice. Exams are timed, submit automatically when time runs out, and can limit attempts.' },
        { target: 'page-actions', icon: 'add', title: 'Create one', body: 'Start a new quiz or exam.' },
        filters('Show only quizzes or only exams, or search by title.'),
        table('quizzes'),
    ],
};

const quizEdit: Tour = {
    id: 'admin.quiz',
    steps: [
        { target: 'quiz-settings', icon: 'settings-sliders', title: 'Quiz or exam?', body: 'Choose the type, time limit, pass mark and number of attempts. You can also draw a random set of questions from a larger pool.' },
        { target: 'quiz-questions', icon: 'interrogation', title: 'Questions', body: 'Click a question to open it. Add the choices, mark the correct one, and write a short explanation learners see afterwards.' },
        { target: 'quiz-add', icon: 'add', title: 'Add a question', body: 'Questions and choices are shuffled for every attempt, so their order here does not matter.' },
        { target: 'page-actions', icon: 'disk', title: 'Save', body: 'Save your work. Like tools, quizzes reach learners in the next content pack.' },
    ],
};

const packs: Tour = {
    id: 'admin.packs',
    steps: [
        { target: 'page-header', icon: 'box', title: 'Content packs', body: 'A pack is a snapshot of every published tool and quiz. Learners download it once, then it works fully offline.' },
        { target: 'pack-publish', icon: 'rocket-lunch', title: 'Publish your changes', body: 'See what changed since the last pack, give it a version number, and publish. "Min. app version" is the app version learners need. Leave it as suggested.' },
        { ...table('packs'), body: 'Every published version. Withdraw a pack if something is wrong. Learners will not be offered it.' },
    ],
};

const media: Tour = {
    id: 'admin.media',
    steps: [
        { target: 'media-upload', icon: 'cloud-upload', title: 'Upload files', body: 'Drop videos, photos, audio or GLB 3D models here, or click to browse.' },
        filters('Search by file name, or show only videos, images or audio.'),
        { icon: 'link', title: 'Use them in tools', body: 'Copy a file\'s path and paste it into a tool\'s video or 3D section. Learners download the files their pack uses.' },
    ],
};

const classes: Tour = {
    id: 'admin.classes',
    steps: [
        { target: 'page-header', icon: 'school', title: 'Classes', body: 'A class groups students under one instructor. Instructors only see results for students in their classes.' },
        { target: 'page-actions', icon: 'add', title: 'New class', body: 'Create a class and choose its instructor.' },
        filters('Search for a class by name.'),
        { target: 'classes-list', icon: 'school', title: 'Your classes', body: 'Click a class to see its students and add or remove people.' },
    ],
};

const classShow: Tour = {
    id: 'admin.class',
    steps: [
        { target: 'class-stats', icon: 'chart-histogram', title: 'Class summary', body: 'How many students are in the class, their average score and how many attempts they have submitted.' },
        { target: 'page-actions', icon: 'user-add', title: 'Manage the class', body: 'Add students, rename the class or change its instructor.' },
        { ...table('students'), body: 'Each student\'s progress. Removing someone from a class keeps their account and results.' },
    ],
};

const results: Tour = {
    id: 'admin.results',
    steps: [
        { target: 'page-header', icon: 'chart-histogram', title: 'Results', body: 'Every quiz and exam attempt learners have synced. Scores are checked again on the server.' },
        filters('Filter by quiz, class or result, or search for a student.'),
        table('attempts'),
    ],
};

const users: Tour = {
    id: 'admin.users',
    steps: [
        { target: 'page-header', icon: 'users', title: 'Users', body: 'Everyone who can sign in: students, instructors and staff.' },
        { target: 'page-actions', icon: 'user-add', title: 'Add a user', body: 'Create an account and choose their roles. Students can also get a year level and section.' },
        filters('Search by name or email, or filter by role, year level and status.'),
        { ...table('users'), body: 'Click someone to edit their details, roles or password. You can also turn an account off without deleting it.' },
    ],
};

const roles: Tour = {
    id: 'admin.roles',
    steps: [
        { target: 'roles-list', icon: 'shield-check', title: 'Roles', body: 'A role is a named set of permissions. Built-in roles cannot be deleted. Pick one to see what it allows.' },
        { target: 'roles-permissions', icon: 'key', title: 'Permissions', body: 'Tick what this role can do, then save. Everyone with this role gets the change.' },
        { target: 'page-actions', icon: 'add', title: 'New role', body: 'Create your own role. You can start from a copy of an existing one.' },
    ],
};

const audit: Tour = {
    id: 'admin.audit',
    steps: [
        { target: 'page-header', icon: 'time-past', title: 'Audit trail', body: 'A permanent record of who changed what, and when.' },
        filters('Search for a person or a subject, or filter by type of action.'),
        table('entries'),
    ],
};

const settings: Tour = {
    id: 'admin.settings',
    steps: [
        { target: 'settings-tabs', icon: 'settings', title: 'Organization settings', body: 'Your organization\'s name and tagline, the sign-in screen message, and the optional AI services that help you build 3D models. Changes apply to everyone right away.' },
    ],
};

const account: Tour = {
    id: 'admin.account',
    steps: [
        { target: 'page-header', icon: 'user', title: 'My account', body: 'Update your name, email and password here.' },
        { target: 'account-tips', icon: 'bulb', title: 'Guided tips', body: 'Turn these tips off, or replay them all from the start.' },
    ],
};

const BY_PAGE: Record<string, Tour> = {
    'admin/dashboard': dashboard, 'admin/tools/index': tools, 'admin/tools/edit': toolEdit, 'admin/tools/import': toolImport,
    'admin/quizzes/index': quizzes, 'admin/quizzes/edit': quizEdit, 'admin/packs': packs, 'admin/media': media,
    'admin/classes/index': classes, 'admin/classes/show': classShow, 'admin/results': results, 'admin/users/index': users,
    'admin/roles': roles, 'admin/audit': audit, 'admin/settings': settings, 'admin/account': account,
};

export const adminTourFor = (component: string): Tour | null => BY_PAGE[component] ?? null;
