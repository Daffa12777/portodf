// Original pixel art, one character per pixel. A dot is empty.
const palette = { k: '#22313a', w: '#f4f7f8', g: '#8fa3ab', b: '#3f8fd0', r: '#d9534a', y: '#f2b632', n: '#4fa35b', o: '#b06a3b', s: '#c9d6da' };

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
};

export default function PixelIcon({ name }) {
  return (
    <svg viewBox="0 0 16 14" width="64" height="56" shapeRendering="crispEdges" aria-hidden="true">
      {art[name].flatMap((row, y) => [...row].map((c, x) => palette[c] && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={palette[c]} />))}
    </svg>
  );
}
