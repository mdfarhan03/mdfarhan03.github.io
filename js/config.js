/* ============================================================
   EDIT YOUR CONTENT HERE
   Everything shown inside the room (names, certificates, schedule,
   captions, quotes, the final board) comes from this one file.
   ============================================================ */
window.CONFIG = {
  name: 'Md Farhan',

  // Sign above the door + brass name plate beside it
  welcome: { top: 'WELCOME', bottom: 'to my room' },
  nameplate: ['MD FARHAN', 'Electrical Engineering', 'Power Electronics · AI/ML'],

  // Certificates on the far wall
  achievements: [
    { title: 'MATLAB Onramp', issuer: 'MathWorks', year: '' },
    { title: 'Simulink Onramp', issuer: 'MathWorks', year: '' },
    { title: 'Communicative English (8 weeks)', issuer: 'Nima Learning', year: '' },
    { title: 'Ethics Course', issuer: 'NPTEL, IIT Kharagpur', year: '' },
    { title: 'AI & ML Internship', issuer: 'EDIC Machine Learning Club', year: '' },
    { title: 'MATLAB & Simulink Internship', issuer: 'Skilbit Technology', year: '' }
  ],

  // Portfolio popups
  about: '<h2>About me</h2><p>I am from Kishanganj, Bihar, and study Electrical Engineering at ZHCET, AMU. I work on power electronics, mathematical modelling, embedded hardware and AI/ML.</p><h3>Education</h3><p>B.Tech, Electrical Engineering, AMU (2024 to 2028), CPI 8.215</p><p>Class XII, Saiyyid Hamid Sr. Sec. School, AMU (2024), 81.4%</p><p>Class X, St. Xaviers, Kishanganj (2021), 89.8%</p>',
  experience: '<h2>Experience</h2><h3>AI & ML Intern, EDIC Machine Learning Club (8 weeks)</h3><p>Data exploration and predictive modelling. Built and evaluated ML algorithms and trained ANN, CNN and RNN models.</p><h3>MATLAB & Simulink Project Intern, Skilbit Technology (remote)</h3><p>Mathematical modelling and simulation projects.</p><p>Active member of the EDIC Club, AMU. Freelancer on Fiverr and Freelancer.in.</p>',
  skills: '<h2>Skills and projects</h2><p><b>Programming:</b> Python, C/C++, HTML, CSS, JavaScript</p><p><b>ML:</b> ANN, CNN, RNN, data exploration, predictive modelling</p><p><b>Tools and hardware:</b> MATLAB, Simulink, Arduino, ESP32, NRF24L01</p><p><b>Also:</b> problem solving, leadership, communication, graphic design, video editing</p><h3>Power electronics and MPPT simulations</h3><p>Converter topologies, rectifiers, PV modelling and MPPT algorithms in MATLAB/Simulink.</p><h3>Pharmacy inventory web app</h3><p>Responsive app built with HTML, CSS, JavaScript and Python.</p>',
  builds: '<h2>Hardware projects</h2><h3>V2I digital safety signage</h3><p>Arduino, ESP32, NRF24L01 and C/C++. I collaborated on the directional logic, prototyping and testing.</p><p><a href="https://mdfarhan03.github.io/PortFolio/v2ipage.html" target="_blank" rel="noopener">Full V2I details</a></p><h3>Autonomous drone prototype</h3><p>Integrated flight control software with microcontrollers, then tested and troubleshot the hardware.</p>',
  awards: '<h2>Awards</h2><p>First Prize, Model Presentation, IEEE and IIT Indore SRS ’26 (2026)</p><p>2nd Prize, IMPACT 2026, AMU, for V2I signage</p><p>3rd Prize, Drone Technical Competition</p><p>Best Social Impact Project, EDIC Machine Learning Club</p><p>Lead Ignite Transform (LIT) merit scholarship, 2025 to 2026</p>',
  contact: '<h2>Let’s work together</h2><p><a href="mailto:gn3759@myamu.ac.in">gn3759@myamu.ac.in</a></p><p><a href="https://www.linkedin.com/in/md-farhan-610847372" target="_blank" rel="noopener">LinkedIn</a></p><p><a href="https://github.com/mdfarhan03" target="_blank" rel="noopener">GitHub</a></p><p><a href="https://mdfarhan03.github.io/PortFolio/" target="_blank" rel="noopener">Portfolio website</a></p>',

  // Weekly schedule pinned on the wall  (d: 0=Mon ... 5=Sat, s/e = start/end hour)
  schedule: [
    { d: 0, s: 9,  e: 11, t: 'Circuit Theory',    c: '#e9b872' },
    { d: 0, s: 14, e: 17, t: 'Machines Lab',      c: '#8fc1a9' },
    { d: 1, s: 9,  e: 10, t: 'Signals & Sys',     c: '#9db4d6' },
    { d: 1, s: 11, e: 13, t: 'Control Systems',   c: '#e59b8c' },
    { d: 1, s: 15, e: 17, t: 'Coding / Project',  c: '#c3a6d8' },
    { d: 2, s: 9,  e: 11, t: 'Power Systems',     c: '#e9b872' },
    { d: 2, s: 14, e: 16, t: 'Electronics',       c: '#9db4d6' },
    { d: 3, s: 10, e: 12, t: 'Electrical Machines', c: '#8fc1a9' },
    { d: 3, s: 14, e: 17, t: 'Circuits Lab',      c: '#e59b8c' },
    { d: 4, s: 9,  e: 10, t: 'Maths',             c: '#c3a6d8' },
    { d: 4, s: 11, e: 13, t: 'Measurements',      c: '#9db4d6' },
    { d: 4, s: 16, e: 18, t: 'Research',          c: '#e9b872' },
    { d: 5, s: 10, e: 13, t: 'Side projects',     c: '#8fc1a9' }
  ],

  // Painted on the walls
  quotes: {
    bed:   ['Dream.', 'Build.', 'Repeat.'],
    desk:  'Stay hungry. Stay foolish.',
    note1: 'Code. Coffee. Circuits.',
    note2: "Electrons don't lie.",
    near:  'Ideas first. Perfection later.'
  },

  // Cinematic captions that fade in while you scroll (title, text, chips)
  captions: {
    achievements: {
      eyebrow: 'Chapter 01', title: 'Achievements',
      text: 'Medals, certificates and frames - small proofs that the late nights were worth it.'
    },
    bed: {
      eyebrow: 'Chapter 02', title: 'Where ideas arrive at 2 AM',
      text: "Single bed, completely messed up. Sleep is optional, curiosity isn't."
    },
    desk: {
      eyebrow: 'Chapter 03', title: 'Skills & Projects',
      text: 'The laptop never sleeps - something is always compiling, simulating or being debugged.',
      chips: ['Circuit Design', 'Power Systems', 'MATLAB / Simulink', 'Embedded C', 'Python', 'Web Development', 'Arduino / ESP32', 'PCB Basics']
    },
    about: {
      eyebrow: 'Chapter 04', title: 'About me',
      text: "My name is Md Farhan. I'm currently pursuing a degree in Electrical Engineering at Zakir Husain College of Engineering and Technology, AMU. I'm originally from Bihar, and I'm passionate about blending creativity with technical innovation."
    },
    window: {
      eyebrow: 'Chapter 05', title: 'Beyond the window',
      text: 'When the screen gets too bright, I look outside. The sea has never needed debugging.'
    }
  },

  // The final board on the beach
  board: {
    line1: 'LET’S WORK',
    line2: 'TOGETHER!',
    line3: 'gn3759@myamu.ac.in',
    line4: 'tap for my links'
  }
};
