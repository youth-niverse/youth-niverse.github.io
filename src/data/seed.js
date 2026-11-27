import { photos } from './photos.js';

// Starter content for Youth-niverse.
// Used in two places:
//  1. demo mode (no Supabase configured) loads it into the browser;
//  2. scripts/build-seed.mjs turns it into SQL appended to supabase/schema.sql.
// Seeded items have no author and show as "Youth-niverse team".

export const seedTools = [
  {
    name: 'ChatGPT', url: 'https://chatgpt.com', category: 'assistants', pricing: 'freemium',
    summary: 'General-purpose AI assistant for drafting, brainstorming, explaining topics and working with files.',
    use_cases: 'Draft a first version of a session plan or an energiser, then adapt it to your group.\nRewrite an info letter for parents in simpler language.\nRole-play a difficult conversation with a participant before you have it.',
    tags: ['planning', 'writing'],
  },
  {
    name: 'Claude', url: 'https://claude.ai', category: 'assistants', pricing: 'freemium',
    summary: 'AI assistant that is strong with long documents, careful writing and small interactive tools.',
    use_cases: 'Upload a long programme guide or call text and ask what it means for your project idea.\nTurn workshop notes into a clear report structure.\nCreate a simple interactive quiz or checklist page to share with a group.',
    tags: ['documents', 'writing'],
  },
  {
    name: 'Gemini', url: 'https://gemini.google.com', category: 'assistants', pricing: 'freemium',
    summary: 'Google\'s AI assistant, connected to Google Workspace tools like Docs, Gmail and Drive.',
    use_cases: 'Summarise long email threads with partners before a project meeting.\nBrainstorm activity ideas directly inside a shared Google Doc.\nAsk for a first translation of a short text, then have a native speaker check it.',
    tags: ['google', 'planning'],
  },
  {
    name: 'Microsoft Copilot', url: 'https://copilot.microsoft.com', category: 'assistants', pricing: 'freemium',
    summary: 'Microsoft\'s AI assistant, also built into Word, PowerPoint, Excel and Teams in many organisations.',
    use_cases: 'Draft a first slide deck for a training from your outline.\nClean up and summarise a participant registration spreadsheet without sharing it outside your organisation\'s account.\nPrepare meeting minutes from your notes.',
    tags: ['office', 'planning'],
  },
  {
    name: 'Perplexity', url: 'https://www.perplexity.ai', category: 'research', pricing: 'freemium',
    summary: 'AI search engine that answers questions with links to the sources it used.',
    use_cases: 'Collect background information for a workshop topic and check every source it links.\nFind recent examples and articles to start a discussion.\nShow young people how to compare an AI answer with its sources.',
    tags: ['search', 'sources'],
  },
  {
    name: 'NotebookLM', url: 'https://notebooklm.google.com', category: 'research', pricing: 'freemium',
    summary: 'Upload your own sources and ask questions that are answered only from them, with citations.',
    use_cases: 'Load a programme guide, your project application and partner documents, then ask questions about them.\nGenerate a study guide or FAQ for participants from your training materials.\nCreate an audio overview of a long report for people who prefer listening.',
    tags: ['documents', 'sources'],
  },
  {
    name: 'Elicit', url: 'https://elicit.com', category: 'research', pricing: 'freemium',
    summary: 'Research assistant that finds academic papers and summarises their findings.',
    use_cases: 'Find research on youth participation or digital youth work for a project rationale.\nCompare what several studies say about a method before you use it.',
    tags: ['research', 'evidence'],
  },
  {
    name: 'DeepL', url: 'https://www.deepl.com', category: 'writing', pricing: 'freemium',
    summary: 'High-quality machine translation for texts and whole documents in many languages.',
    use_cases: 'Translate infopacks and schedules for multilingual exchanges.\nHelp participants read materials in their own language.\nAlways ask a speaker of the language to check important texts.',
    tags: ['translation', 'multilingual'],
  },
  {
    name: 'Google Translate', url: 'https://translate.google.com', category: 'writing', pricing: 'free',
    summary: 'Free translation for text, documents, websites, camera images and spoken conversations.',
    use_cases: 'Use conversation mode on a phone when participants do not share a language.\nPoint the camera at a sign or menu during a mobility.\nGet a rough idea of a partner\'s message before you reply.',
    tags: ['translation', 'mobile'],
  },
  {
    name: 'Goblin Tools', url: 'https://goblin.tools', category: 'accessibility', pricing: 'free',
    summary: 'Small, simple tools that break tasks into steps, change the tone of a text and estimate time, designed with neurodivergent people in mind.',
    use_cases: 'Break a big task like "prepare the exchange" into small steps with a young person.\nCheck how a message might sound to the reader before sending it.\nTurn messy notes into a clear to-do list.',
    tags: ['neurodiversity', 'planning'],
  },
  {
    name: 'Be My Eyes', url: 'https://www.bemyeyes.com', category: 'accessibility', pricing: 'free',
    summary: 'App for blind and low-vision people with AI image descriptions and volunteer video calls.',
    use_cases: 'Support visually impaired participants in reading printed materials or signs.\nUse it as an example when talking with young people about AI that removes barriers.',
    tags: ['visual impairment', 'mobile'],
  },
  {
    name: 'ElevenLabs', url: 'https://elevenlabs.io', category: 'video-audio', pricing: 'freemium',
    summary: 'Realistic AI voices for text-to-speech, dubbing and audio content in many languages.',
    use_cases: 'Create audio versions of texts for participants who find reading hard.\nProduce a short podcast intro or audio guide for your project.\nOnly clone a voice with that person\'s clear written consent.',
    tags: ['text-to-speech', 'podcast'],
  },
  {
    name: 'Canva', url: 'https://www.canva.com', category: 'images', pricing: 'freemium',
    summary: 'Design tool for posters, social media posts and presentations, with built-in AI features for text and images.',
    use_cases: 'Make promotion visuals for your activity with young people.\nResize one design for Instagram, a poster and a certificate.\nEligible non-profit organisations can apply for Canva\'s non-profit programme.',
    tags: ['design', 'visibility'],
  },
  {
    name: 'Adobe Firefly', url: 'https://firefly.adobe.com', category: 'images', pricing: 'freemium',
    summary: 'Adobe\'s image generator for creating and editing pictures from text descriptions.',
    use_cases: 'Create illustrations for a workshop or a story-telling activity.\nCompare generated and real photos in a media-literacy session.\nLabel AI-generated images clearly when you publish them.',
    tags: ['images', 'creativity'],
  },
  {
    name: 'Gamma', url: 'https://gamma.app', category: 'presentations', pricing: 'freemium',
    summary: 'Creates presentations, documents and simple web pages from an outline or a prompt.',
    use_cases: 'Turn a session outline into a first slide deck in minutes, then edit it.\nCreate a one-page project summary to share with partners.',
    tags: ['slides', 'visibility'],
  },
  {
    name: 'Napkin AI', url: 'https://www.napkin.ai', category: 'presentations', pricing: 'freemium',
    summary: 'Turns written text into diagrams, flowcharts and visuals you can edit.',
    use_cases: 'Visualise your project\'s timeline or the steps of a method.\nMake a training handout easier to scan with a diagram.',
    tags: ['diagrams', 'handouts'],
  },
  {
    name: 'Suno', url: 'https://suno.com', category: 'video-audio', pricing: 'freemium',
    summary: 'Creates songs with lyrics and vocals from a short description.',
    use_cases: 'Write a group song about the exchange with participants\' own lyrics.\nStart a conversation about creativity, authorship and copyright in the age of AI.',
    tags: ['music', 'creativity'],
  },
  {
    name: 'CapCut', url: 'https://www.capcut.com', category: 'video-audio', pricing: 'freemium',
    summary: 'Video editor for phone and desktop with automatic captions and many AI editing features.',
    use_cases: 'Let participants edit short videos about their activity on their phones.\nAdd automatic captions so videos are accessible, and check them for errors.',
    tags: ['video', 'captions'],
  },
  {
    name: 'Descript', url: 'https://www.descript.com', category: 'video-audio', pricing: 'freemium',
    summary: 'Edit audio and video by editing the written transcript; good for podcasts and interviews.',
    use_cases: 'Produce a youth podcast where young people edit their own episodes.\nRemove filler words and create a transcript for accessibility.',
    tags: ['podcast', 'transcripts'],
  },
  {
    name: 'Otter.ai', url: 'https://otter.ai', category: 'productivity', pricing: 'freemium',
    summary: 'Records meetings and creates live transcripts, summaries and action items.',
    use_cases: 'Get a transcript of an online partner meeting.\nAlways tell everyone that the meeting is being recorded and transcribed, and ask for consent.',
    tags: ['meetings', 'notes'],
  },
  {
    name: 'Miro', url: 'https://miro.com', category: 'productivity', pricing: 'freemium',
    summary: 'Online whiteboard for workshops, with AI that can cluster and summarise sticky notes.',
    use_cases: 'Run an online brainstorming session with partners in different countries.\nCluster participants\' ideas after a world café and summarise the themes.',
    tags: ['online workshops', 'collaboration'],
  },
  {
    name: 'Padlet', url: 'https://padlet.com', category: 'productivity', pricing: 'freemium',
    summary: 'Shared boards where groups post text, photos, links and videos, with AI helpers to set up boards.',
    use_cases: 'Collect daily reflections during an exchange on one shared wall.\nCreate a resource board for participants before they travel.',
    tags: ['collaboration', 'reflection'],
  },
  {
    name: 'Mentimeter', url: 'https://www.mentimeter.com', category: 'learning', pricing: 'freemium',
    summary: 'Interactive presentations with live polls, word clouds and quizzes, plus an AI builder.',
    use_cases: 'Check the energy and expectations of a group at the start of a training.\nRun anonymous polls on sensitive topics so everyone can answer honestly.',
    tags: ['polls', 'participation'],
  },
  {
    name: 'Kahoot!', url: 'https://kahoot.com', category: 'learning', pricing: 'freemium',
    summary: 'Game-based quizzes played on phones, with AI that helps create questions.',
    use_cases: 'Make a fun quiz about the host country or the project topic.\nRecap the day with a short quiz before the evening programme.',
    tags: ['quiz', 'energiser'],
  },
  {
    name: 'MagicSchool', url: 'https://www.magicschool.ai', category: 'learning', pricing: 'freemium',
    summary: 'A set of AI tools for educators: lesson plans, rubrics, texts at different levels and more.',
    use_cases: 'Adapt a text to several reading levels for a mixed group.\nCreate a rubric for a youth project presentation.\nMade for school teachers, so adapt outputs to non-formal learning.',
    tags: ['education', 'differentiation'],
  },
  {
    name: 'Lovable', url: 'https://lovable.dev', category: 'app-builders', pricing: 'freemium',
    summary: 'Build web apps and websites by describing them in a chat, without writing code yourself.',
    use_cases: 'Prototype an app idea with young people in a single workshop.\nBuild a simple website for a youth initiative and keep improving it by chatting.',
    tags: ['no-code', 'prototyping'],
  },
  {
    name: 'Base44', url: 'https://base44.com', category: 'app-builders', pricing: 'freemium',
    summary: 'Creates working apps with a database and user accounts from a written description.',
    use_cases: 'Build a sign-up or volunteer-matching tool for a local youth project.\nTurn a paper process, like borrowing equipment, into a small app.',
    tags: ['no-code', 'apps'],
  },
  {
    name: 'Emergent', url: 'https://emergent.sh', category: 'app-builders', pricing: 'freemium',
    summary: 'An AI platform where agents plan, build and deploy full-stack apps from your description.',
    use_cases: 'Go from a youth council\'s idea to a working prototype.\nLearn the steps of product development: brief, build, test, improve.',
    tags: ['no-code', 'agents'],
  },
  {
    name: 'Claude Code', url: 'https://claude.com/claude-code', category: 'app-builders', pricing: 'paid',
    summary: 'AI coding agent that writes, runs and fixes real code from instructions. Youth-niverse itself was built with it.',
    use_cases: 'Build and maintain a real website or tool with a volunteer who is comfortable with a terminal.\nAsk it to explain existing code so a new volunteer can take over a project.',
    tags: ['coding', 'agents'],
  },
  {
    name: 'Grammarly', url: 'https://www.grammarly.com', category: 'writing', pricing: 'freemium',
    summary: 'Checks grammar, spelling, clarity and tone, and can rewrite text with generative AI.',
    use_cases: 'Polish an application or report you wrote in your second language.\nChange the tone of an email to partners, from casual to formal.\nDo not paste participants\' personal data into it.',
    tags: ['grammar', 'tone'],
  },
  {
    name: 'QuillBot', url: 'https://quillbot.com', category: 'writing', pricing: 'freemium',
    summary: 'Paraphrases and improves sentences, with grammar checking and summaries.',
    use_cases: 'Rephrase a complicated paragraph in simpler words for a handout.\nShow young people how paraphrasing tools work and talk about honesty in schoolwork.',
    tags: ['paraphrasing', 'simplify'],
  },
  {
    name: 'Midjourney', url: 'https://www.midjourney.com', category: 'images', pricing: 'paid',
    summary: 'Image generator known for rich, detailed and visually polished results.',
    use_cases: 'Create illustrations for a campaign or a storytelling activity.\nCheck the age limits and terms before using it with young people, and label AI images when you publish them.',
    tags: ['images', 'campaigns'],
  },
  {
    name: 'Dovetail', url: 'https://dovetail.com', category: 'research', pricing: 'freemium',
    summary: 'Tags and groups common themes from interview transcripts and open-ended survey answers.',
    use_cases: 'Find the main needs in answers from a youth consultation or focus group.\nRemove names and identifying details before you upload anything.',
    tags: ['surveys', 'analysis'],
  },
  {
    name: 'Fireflies.ai', url: 'https://fireflies.ai', category: 'productivity', pricing: 'freemium',
    summary: 'Joins online meetings to record, transcribe and summarise them, with action items.',
    use_cases: 'Keep notes and action points from online partner meetings.\nAlways tell everyone the meeting is recorded and ask for their agreement.',
    tags: ['meetings', 'notes'],
  },
  {
    name: 'Notion AI', url: 'https://www.notion.com', category: 'productivity', pricing: 'freemium',
    summary: 'A workspace for notes, wikis and project plans, with AI to write, summarise and search your team\'s knowledge.',
    use_cases: 'Build a shared team space for prompts, tools and lessons learned, as the guide suggests.\nSummarise long project documents for a new team member.',
    tags: ['knowledge base', 'teamwork'],
  },
  {
    name: 'Make', url: 'https://www.make.com', category: 'automation', pricing: 'freemium',
    summary: 'Connects apps and automates workflows visually, for example from a sign-up form to a spreadsheet and an email.',
    use_cases: 'Send a confirmation email automatically when someone registers for your activity.\nCollect feedback form answers in one sheet.\nCheck where participants\' data is stored before connecting services.',
    tags: ['workflows', 'no-code'],
  },
  {
    name: 'Zapier', url: 'https://zapier.com', category: 'automation', pricing: 'freemium',
    summary: 'Automates repetitive tasks between thousands of web services.',
    use_cases: 'Post new events from your calendar to your team chat.\nSave email attachments from partners to a shared folder automatically.',
    tags: ['workflows', 'no-code'],
  },
  {
    name: 'n8n', url: 'https://n8n.io', category: 'automation', pricing: 'freemium',
    summary: 'Open-source workflow automation for more advanced flows, including AI steps. Can be self-hosted.',
    use_cases: 'Build an automated flow that sorts and summarises incoming applications, with a human making every decision.\nSelf-host it if your organisation needs to keep data in its own systems.',
    tags: ['workflows', 'open source'],
  },
  {
    name: 'Runway', url: 'https://runwayml.com', category: 'video-audio', pricing: 'freemium',
    summary: 'AI tools to generate and edit video.',
    use_cases: 'Experiment with short creative videos in a media workshop.\nUse it to discuss how realistic AI video has become and how to verify what we see.',
    tags: ['video', 'media literacy'],
  },
];

export const seedThreads = [
  {
    title: 'Welcome to Youth-niverse: introduce yourself here',
    category: 'introduction',
    pinned: true,
    body: 'This is where everyone says hello. Reply with a short introduction so others can find you:\n\n1. Your name and the country you work in\n2. What kind of youth work you do (youth centre, exchanges, trainings, street work, online...)\n3. One thing you would like to learn about AI, and one thing you could share\n\nIt is fine to write in simple English. Nobody here is judging your grammar.',
  },
  {
    title: 'Which AI tool saved you the most time this month?',
    category: 'question',
    pinned: false,
    body: 'Tell us the tool, the task and how you checked the result. Short answers are welcome. If the tool is not yet in the AI tools section, add it there too so others can find it.',
  },
  {
    title: 'How do you tell participants when you use AI?',
    category: 'good-practice',
    pinned: false,
    body: 'Some youth workers add a line to the infopack, some say it at the start of the activity, some label every AI image. What works for you, and how do young people react? Share your wording if you have a good one.',
  },
  {
    title: 'What should Youth-niverse add next?',
    category: 'idea',
    pinned: false,
    body: 'The platform grows with its users. Ideas so far: an events calendar, versions in more languages, a mentoring corner for new youth workers, monthly online meet-ups. Add your idea or vote for one by replying.',
  },
  {
    title: 'Post trainings, exchanges and calls for partners here',
    category: 'opportunity',
    pinned: false,
    body: 'Looking for partners for a project, or have free places in a training? Start a new thread in the Opportunities category with: what it is, where and when, who can apply, the deadline and a link.',
  },
];

// Files shipped with the website in public/materials (built by scripts/build-materials.mjs).
export const seedResources = [
  {
    title: 'AI Guide for Youth Organizations (project guide)',
    description: 'The project guide in full, as designed by our team: why AI matters in youth work, ethical and responsible use, AI tools, practical instructions for prompting and checking outputs, case studies and good practices, how to tell AI from reality, AI implementation plans for NGOs, and methods to engage young people through AI. 54 pages. You can also read it chapter by chapter in the Guide section.',
    kind: 'guide', language: 'en', topics: ['AI literacy', 'Digital youth work', 'Ethics', 'Erasmus+'],
    bundled_path: 'materials/ai-guide-for-youth-organizations.pdf', file_name: 'AI-Guide-for-Youth-Organizations.pdf', file_type: 'application/pdf',
  },
  {
    title: 'Prompt cards for youth workers',
    description: '24 ready-to-use prompts in four groups: planning activities, working with participants, communication and visibility, reflection and recognition. Print them, cut them out and use them in team meetings or trainings.',
    kind: 'toolkit', language: 'en', topics: ['AI literacy', 'Non-formal education'],
    bundled_path: 'materials/prompt-cards.pdf', file_name: 'prompt-cards.pdf', file_type: 'application/pdf',
  },
  {
    title: 'Real or fake? A workshop on AI-generated media',
    description: 'A 90-minute session plan for young people aged 14 to 19 about AI-generated images, voices and deepfakes, with a timed agenda, debrief questions, adaptations and safeguarding notes.',
    kind: 'activity', language: 'en', topics: ['Media literacy', 'Online safety', 'AI literacy'],
    bundled_path: 'materials/workshop-real-or-fake.pdf', file_name: 'workshop-real-or-fake.pdf', file_type: 'application/pdf',
  },
  {
    title: 'Build a mini app with AI in 3 hours',
    description: 'Workshop plan for young people or youth workers with no coding experience. Groups write an app brief, build a prototype with an AI app builder and present it, with an ethics and data checklist.',
    kind: 'activity', language: 'en', topics: ['Digital youth work', 'Participation', 'Entrepreneurship'],
    bundled_path: 'materials/workshop-build-an-app.pdf', file_name: 'workshop-build-an-app.pdf', file_type: 'application/pdf',
  },
  {
    title: 'AI use policy template for youth organisations',
    description: 'An editable Word template to write your organisation\'s rules for using AI: principles, allowed and not allowed uses, data protection, working with minors, transparency and training. A starting point, not legal advice.',
    kind: 'template', language: 'en', topics: ['Ethics', 'Online safety'],
    bundled_path: 'materials/ai-policy-template.docx', file_name: 'ai-policy-template.docx', file_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  },
  {
    title: 'Checklist: safe and ethical AI in youth activities',
    description: 'A one-page checklist for before, during and after an activity that uses AI, plus questions for your organisation.',
    kind: 'worksheet', language: 'en', topics: ['Ethics', 'Online safety', 'Inclusion'],
    bundled_path: 'materials/safe-ai-checklist.pdf', file_name: 'safe-ai-checklist.pdf', file_type: 'application/pdf',
  },
];

// Photos shipped with the website in public/gallery (see scripts/build-photos.mjs).
export const seedPhotos = photos.map(({ team, ...p }) => p);

// Photo used on the homepage "Built by youth workers, with AI" section.
const team = photos.find((p) => p.team);
export const teamPhoto = team ? {
  src: team.bundled_path, width: team.width, height: team.height,
  alt: 'Our international team working together on laptops around a wooden table while building the platform',
  caption: 'Us, building this platform during the mobility',
} : null;
