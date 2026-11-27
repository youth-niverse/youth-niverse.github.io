// Youth-niverse guide content: metadata and illustrative case studies.
// Chapters are intentionally empty (the guide itself is provided separately).
// Content strings are Markdown inside template literals.

export const guideMeta = {
  title: 'AI in youth work: a practical guide',
  lead: 'A practical and honest guide for youth workers who want to use artificial intelligence with care. Learn what AI can and cannot do, try it in your activities, and keep young people safe.',
  updated: '2026-11',
};

export const chapters = [];

export const caseStudies = [
  {
    slug: 'multilingual-exchange',
    title: 'Breaking language barriers in a multilingual youth exchange',
    summary: 'A youth exchange with five languages used translation tools to include everyone, without letting the tools take over.',
    setting: { format: 'Youth exchange', ageGroup: '16–22', duration: '9 days' },
    tools: ['DeepL', 'ChatGPT', 'Canva'],
    body: `## Context

A youth exchange on sustainable lifestyles brought together 30 young people aged 16–22 from five countries. The partner groups came from a youth centre in a mid-sized town, a rural youth club and three small NGOs. English was the working language, but levels varied from fluent to a few words.

## The challenge

In the preparation meeting, the team realised that a few confident English speakers could dominate the discussions. Others might stay silent, not because they had nothing to say, but because they could not say it in English. Some participants from the rural youth club had never travelled abroad, and language was their biggest worry.

## What they did

1. **Before the exchange**, the team used DeepL to translate the info pack, the daily schedule and the safety rules into all five languages. A group leader fluent in each language checked every translation.
2. They used ChatGPT to draft a short glossary of key words for each workshop, such as "carbon footprint" and "upcycling", in simple English. They translated it and designed one-page cards in Canva.
3. **During the exchange**, participants could use translation apps on their phones in small-group work. Each group also had a "language buddy".
4. In reflection groups, participants could speak their own language. Group leaders summarised the main points in English for everyone.
5. The team agreed a group rule: anyone could say "Slower, please" or "Simpler, please" at any time.
6. They added non-verbal methods, such as drawing, theatre and photo-based discussions, so that language was not the only way to take part.

## Tools used

- **DeepL** for translating documents before the exchange.
- **ChatGPT** for drafting glossaries and simple-English instructions.
- **Canva** for glossary cards and visual schedules.
- Translation apps on participants' own phones.

## What changed

Group leaders noticed that quieter participants spoke more in small groups, especially when they could prepare their thoughts in their own language first. The translated info pack meant fewer anxious questions before departure. In the final evaluation, several participants wrote that being allowed to use their own language made them braver about trying English too.

## Watch out for

- **Translation errors.** One translated safety rule had a completely different meaning. The human check caught it.
- **Phones as walls.** At first, some participants hid behind their phones. The team introduced phone-free times for energisers and meals.
- **Privacy.** Participants agreed not to translate other people's private messages or conversations without asking.
- **Unequal access.** Not everyone had mobile data abroad. Venue Wi-Fi and a few shared devices helped.

## Try it yourself

- Translate your next info pack with an AI tool, and ask a fluent speaker to check it.
- Create a one-page visual glossary for your workshop topic.
- Agree on a "Slower, please" rule with your group on day one.
- Plan at least one non-verbal method every day.`,
  },
  {
    slug: 'real-or-fake-workshop',
    title: 'Real or fake? A media-literacy workshop with teenagers',
    summary: 'A youth centre ran two workshops where 14–17-year-olds learned to question AI-generated images and deepfakes through games and discussion.',
    setting: { format: 'Youth centre workshop', ageGroup: '14–17', duration: '2 sessions of 90 minutes' },
    tools: ['ChatGPT', 'Gemini'],
    body: `## Context

A youth centre in a mid-sized town runs open activities after school. Youth workers noticed that teenagers often shared surprising images and videos and argued about whether they were real. There had also been rumours about an edited photo of a student from a local school.

## The challenge

The youth workers wanted to build critical skills without frightening the young people or lecturing them. They also had to be careful: some participants might have personal experience of online harassment or image-based abuse.

## What they did

1. They prepared 20 images. Half were real photos from free stock libraries. Half were made by the youth workers with an AI image generator. None showed real, identifiable people.
2. Session one started with a "Real or fake?" game. Small groups voted on each image and explained their reasons.
3. The youth workers revealed the answers. Many confident guesses were wrong. The group discussed which clues helped and which misled them.
4. They introduced a four-step habit: stop, check the source, look for other sources, trace the original. Participants practised it with a reverse image search.
5. In session two, the group suggested prompts for fictional scenes, and a youth worker generated the images on the centre's account. Everyone discussed when this is fun and when it becomes harmful.
6. The workshop closed with a calm conversation about deepfake abuse, consent and where to get help. Everyone received a card with local support contacts.

## Tools used

- **ChatGPT** and **Gemini** for generating the AI images, used only on the youth workers' accounts.
- A reverse image search in a regular search engine.
- A projector and printed image cards.

## What changed

Participants realised that their eyes alone were not reliable. Many said they would check before sharing. In the weeks after the workshop, youth workers heard young people using the four steps in conversations at the centre. Two participants asked to help run the workshop for a younger group.

## Watch out for

- **Real people.** Never generate fakes of real people, including celebrities and politicians.
- **Disclosures.** Have a safeguarding plan and a trained person in the room. A young person may share a painful experience.
- **False confidence.** Don't promise that "you can always spot a fake". Focus on checking sources and context.
- **Age limits.** Check the minimum age in each tool's terms before participants use it themselves.
- **Clean up.** Label all generated images during the workshop and delete them afterwards.

## Try it yourself

- Use the "Real or fake?" workshop plan in the Youth-niverse materials.
- Start with a game, not a lecture.
- Prepare a short list of local help services before the session.
- Invite participants who enjoyed it to become peer educators.`,
  },
  {
    slug: 'reflection-diaries',
    title: "Learning diaries that keep participants' own words",
    summary: 'A volunteering project used AI to prepare better reflection questions, while volunteers wrote their Youthpass in their own voice.',
    setting: { format: 'European Solidarity Corps volunteering', ageGroup: '18–30', duration: '10 months' },
    tools: ['Claude', 'DeepL'],
    body: `## Context

A host organisation running a community centre welcomed four volunteers through the European Solidarity Corps. The volunteers came from different countries. They kept learning diaries, met their mentor every month and wrote their Youthpass at the end of the project.

## The challenge

In earlier years, the mentor noticed that some volunteers left Youthpass to the last week and struggled to remember what they had learned. Some asked AI chatbots to write their Youthpass text. The results sounded polished but generic, and almost the same for everyone. The volunteers did not recognise themselves in them.

## What they did

1. The mentor used Claude to prepare a bank of reflection questions linked to the eight Key Competences for Lifelong Learning. Then she edited them to fit the project.
2. Each month, volunteers received three questions. They answered in their diary, in writing, voice notes or drawings, in any language they liked.
3. The group agreed a rule: AI may be used to ask questions, check spelling or translate, but not to write the reflection.
4. In the monthly mentoring meeting, each volunteer chose one diary entry to talk about. The mentor asked follow-up questions.
5. Near the end, volunteers used their own diary entries as raw material for Youthpass. Some wrote in their first language and used DeepL to translate into English, then checked the translation with the mentor.
6. As a final check, each volunteer read their text aloud and asked: "Does this sound like me?"

## Tools used

- **Claude** for preparing reflection questions, with no personal data shared.
- **DeepL** for translating texts that volunteers wrote themselves.
- Paper notebooks and voice-note apps.

## What changed

The Youthpass texts became more concrete and personal, with real examples from the year. Volunteers said writing was easier because they had months of notes to work from. The mentor spent less time preparing questions and more time listening.

## Watch out for

- **Privacy.** Diaries are private. Volunteers decide what to share. A mentor should never paste a volunteer's diary into an AI tool.
- **Lost voice.** A translation can make a text sound unlike the person. Read it back together.
- **Choice.** Some volunteers prefer no digital tools at all. Respect that.
- **Pressure.** Monthly questions should invite reflection, not feel like homework.

## Try it yourself

- Use this prompt: "Write [5] open reflection questions for a volunteer in month [3] of a [community] project, linked to [citizenship competence]. Use simple English."
- Agree a clear group rule on what AI may and may not do in reflection.
- Offer at least three ways to reflect: writing, speaking and drawing.`,
  },
  {
    slug: 'youth-council-app',
    title: 'A youth council builds a volunteering app in a weekend',
    summary: 'Young people on a local youth council used an AI app builder to create a simple app that lists volunteering opportunities in their town.',
    setting: { format: 'Youth council project', ageGroup: '15–21', duration: 'One weekend, plus follow-up' },
    tools: ['Lovable', 'ChatGPT'],
    body: `## Context

A youth council in a small city meets twice a month with support from a municipal youth worker. Members often heard friends say: "I want to volunteer, but I don't know where." Information was spread across posters, social media and the websites of local associations.

## The challenge

The council had no budget for a developer and no coding skills. Members wanted something simple that worked well on a phone and was easy to update.

## What they did

1. **Friday evening:** the youth worker ran a short session about the problem. Members interviewed a few friends about what they would need.
2. Together they wrote a one-page app brief. It listed the users, three main features (a list of opportunities, a filter by type and age, a contact link) and what the app would not do: no user accounts and no personal data.
3. They used ChatGPT to turn their notes into a clearer brief, and to create sample opportunities from fictional organisations for testing.
4. **Saturday:** in pairs, members used Lovable to build the app step by step, testing each change on their phones.
5. In the afternoon, five young people from outside the council tried the app. Two features confused them, so the team simplified both.
6. **Sunday:** members replaced the test data with real opportunities, after asking each local organisation for permission and checking the details.
7. Before publishing, the youth worker and a colleague with IT experience checked the app for data and security issues. The council added an "About this app" page that explains it was built with AI support.

## Tools used

- **Lovable** for building and publishing the app.
- **ChatGPT** for structuring the brief and creating test content.

## What changed

By Sunday evening, the council had a working first version they were proud to show. Just as important, members learned how to turn an idea into a brief, test with real users and make decisions as a team. Local organisations soon asked to be added.

## Watch out for

- **Ownership.** The first version was built on one member's personal account. The team moved it to an account managed by the youth worker, so it would stay when members left.
- **Age limits.** Check the tool's terms of use for minimum age before you start, and plan accounts with that in mind.
- **Updates.** An outdated list is worse than no list. The council agreed who checks the opportunities every month.
- **Feature creep.** Members wanted logins and messaging, but decided against them because they would mean collecting personal data.

## Try it yourself

- Use the "Build a mini app with AI in 3 hours" workshop plan in the Youth-niverse materials.
- Start with the brief, not the tool.
- Test with people who did not build the app.
- Decide before launch who will look after it.`,
  },
  {
    slug: 'small-ngo-communication',
    title: 'Honest AI-supported communication for a small NGO',
    summary: 'A small youth NGO used AI to plan and draft project visibility and dissemination content, and was open with readers about it.',
    setting: { format: 'Project communication', ageGroup: 'Staff and volunteers', duration: '12 months' },
    tools: ['Claude', 'Canva', 'Gamma'],
    body: `## Context

A small youth NGO with two part-time staff and a few volunteers ran an Erasmus+ project on youth participation. Like every funded project, it had to make its work visible and share its results with others, which is called dissemination. Nobody on the team was a communication professional.

## The challenge

Communication always came last, after the activities. Posts were irregular, the results page on the website was empty and the final report was getting close. The team also had a worry: if they used AI, would their communication look fake or dishonest?

## What they did

1. The team wrote a short communication plan: who they wanted to reach, key messages, channels and rhythm (one post a week, one newsletter a month). They asked Claude to critique the plan and point out gaps.
2. After each activity, a staff member wrote quick notes in their own words, without participants' names. Claude turned the notes into drafts for posts, a newsletter and a short article.
3. The team always edited the drafts. They corrected facts, adjusted the tone and added participants' real words only with their permission.
4. They designed visuals in Canva with real photos from the activities, taken with consent, instead of AI-generated pictures of "participants".
5. For a dissemination event, they created a first draft of a presentation with Gamma, then reworked the slides themselves.
6. They added a transparency line to their website and newsletter: "We use AI tools to help draft some texts. Our team checks and edits every text. Our photos are real."
7. They checked the programme's visibility rules, such as the funding statement and EU emblem, in the official guidance, not with AI.

## Tools used

- **Claude** for drafting and critiquing texts.
- **Canva** for visuals.
- **Gamma** for first-draft presentations.

## What changed

Posting became regular. The team spent less time staring at a blank page and more time on the content only they could provide: real stories, photos and results. Partner organisations asked how they did it, and the team shared their workflow at a partner meeting.

## Watch out for

- **Generic tone.** AI drafts often sound similar and over-excited. Edit them until they sound like you.
- **Invented details.** One draft described a workshop with far more participants than really took part. Check every fact.
- **No fake photos.** Never use AI images that look like real moments from your activities.
- **Funder rules.** Check the official guidance on visibility, and on AI use in applications and reports.
- **Personal data.** Keep participants' names and details out of your prompts.

## Try it yourself

- Write a five-line communication plan and ask an AI tool to critique it.
- After your next activity, write quick notes and ask for three draft posts. Choose one and make it yours.
- Add an honest transparency statement to your website.`,
  },
  {
    slug: 'easy-read-inclusion',
    title: 'Easy-to-read and audio materials for everyone',
    summary: 'A youth centre adapted its information materials into easy-to-read and audio versions, with young people testing every version.',
    setting: { format: 'Youth centre programme', ageGroup: '15–25', duration: '3 months' },
    tools: ['Claude', 'ElevenLabs', 'Canva'],
    body: `## Context

A youth centre in a neighbourhood where many families live on low incomes offers open activities, a homework club and information about opportunities such as volunteering abroad and youth exchanges. Some of the young people who come have learning difficulties, some have left school early and some are still learning the local language.

## The challenge

Information about opportunities, such as calls, info packs and application guides, was long, formal and full of jargon. Youth workers noticed that the young people who could benefit most were the least likely to apply. Making accessible versions by hand took too much time.

## What they did

1. The team chose five documents to start with: the centre's house rules, a call for a youth exchange, an info pack, an explanation of a consent form and a page about Youthpass.
2. They used Claude to create easy-to-read drafts, with a detailed prompt: short sentences, one idea per line, common words and explanations of difficult terms.
3. A youth worker compared each draft with the original, line by line, to make sure nothing important was missing or changed.
4. Six young people acted as "test readers" and received a small thank-you for their time. They marked anything confusing. Several rounds of changes followed.
5. The team designed the final versions in Canva, with icons and a clear layout.
6. They created audio versions with ElevenLabs, using a ready-made synthetic voice, not a copy of a real person's voice. Two test readers asked to record some versions in their own voices, and the team said yes.
7. All versions were published side by side: original, easy-to-read and audio.

## Tools used

- **Claude** for easy-to-read drafts.
- **ElevenLabs** for text-to-speech audio.
- **Canva** for layout and icons.

## What changed

More young people asked questions about opportunities, and some who had never applied for anything asked for help with an application. Test readers said they felt respected because they were asked, not just "helped". The team now has a routine for every new document.

## Watch out for

- **Respect.** Easy-to-read does not mean childish. Young adults want to be treated as adults.
- **Official texts.** The easy version explains, but the original stays the official text, for example for consent forms. Tell readers this clearly.
- **Pronunciation.** Check how the audio pronounces names and local words.
- **Languages.** Some languages are less well supported by AI tools. Plan more human checking for them.

## Try it yourself

- Choose one important document and create an easy-to-read version with an AI tool.
- Compare it line by line with the original.
- Ask three young people to test it, and thank them for their time.
- Publish it next to the original, with an audio version if you can.`,
  },
];
