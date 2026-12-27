// Original pixel art, one character per pixel. A dot is empty.
const palette = { k: 'var(--pixel)', w: '#f4f7f8', g: '#8fa3ab', b: '#3f8fd0', r: '#d9534a', y: '#f2b632', n: '#4fa35b', o: '#b06a3b', s: '#c9d6da' };

const art = {
  pad: [
    '................', '................', '...kkk....kkk...', '..kgggkkkkgggk..', '.kggwggggggnggk.', '.kgwwwggggbgrgk.', '.kggwggkkggyggk.',
    '.kggggkggkggggk.', '.kgggkgkkgkgggk.', '.kggkkkggkkkggk.', '.kggk......kggk.', '.kggk......kggk.', '..kk........kk..', '................',
  ],
  car: [
    '................', '................', '................', '....kkkkkkk.....', '...krrbrbbrk....', '..krrbbrbbbrk...', '.kkrrrrrrrrrkkk.',
    'kyrrrrrrrrrrrrrk', 'krrrrrrrrrrrrrrk', 'kkkkkrrrrrkkkkkk', '..kskk...kksk...', '..kkk.....kkk...', 'gggggggggggggggg', '.yy..yy..yy..yy.',
  ],
  ball: [
    '................', '.....kkkkkk.....', '...kkwwkkwwkk...', '..kwwwkkkkwwwk..', '..kwwwwkkwwwwk..', '.kkwwwwwwwwwwkk.', '.kkkwwwkkwwwkkk.',
    '.kkwwwkkkkwwwkk.', '.kwwwwkkkkwwwwk.', '..kwwwwwwwwwwk..', '..kwkkwwwwkkwk..', '...kkkwwwwkkk...', '.....kkkkkk.....', 'nnnnnnnnnnnnnnnn',
  ],
  bowl: [
    '................', '....rr...rr.....', '...rrrr.rrrr....', '...rrrrrrrrr....', '....rrrrrrr.....', '.....rrrrr......', '......rrr.......',
    '...oo..r.ooo....', '..ooooooooooo...', '.kkkkkkkkkkkkkk.', '.kbbbbbwwbbbbbk.', '..kbbbwwwwbbbk..', '...kbbbbbbbbk...', '....kkkkkkkk....',
  ],
  tower: [
    '.......kyy......', '.......kyyy.....', '.......ky.......', '..kkk.kkkk.kkk..', '..kskkkssskksk..', '..kssssssssssk..', '..kkkkkkkkkkkk..',
    '...ksssssssgk...', '...kskksskkgk...', '...kskksskkgk...', '...ksssssssgk...', '...kssskkssgk...', '...ksskookkgk...', 'nnnkkkkookkkknnn',
  ],
  cup: [
    '................', '...kkkkkkkkkk...', '.kkkyyyyyyyokkk.', '.k.kywyyyyyok.k.', '.k.kywyyyyyok.k.', '.kkkywyyyyyokkk.', '...kyyyyyyyok...',
    '....kyyyyyok....', '.....kyyyok.....', '......kyok......', '......kyok......', '....kkkkkkkk....', '....kbbbbbbk....', '....kkkkkkkk....',
  ],
  flag: [
    '..kk............', '..kkkkwwwkkk....', '..kkkkwwwkkkwww.', '..kwwwkkkwwwkkk.', '..kwwwkkkwwwkkk.', '..kkkkwwwkkkwww.', '..kkkkwwwkkkwww.',
    '..kwwwkkkwwwkkk.', '..k...kkkwwwkkk.', '..k.............', '..k.............', '..k.............', '..k.............', '.ggggggggggggggg',
  ],
  guitar: [
    '.............kk.', '............kyyk', '...........kkyyk', '..........kok.k.', '.........kok....', '........kok.....', '..kkk..kok......',
    '.krrrkkokk......', '.krrrrokrrk.....', '..krrkkkrrk.....', '.krrrkgkrk......', '.krrwrrrrk......', '..krrrrkk.......', '...kkkk.........',
  ],
  bike: [
    '................', '................', '...kkk....kk....', '....k......kk...', '....rrrrrrrr....', '...rr.....rr....', '..kkkk..r.kkkk..',
    '.k.r..kr.k..r.k.', 'k..r...rk...r..k', 'k..ggggyk...g..k', 'k......kk......k', '.k....k..k....k.', '..kkkk....kkkk..', 'oooooooooooooooo',
  ],
  sprout: [
    '................', '..kkk......kkk..', '.knnnkk..kknnnk.', '.knnnnnkknnnnnk.', '..knnnnkknnnnk..', '...kknnnnnnkk...', '.....kknnkk.....',
    '......knnk......', '......knnk......', '......knnk......', '...kkkknnkkkk...', '.kkooooooooookk.', 'kooooooooooooook', 'kkkkkkkkkkkkkkkk',
  ],
};

export default function PixelIcon({ name }) {
  return (
    <svg viewBox="0 0 16 14" width="64" height="56" shapeRendering="crispEdges" aria-hidden="true">
      {art[name].flatMap((row, y) => [...row].map((c, x) => palette[c] && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[c]} />))}
    </svg>
  );
}
