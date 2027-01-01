/* The five bosses, drawn in a 200 by 170 box. */
const Eye = ({ x, y, r = 13 }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#fff" />
    <circle cx={x} cy={y + r * 0.2} r={r * 0.5} fill="#16130f" />
  </>
);
const teeth = (from, to, y, size) =>
  Array.from({ length: Math.round((to - from) / size) }, (_, i) => `M${from + i * size} ${y}h${size}l${-size / 2} ${size}z`).join('');

const ART = [
  <>
    <path d="M40 100C40 45 70 20 100 20s60 25 60 80v45q-12 18-24 0q-12 18-24 0q-12 18-24 0q-12 18-24 0q-12 18-24 0z" fill="#a98bea" />
    <Eye x={100} y={78} r={24} />
    <path d="M82 120q18 14 36 0" stroke="#16130f" strokeWidth="5" fill="none" strokeLinecap="round" />
  </>,
  <>
    <path d="M52 44L40 12l34 20zM148 44l12-32-34 20z" fill="#e9dfc4" />
    <path d="M30 100c0-50 30-74 70-74s70 24 70 74-25 58-70 58-70-8-70-58z" fill="#86c46a" />
    <Eye x={74} y={76} /><Eye x={126} y={76} />
    <path d="M56 56l32 10M144 56l-32 10" stroke="#16130f" strokeWidth="6" strokeLinecap="round" />
    <path d="M62 112h76v10q-38 26-76 0z" fill="#16130f" />
    <path d="M72 122v-22l12 14zM128 122v-22l-12 14z" fill="#fff" />
  </>,
  <>
    <path d="M100 10l74 40v76l-74 40-74-40V50z" fill="#4fb9c4" />
    <path d="M100 10l74 40v76l-74 40-74-40V50z" fill="none" stroke="#8fe3ea" strokeWidth="5" />
    <Eye x={100} y={56} r={14} /><Eye x={66} y={88} r={11} /><Eye x={134} y={88} r={11} />
    <path d="M70 118h60v14H70z" fill="#16130f" /><path d={teeth(70, 130, 118, 10)} fill="#fff" />
  </>,
  <>
    <path d="M100 4l16 28 26-18 2 32 32-4-12 30 28 16-26 20 10 30-34 2-8 26-34-14-34 14-8-26-34-2 10-30L4 88l28-16-12-30 32 4 2-32 26 18z" fill="#f0793a" />
    <circle cx="100" cy="90" r="48" fill="#ffb45c" />
    <Eye x={80} y={78} r={12} /><Eye x={120} y={78} r={12} />
    <path d="M64 62l26 8M136 62l-26 8" stroke="#16130f" strokeWidth="6" strokeLinecap="round" />
    <path d="M70 102h60q-4 30-30 30t-30-30z" fill="#7a1f10" /><path d={teeth(74, 126, 102, 13)} fill="#fff" />
  </>,
  <>
    <path d="M58 40V6l20 18L100 0l22 24 20-18v34z" fill="#e8c547" />
    <path d="M28 158V74q0-38 72-38t72 38v84l-24-14-24 14-24-14-24 14-24-14z" fill="#d9485f" />
    <Eye x={72} y={76} r={15} /><Eye x={128} y={76} r={15} />
    <path d="M50 52l34 14M150 52l-34 14" stroke="#16130f" strokeWidth="7" strokeLinecap="round" />
    {['T', 'Y', 'P', 'O'].map((letter, i) => (
      <g key={letter}>
        <rect x={51 + i * 25} y={104} width="23" height="24" rx="4" fill="#f4f1ea" />
        <text x={62.5 + i * 25} y={121} textAnchor="middle" fontSize="15" fontWeight="700" fill="#16130f">{letter}</text>
      </g>
    ))}
  </>,
];

export default function Monster({ stage, ...props }) {
  return <svg viewBox="0 0 200 170" aria-hidden="true" {...props}>{ART[stage]}</svg>;
}
