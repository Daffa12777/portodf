// All site content lives here. Edit this file to update the portfolio.

export const links = {
  cv: `${import.meta.env.BASE_URL}CV-Muhammad-Daffa-Fadlurrahman.pdf`,
  email: 'fadlurr09@gmail.com',
  github: 'https://github.com/Daffa12777',
  linkedin: 'https://www.linkedin.com/in/muhammad-daffa-fadlurrahman-893692321',
  instagram: 'https://www.instagram.com/fadlurz_',
  drive: 'https://drive.google.com/drive/folders/1fIWFppWu-aprgCApA4zf7RRVc24VuZy8',
};

const gh = (repo) => `${links.github}/${repo}`;

export const projects = [
  {
    title: 'AgroSense',
    about: 'CPS Laboratory, 2026',
    description: 'Reads soil data and recommends one of seven fertilizer types plus how much to irrigate. Trained on synthetic data for now, to prove the pipeline.',
    stack: ['Python', 'scikit-learn', 'TabNet', 'Streamlit'],
    href: gh('agrosense'),
  },
  {
    title: 'Boostify',
    about: 'CPS Laboratory, 2026',
    description: 'Face recognition attendance for the lab. I reworked the recognition pipeline so the model runs offline on a Raspberry Pi.',
    stack: ['Python', 'dlib', 'OpenCV', 'Raspberry Pi'],
  },
  {
    title: 'Road damage detection',
    about: 'Solo project, 2026',
    description: 'Finds damaged road surface in photos, from data exploration and YOLOv11 training to a working web app.',
    stack: ['Python', 'YOLO', 'Google Colab'],
  },
  {
    title: 'Credit risk prediction',
    about: 'ID/X Partners x Rakamin Academy, 2026',
    description: 'Flags risky loan applicants using 230,795 LendingClub loans. The final XGBoost model reaches a test ROC-AUC of 0.719 after removing 13 leaking columns.',
    stack: ['Python', 'scikit-learn', 'XGBoost'],
    href: gh('id-x-partners'),
  },
  {
    title: 'Face detection login',
    about: 'CPS Lab recruitment project, 2026',
    description: 'A webcam login that recognizes your face, then drives a relay, LED and buzzer. 87.67% cross-validation accuracy.',
    stack: ['Python', 'dlib', 'SVM', 'FastAPI', 'ESP32'],
  },
  {
    title: 'Violence detection in video',
    about: 'Team project',
    description: 'Labels clips as violent or non-violent from 10 frames each, with 92% accuracy on 2,000 videos.',
    stack: ['PyTorch', 'ResNet18', 'LSTM', 'OpenCV'],
  },
  {
    title: 'BMKG weather prediction',
    about: 'Solo project',
    description: 'Sorts BMKG forecasts into sunny, cloudy or rainy. F1 score of 0.82 with leave-one-out validation.',
    stack: ['Python', 'scikit-learn', 'BMKG API'],
  },
  {
    title: 'Rapor Pendidikan 2025 database',
    about: 'Team project',
    description: 'Turns one ministry spreadsheet with 40 sheets into more than 160 relational MySQL tables.',
    stack: ['Python', 'Pandas', 'MySQL', 'Ubuntu'],
  },
];

export const photos = [
  { file: 'ml-workshop.webp', width: 1280, height: 720, title: 'Machine learning workshop', text: 'I mentored ML at a CPS Laboratory workshop open to all Telkom University students.', alt: 'Workshop participants and mentors in a classroom, posing with hand signs' },
  { file: 'cyber-academy-mentor.webp', width: 1280, height: 960, title: 'Cyber Academy', text: 'As an AI mentor I wrote the curriculum, slides and MNIST notebooks.', alt: 'Cyber Academy AI class with mentors and participants after the week 2 session' },
  { file: 'open-lab-participants.webp', width: 1280, height: 960, title: 'Open Lab 2026', text: 'I was the event secretary, handling administration, documentation and letters.', alt: 'Open Lab participants and lab assistants in a Telkom University meeting hall' },
  { file: 'open-lab-team.webp', width: 960, height: 1280, title: 'The Open Lab team', text: 'With the prototypes we showed that day.', alt: 'Lab assistants around a table of project prototypes at Open Lab' },
  { file: 'cps-assistants.webp', width: 1560, height: 1040, title: 'CPS Laboratory assistants', text: 'I joined as a research assistant in June 2026.', alt: 'Group portrait of the CPS Laboratory assistants in khaki, white and maroon jackets' },
  { file: 'imtekku-roadshow.webp', width: 1280, height: 960, title: 'IMTEKKU Roadshow', text: 'Our visit to SMAIT Al-Multazam 2.', alt: 'IMTEKKU members in front of a banner of university logos at SMAIT Al-Multazam 2' },
  { file: 'imtekku-makrab.webp', width: 1280, height: 718, title: 'IMTEKKU 2025/2026', text: 'Makrab, our bonding trip, with the board I served on as secretary.', alt: 'IMTEKKU board members in navy jackets on the steps of a villa among pine trees' },
];

export const roles = [
  {
    org: 'CPS Laboratory',
    items: [
      ['Vice chair, lab assistant recruitment 2026/2027', 'Nov 2026 – now'],
      ['Human resources assistant', 'Jul 2026 – now'],
      ['Machine learning research assistant', 'Jun 2026 – now'],
      ['Secretary, Open Lab', 'Sep – Oct 2026'],
      ['Vice chair and AI mentor, Cyber Academy', '2026'],
      ['Mentor, machine learning workshop', ''],
    ],
  },
  {
    org: 'Student organizations',
    items: [
      ['Steering committee for fundraising, HMTT', 'Sep – Nov 2026'],
      ['Secretary, IMTEKKU', 'Aug 2025 – Jun 2026'],
      ['Secretary 1, Roadshow 2025', '2025'],
      ['Vice coordinator of fundraising, Gathrak', '2025'],
      ['Logistics, Dadakan Cup', '2025'],
      ['Logistics, Roadshow', '2024'],
    ],
  },
  {
    org: 'Education',
    items: [
      ['Telkom University, Telecommunication Engineering', '2024 – now'],
      ['SMA Negeri 2 Kuningan', '2021 – 2024'],
    ],
  },
  {
    org: 'Certificates',
    items: [
      ['Data Scientist internship, ID/X Partners x Rakamin', 'Oct 2026'],
      ['CCNA: Introduction to Networks, Cisco', 'Jul 2026'],
      ['Machine Learning with Python, freeCodeCamp', 'Jul 2026'],
      ['Intro to Machine Learning, Kaggle', 'Mar 2026'],
      ['Network Penetration Testing, Cyber Academy Indonesia', 'Jul 2025'],
    ],
  },
];

export const tools = [
  'Python', 'C', 'PyTorch', 'scikit-learn', 'OpenCV', 'YOLO', 'Pandas', 'NumPy',
  'FastAPI', 'Streamlit', 'Google Colab', 'Git', 'GitHub', 'Ubuntu', 'Raspberry Pi', 'ESP32',
];

// Games from childhood, each with its pixel icon from src/components/PixelIcon.jsx
export const childhood = [
  ['PlayStation 2', 'pad'],
  ['GTA San Andreas', 'car'],
  ['FIFA', 'ball'],
  ['Pou', 'bowl'],
  ['Clash of Clans', 'tower'],
  ['Winning Eleven', 'cup'],
  ['Need for Speed', 'flag'],
  ['Guitar Hero', 'guitar'],
  ['Downhill Domination', 'bike'],
  ['Harvest Moon', 'sprout'],
];
