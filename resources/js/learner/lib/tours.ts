import type { Tour, TourStep } from '@/components/tour';

/**
 * Learner app tours, one per screen. Targets are `data-tour` ids; steps whose section isn't on screen are skipped
 * (e.g. the side rail on tablets vs. the bottom tab bar on phones — both carry the same `nav-*` ids).
 */

const syncStep: TourStep = {
    target: 'sync-status', icon: 'cloud-check', title: 'Works offline, syncs by itself',
    body: 'Green "Synced" means everything is saved. No internet? Keep learning: your quiz results wait on this device and upload on their own when you are back online.',
};
const settingsStep: TourStep = {
    target: 'nav-settings', icon: 'settings', title: 'Settings',
    body: 'Download content updates, choose dark or light mode, units, the narration voice, and turn these tips on or off.',
};
const helpStep: TourStep = {
    target: 'help', icon: 'interrogation', title: 'Help is always here',
    body: 'Tap the question mark on any screen to see its tips again. That is the end of the tour. Enjoy learning!',
};

const studentHome: Tour = {
    id: 'learner.home.student',
    steps: [
        { title: 'Welcome to AeroApp!', icon: 'plane-alt', body: 'This one-minute tour shows you how the app works. Tap Next to continue, or Skip if you want to explore on your own.' },
        { target: 'home-hero', icon: 'chart-histogram', title: 'Your progress at a glance', body: 'See how many tools you have viewed, quizzes you have taken, and your day streak. Open the app every day to grow your streak.' },
        { target: 'home-categories', icon: 'apps', title: 'Browse tools by category', body: 'Tap a category to see all of its tools. Each tool has a 3D model, narration, a video and safety notes.' },
        { target: 'home-recent', icon: 'eye', title: 'Pick up where you left off', body: 'Tools you open appear here, so you can find them again quickly.' },
        { target: 'nav-tools', icon: 'tools', title: 'Tools', body: 'The full tool catalogue, with search and filters.' },
        { target: 'nav-quizzes', icon: 'list-check', title: 'Quizzes & exams', body: 'Practice quizzes tell you right away if you are correct. Exams are timed and count toward your results.' },
        { target: 'nav-profile', icon: 'user', title: 'Your profile', body: 'Your details, your scores and anything still waiting to sync.' },
        syncStep, settingsStep, helpStep,
    ],
};

const instructorHome: Tour = {
    id: 'learner.home.instructor',
    steps: [
        { title: 'Welcome, instructor!', icon: 'chalkboard-user', body: 'This quick tour shows how to follow your students and guide their learning. Tap Next to continue.' },
        { target: 'instr-stats', icon: 'chart-histogram', title: 'Your classes at a glance', body: 'How many students you have, the class average, who is active, and how many attempts were submitted.' },
        { target: 'instr-spotlight', icon: 'star', title: 'Class spotlight', body: 'Feature one tool for your students. It shows at the top of their home screen. Choose it from any tool page.' },
        { target: 'instr-quizzes', icon: 'list-check', title: 'Quiz results', body: 'Open a quiz to see each student\'s best score and the questions most of them missed.' },
        { target: 'nav-students', icon: 'users', title: 'Students', body: 'Everyone in the classes you teach. Tap a student to see their progress and attempts.' },
        { target: 'nav-results', icon: 'chart-histogram', title: 'Results', body: 'Results for every quiz and exam in one place.' },
        { target: 'nav-tools', icon: 'tools', title: 'Tools', body: 'The same tool catalogue your students see, so you can teach from it.' },
        syncStep, settingsStep, helpStep,
    ],
};

const tools: Tour = {
    id: 'learner.tools',
    steps: [
        { target: 'tools-search', icon: 'search', title: 'Search for any tool', body: 'Type a tool name, a tag or what it is used for on an aircraft.' },
        { target: 'tools-categories', icon: 'apps', title: 'Filter by category', body: 'Tap a category to narrow the list. Tap it again to show everything.' },
        { target: 'tools-filters', icon: 'settings-sliders', title: 'More filters', body: 'Filter by brand or by unit system (inches or millimetres).' },
        { target: 'tools-view', icon: 'apps', title: 'Grid or list', body: 'Switch between big cards and a compact list.' },
        { target: 'tools-list', icon: 'cursor-finger', title: 'Open a tool', body: 'Tap any tool to explore it in 3D, listen to how it works, and watch its video. Everything here works offline.' },
    ],
};

const tool: Tour = {
    id: 'learner.tool',
    steps: [
        { target: 'tool-viewer', icon: 'cube', title: 'Explore it in 3D', body: 'Drag to rotate, pinch or scroll to zoom, and double-tap to reset the view.' },
        { target: 'tool-viewer-controls', icon: 'play', title: 'Animate and reset', body: 'Play the tool\'s animation to see how it moves, or reset the view if you get lost.' },
        { target: 'tool-fullscreen', icon: 'expand', title: 'Full screen', body: 'Open the 3D model full screen for a closer look.' },
        { target: 'tool-tabs', icon: 'list', title: 'Everything about this tool', body: 'Overview: what it is for. Learn: listen to how it works and how to use it. 3D parts: tap each part. Video, Care & safety, and References are here too.' },
        { target: 'tool-spotlight', icon: 'star', title: 'Spotlight it for your class', body: 'Feature this tool on your students\' home screen.' },
    ],
};

const viewer: Tour = {
    id: 'learner.viewer',
    steps: [
        { icon: 'cube', title: 'Full-screen 3D', body: 'Drag to rotate. Pinch to zoom. Twist with two fingers to roll the model. Tap the orange dots to hear what each part does.' },
        { target: 'viewer-chips', icon: 'play', title: 'Animations and parts', body: 'Play the animation, or tap a part name to jump to it and hear its description.' },
        { target: 'viewer-reset', icon: 'refresh', title: 'Reset the view', body: 'Brings the model back to its starting position.' },
        { target: 'viewer-close', icon: 'cross', title: 'Close', body: 'Go back to the tool page.' },
    ],
};

const quizzes: Tour = {
    id: 'learner.quizzes',
    steps: [
        { target: 'quizzes-quiz', icon: 'interrogation', title: 'Practice quizzes', body: 'Learn as you go: you see if you are right after every question. Take them as often as you like.' },
        { target: 'quizzes-exam', icon: 'stopwatch', title: 'Exams', body: 'Exams are timed and may limit your attempts. You see your results after you submit. They count toward your grade.' },
        { icon: 'refresh', title: 'A fresh quiz every time', body: 'Questions and answer choices are shuffled on every attempt, so you learn the material, not the order.' },
    ],
};

const quizIntro: Tour = {
    id: 'learner.quiz',
    steps: [
        { target: 'quiz-facts', icon: 'info', title: 'Before you start', body: 'How many questions there are, the time limit and the score you need to pass.' },
        { target: 'quiz-rules', icon: 'list-check', title: 'The rules', body: 'How many attempts you have left, when you see feedback, and your best score so far.' },
        { target: 'quiz-start', icon: 'play', title: 'Start when ready', body: 'For exams, the timer keeps running even if you leave the app, so start when you have time to finish.' },
        { target: 'quiz-attempts', icon: 'time-past', title: 'Your past attempts', body: 'Tap an attempt to review your answers.' },
    ],
};

const result: Tour = {
    id: 'learner.result',
    steps: [
        { target: 'result-score', icon: 'trophy', title: 'Your score', body: 'Your score, the pass mark, and whether this result has reached your instructor yet.' },
        { target: 'result-actions', icon: 'refresh', title: 'Try again or finish', body: 'Retry if you have attempts left, or tap Done to go back to your quizzes.' },
        { target: 'result-review', icon: 'search', title: 'Review your answers', body: 'See every question with the correct answer and an explanation you can listen to. Tap "Missed" to focus on what to study next.' },
    ],
};

const profile: Tour = {
    id: 'learner.profile',
    steps: [
        { target: 'profile-card', icon: 'id-badge', title: 'Your details', body: 'Your name, ID, school, and year or section.' },
        { target: 'profile-stats', icon: 'chart-histogram', title: 'Your progress', body: 'Your learning numbers, updated as you study.' },
        { target: 'profile-sync', icon: 'cloud-upload', title: 'Waiting to sync', body: 'These changes were saved while offline. They upload automatically, or tap Sync now.' },
        { target: 'profile-menu', icon: 'pencil', title: 'Edit your account', body: 'Update your profile, change your password, or open Settings.' },
    ],
};

const settings: Tour = {
    id: 'learner.settings',
    steps: [
        { target: 'settings-menu', icon: 'cloud-download', title: 'Content updates and voice', body: 'Content updates: download new tools and quizzes when your school publishes them. Voice-over: change the narration speed and voice.' },
        { target: 'settings-app', icon: 'smartphone', title: 'The app itself', body: 'Check for a newer version of the app, or install it on this device so it opens like a normal app.' },
        { target: 'settings-tips', icon: 'bulb', title: 'Tips on or off', body: 'Turn these guided tips off, or replay them all from the start.' },
        { target: 'settings-appearance', icon: 'palette', title: 'Make it yours', body: 'Light or dark mode, and inches or millimetres.' },
    ],
};

const updates: Tour = {
    id: 'learner.updates',
    steps: [
        { target: 'updates-current', icon: 'box', title: 'What you have now', body: 'The content pack on this device: how many tools and quizzes it has, and when you last checked.' },
        { target: 'updates-check', icon: 'refresh', title: 'Check for updates', body: 'See if there is something new. You choose when to download it. Your quiz history is always kept.' },
    ],
};

const students: Tour = {
    id: 'learner.students',
    steps: [
        { target: 'students-search', icon: 'search', title: 'Find a student', body: 'Search by name.' },
        { target: 'students-list', icon: 'users', title: 'Your students', body: 'Tap a student to see the tools they viewed, their attempts and their scores.' },
    ],
};

const results: Tour = {
    id: 'learner.results',
    steps: [
        { target: 'results-list', icon: 'chart-histogram', title: 'Pick a quiz', body: 'See each student\'s best score and the questions most of the class missed, so you know what to teach again.' },
    ],
};

/** The tour for a screen, by path (inside /app) and role. */
export function learnerTourFor(pathname: string, role: string | undefined): Tour | null {
    const p = pathname.replace(/\/+$/, '') || '/';
    if (p === '/') return role === 'instructor' ? instructorHome : studentHome;
    if (p === '/tools') return tools;
    if (/^\/tools\/[^/]+\/3d$/.test(p)) return viewer;
    if (/^\/tools\/[^/]+$/.test(p)) return tool;
    if (p === '/quizzes') return quizzes;
    if (/^\/quizzes\/[^/]+$/.test(p)) return quizIntro;
    if (/^\/quizzes\/[^/]+\/result\/[^/]+$/.test(p)) return result;
    if (p === '/profile') return profile;
    if (p === '/settings') return settings;
    if (p === '/settings/updates') return updates;
    if (p === '/students') return students;
    if (p === '/results') return results;
    return null;
}
