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
    period: 'Aug – Sep 2026',
    context: 'CPS Laboratory',
    description:
      'One soil reading, two recommendations: which of seven fertilizer types to use, and how much to irrigate in mm per day. Trained on synthetic data to validate the pipeline before field data is available.',
    stack: 'Python, scikit-learn, TabNet, Streamlit',
    href: gh('agrosense'),
  },
  {
    title: 'Boostify',
    period: 'Jun – Jul 2026',
    context: 'CPS Laboratory',
    description:
      'Face recognition attendance for the lab. I reworked the recognition pipeline of an existing system so the model runs offline on a Raspberry Pi, with attendance recorded through a web interface.',
    stack: 'Python, dlib, OpenCV, Raspberry Pi',
  },
  {
    title: 'Road damage detection',
    period: 'Aug – Sep 2026',
    context: 'Solo project',
    description:
      'Detects road surface damage in images. I took it from data exploration through YOLOv11 training to a working web app.',
    stack: 'Python, YOLOv11, Google Colab',
  },
  {
    title: 'Credit risk prediction',
    period: 'Sep – Oct 2026',
    context: 'ID/X Partners x Rakamin Academy',
    description:
      'Flags risky loan applicants using 230,795 LendingClub loans with a known outcome. Thirteen columns that leaked the answer were removed first; the final XGBoost model reaches a test ROC-AUC of 0.719.',
    stack: 'Python, scikit-learn, XGBoost',
    href: gh('id-x-partners'),
  },
  {
    title: 'Face detection login',
    period: '2026',
    context: 'CPS Lab recruitment project',
    description:
      'A webcam login that recognizes your face, then drives a relay, LED and buzzer. An SVM on dlib embeddings reached 87.67% cross-validation accuracy.',
    stack: 'Python, SVM, FastAPI, Next.js, NestJS, ESP32',
  },
  {
    title: 'Violence detection in video',
    context: 'Team project',
    description:
      'Classifies clips as violent or non-violent from 10 frames each, reaching 92% accuracy on 2,000 videos.',
    stack: 'PyTorch, ResNet18, LSTM, OpenCV',
  },
  {
    title: 'BMKG weather prediction',
    context: 'Solo project',
    description:
      'Sorts BMKG forecasts into sunny, cloudy or rainy with a random forest and rule-based post-processing. F1 score of 0.82 with leave-one-out validation.',
    stack: 'Python, scikit-learn, BMKG API',
  },
  {
    title: 'Rapor Pendidikan 2025 database',
    context: 'Team project',
    description:
      'Turns one ministry spreadsheet with 40 sheets and more than 800 columns into over 160 relational MySQL tables.',
    stack: 'Python, Pandas, MySQL, Ubuntu Server',
  },
];

export const labRoles = [
  {
    role: 'Machine Learning Research Assistant',
    period: 'Jun 2026 – present',
    detail: 'Research and development on precision agriculture and computer vision projects, including AgroSense and Boostify.',
  },
  {
    role: 'Vice Chair, Lab Assistant Open Recruitment 2026/2027',
    period: 'Nov 2026 – present',
    detail: 'Coordinating the recruitment of new lab assistants with the chair, from committee assignments to the selection itself.',
  },
  {
    role: 'Human Resources Assistant',
    period: 'Jul 2026 – present',
    detail: 'Supporting member administration and people management in the lab.',
  },
  {
    role: 'Vice Chair, Cyber Academy',
    period: '2026',
    detail: 'Coordinated preparation and delivery of the program across divisions.',
  },
];

export const organizations = [
  { role: 'Steering Committee, Fundraising', org: 'HMTT, Telecommunication Engineering Student Association', period: 'Sep – Nov 2026' },
  { role: 'Secretary', org: 'IMTEKKU, Telkom University students from Kuningan', period: 'Aug 2025 – Jun 2026' },
  { role: 'Secretary 1, Roadshow 2025', org: 'IMTEKKU', period: '2025' },
  { role: 'Vice Coordinator of Fundraising, Gathrak 2025', org: 'HMTT', period: '2025' },
  { role: 'Logistics, Dadakan Cup 2025', org: 'Event committee', period: '2025' },
  { role: 'Logistics, Roadshow 2024', org: 'Event committee', period: '2024' },
];

export const education = [
  { school: 'Telkom University', detail: 'Bachelor of Telecommunication Engineering, Bandung', period: '2024 – present' },
  { school: 'SMA Negeri 2 Kuningan', detail: 'Senior high school, Kuningan', period: '2021 – 2024' },
];

export const certificates = [
  { name: 'Data Scientist Project-Based Internship', issuer: 'ID/X Partners x Rakamin Academy', period: 'Oct 2026' },
  { name: 'CCNA: Introduction to Networks', issuer: 'Cisco Networking Academy', period: 'Jul 2026' },
  { name: 'Machine Learning with Python', issuer: 'freeCodeCamp', period: 'Jul 2026' },
  { name: 'Intro to Machine Learning', issuer: 'Kaggle', period: 'Mar 2026' },
  { name: 'Network Penetration Testing', issuer: 'Cyber Academy Indonesia', period: 'Jul 2025' },
];

export const skills = [
  { group: 'Machine learning', items: 'PyTorch, scikit-learn, CNNs (ResNet50, MobileNetV2), Random Forest, SVM, transfer learning, SMOTE, feature engineering, Pandas, NumPy' },
  { group: 'Computer vision', items: 'OpenCV, dlib, YOLOv11, face recognition, image classification, object detection, edge AI' },
  { group: 'Deployment', items: 'FastAPI, Streamlit, Linux (Ubuntu), Raspberry Pi, ESP32, Git and GitHub, Google Colab' },
  { group: 'Languages', items: 'Python, C' },
];
