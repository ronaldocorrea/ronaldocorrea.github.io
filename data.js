// All portfolio content lives here. The map and the classic view are both built from this file.
// PLACEHOLDER DATA: replace with your real projects, topics and links.
// Landmark x/y are tile coordinates on the world map (20 x 9 tiles; each screen is 10 x 9).
window.PORTFOLIO = {
  profile: {
    name: 'Ronaldo Correa',
    title: 'Software Engineer',
    bio: 'Software Engineer with extensive experience designing and developing scalable systems in high-impact environments such as Glovo and Amazon. Strong academic background, technical leadership experience, and a focus on quality, scalability, and regulatory compliance.',
    links: {
      github: 'https://github.com/ronaldocorrea',
      linkedin: 'https://www.linkedin.com/in/ronaldo-correa', // TODO
    },
    cv: '' // e.g. 'cv/ronaldo-correa-cv.pdf'
  },

  regions: [
    { id: 'home-village',  name: 'Home Village',  topic: 'About me',            screen: [0, 0] },
    { id: 'experience', name: 'Experience', topic: 'Where I am now',           screen: [1, 0] },
    { id: 'experience-not-old', name: 'Experience', topic: 'Where I was a few years ago',           screen: [2, 0] },
    { id: 'ancient-ruins', name: 'OMG', topic: 'Ancient Ruins',           screen: [3, 0] },
    { id: 'education', name: 'Education and areas of studying', topic: 'Stay curious',           screen: [4, 0] }
  ],

  projects: [
    { id: 'education', title: 'Bachelor’s in Computer Science', region: 'education',
      landmark: { x: 2, y: 6, type: 'house' },
      summary: 'Mackenzie Presbyterian University -  January 2005 / June 2011' },
    { id: 'education', title: 'Master’s in Electrical Engineering and Computer Science', region: 'education',
      landmark: { x: 2, y: 6, type: 'house' },
      summary: 'Mackenzie Presbyterian University -  June 2013 / June 2015' },
    { id: 'education', title: 'Ph.D. in Electrical Engineering and Computer Science', region: 'education',
      landmark: { x: 2, y: 6, type: 'house' },
      summary: 'Mackenzie Presbyterian University -  Jan 2020 / June 2021 (on hold)' },
    { id: 'experience', title: 'Glovo', region: 'experience',
      landmark: { x: 2, y: 10, type: 'house' },
      summary: 'Mackenzie Presbyterian University -  Jan 2020 / June 2021 (on hold)' },
    { id: 'experience-not-old', title: 'Amazon devices organization', region: 'experience-not-old',
      landmark: { x: 2, y: 10, type: 'experience-not-old' },
      summary: 'Mackenzie Presbyterian University -  Jan 2020 / June 2021 (on hold)' },
    { id: 'experience-not-old', title: 'Amazon stores organization', region: 'experience-not-old',
      landmark: { x: 2, y: 10, type: 'experience-not-old' },
      summary: 'Mackenzie Presbyterian University -  Jan 2020 / June 2021 (on hold)' },
    { id: 'experience-not-old', title: 'Asaitec', region: 'experience-not-old',
      landmark: { x: 2, y: 10, type: 'experience-not-old' },
      summary: 'Mackenzie Presbyterian University -  Jan 2020 / June 2021 (on hold)' },
    { id: 'experience-not-old', title: 'Fornax', region: 'experience-not-old',
      landmark: { x: 2, y: 10, type: 'experience-not-old' },
      summary: 'Mackenzie Presbyterian University -  Jan 2020 / June 2021 (on hold)' },
    // { id: 'contact', kind: 'info', title: 'Mailbox', region: 'home-village',
    //   landmark: { x: 7, y: 6, type: 'mailbox' },
    //   summary: 'Send me a message. I usually reply within a day or two.' },
    // { id: 'cv', kind: 'info', title: 'Notice Board', region: 'home-village',
    //   landmark: { x: 2, y: 2, type: 'sign' },
    //   summary: 'My CV and a short list of skills.' },
    // { id: 'legacy-migration', title: 'Legacy Migration', region: 'ancient-ruins',
    //   landmark: { x: 14, y: 2, type: 'ruin' }, status: 'done', period: '2021 - 2022', role: 'Developer',
    //   tech: ['.NET', 'SQL Server', 'Azure'],
    //   summary: 'Placeholder: moved an old monolith to a modern platform.',
    //   links: { repo: '', demo: '' } },
    // { id: 'first-job', title: 'First Big Project', region: 'ancient-ruins',
    //   landmark: { x: 16, y: 6, type: 'ruin' }, status: 'done', period: '2019 - 2020', role: 'Junior developer',
    //   tech: ['PHP', 'MySQL'],
    //   summary: 'Placeholder: where it all started.',
    //   links: { repo: '', demo: '' } }
  ]
};
