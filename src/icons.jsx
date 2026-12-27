import {
  siC, siEspressif, siFastapi, siGit, siGithub, siGooglecolab, siGooglegemini, siMysql, siNestjs, siNextdotjs, siNumpy, siOpencv,
  siPandas, siPython, siPytorch, siRaspberrypi, siScikitlearn, siStreamlit, siThreedotjs, siUbuntu, siUltralytics,
} from 'simple-icons';

const icons = {
  Python: siPython, C: siC, PyTorch: siPytorch, 'scikit-learn': siScikitlearn, Pandas: siPandas, NumPy: siNumpy, OpenCV: siOpencv,
  YOLO: siUltralytics, FastAPI: siFastapi, Streamlit: siStreamlit, Git: siGit, GitHub: siGithub, 'Google Colab': siGooglecolab,
  Ubuntu: siUbuntu, 'Raspberry Pi': siRaspberrypi, ESP32: siEspressif, MySQL: siMysql, 'Next.js': siNextdotjs, NestJS: siNestjs,
  Gemini: siGooglegemini, 'three.js': siThreedotjs,
};
// Logos whose own colour disappears on a light or dark page use the text colour.
const mono = new Set(['C', 'Pandas', 'NumPy', 'GitHub', 'YOLO', 'Next.js', 'three.js']);

export function Logo({ name, color = false, size = 20 }) {
  const icon = icons[name];
  if (!icon) return null;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={color && !mono.has(name) ? `#${icon.hex}` : 'currentColor'} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

// Technologies used in a project: logo and name, or the name alone when there is no logo.
export function Stack({ items }) {
  return (
    <ul className="tech" aria-label="Built with">
      {items.map((name) => <li key={name}><Logo name={name} size={18} />{name}</li>)}
    </ul>
  );
}
