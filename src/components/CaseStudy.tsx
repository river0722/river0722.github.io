import { href } from '../routes'
import { useItem } from '../session'
import { studies, type StudyKey } from '../content/projects'
import { Icon } from './PixelIcon'

function MotionPath({ step }: { step: number }) {
  const path = 'M25 118L76 68Q109 35 143 68L170 95Q200 122 222 80L242 39'
  return (
    <>
      <g stroke="#8d8ddc" fill="none" strokeDasharray="3 5" opacity=".68">
        <path d="M24 20V128H265 M76 128V49H144V128M221 128V30H241V128" />
        <circle cx="109" cy="99" r="47" />
      </g>
      <path className="flow-line" d={path} pathLength={1} fill="none" stroke="#9af6f5" strokeWidth="3" />
      {step === 0 && (
        <g fill="#ffcf85">
          {[
            [25, 118],
            [76, 68],
            [143, 68],
            [170, 95],
            [222, 80],
            [242, 39],
          ].map(([x, y]) => (
            <rect key={x} x={x - 3.5} y={y - 3.5} width="7" height="7" />
          ))}
        </g>
      )}
      {step === 1 && (
        <g stroke="#ffd378" fill="none">
          <path
            d="M25 118L76 68L93 56L109 52L126 56L143 68L170 95L183 104L197 106L210 98L222 80L242 39"
            strokeWidth="2"
          />
          <path d={path} pathLength={24} strokeDasharray=".29 .71" strokeWidth="7" className="flow-points" />
        </g>
      )}
      {step === 2 && (
        <>
          <path
            d="M25 119L77 71Q106 48 138 75L169 103Q207 133 228 81L244 40"
            stroke="#ff9978"
            fill="none"
            strokeWidth="3"
            pathLength="1"
            className="flow-line feedback"
          />
          <rect x="102" y="51" width="4" height="14" fill="#ffda75" />
        </>
      )}
    </>
  )
}

function RoundDisplay({ step }: { step: number }) {
  return (
    <>
      <path
        d="M120 8H83V20H61V127H88V139H205V127H226V20H205V8Z"
        fill="#19265c"
        stroke="#718fe2"
        strokeWidth="2"
      />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={'M46 ' + (28 + 11 * i) + 'h22m153 0h22'} stroke="#ffb981" strokeWidth="5" />
      ))}
      <circle cx="144" cy="74" r="62" fill="#0f163f" stroke="#7498d0" strokeWidth="4" />
      <circle cx="144" cy="74" r="54" fill="#18356a" stroke="#6befe8" strokeWidth="2" />
      {step === 0 && (
        <g>
          {['#f18e9d', '#ffcb6f', '#fff3a4', '#7ed7ae', '#6297fd', '#9673de'].map((color, i) => (
            <rect
              key={color}
              x={99 + i * 15}
              y={i % 5 ? 34 : 49}
              width="14"
              height={i % 5 ? 80 : 50}
              fill={color}
            />
          ))}
          <path d="M99 72H189" className="scan-light" stroke="#fff" strokeWidth="3" />
        </g>
      )}
      {step === 1 && (
        <g className="finger">
          <path d="M144 27V121 M97 74H191" strokeDasharray="3 4" stroke="#87adf5" />
          <circle cx="144" cy="74" r="20" fill="#a4f7fb35" stroke="#9df6f0" strokeWidth="2" />
          <circle cx="144" cy="74" r="6" fill="#fff3a7" />
        </g>
      )}
      {step === 2 && (
        <g>
          <circle
            cx="144"
            cy="74"
            r="44"
            strokeDasharray="2 7.2"
            stroke="#92f8de"
            strokeWidth="8"
            fill="none"
          />
          <path d="M144 87V35" stroke="#ffb267" strokeWidth="5" className="instrument" />
          <circle cx="144" cy="74" r="7" fill="#ffdb75" />
        </g>
      )}
    </>
  )
}
function JournalPage({ step }: { step: number }) {
  if (step === 1)
    return (
      <>
        <path
          d="M34 94H254M69 94Q87 94 97 72L105 56Q111 40 130 40H215"
          stroke="#b2a0f1"
          strokeWidth="4"
          fill="none"
        />
        {[
          [35, 94],
          [69, 94],
          [126, 40],
          [173, 40],
          [215, 40],
          [167, 94],
          [211, 94],
          [254, 94],
        ].map(([x, y], i) => (
          <rect
            key={i}
            className="commit"
            style={{ animationDelay: i * 0.11 + 's' }}
            x={x - 7}
            y={y - 7}
            width={14}
            height={14}
            stroke="#181a3f"
            strokeWidth="3"
            fill={y === 40 ? '#ffbc80' : '#91ccff'}
          />
        ))}
      </>
    )
  return (
    <>
      <path d="M54 18H234V132H54z" fill="#181b46" stroke="#8999cf" strokeWidth="2" />
      <path d="M54 36H234" stroke="#8999cf" />
      {['#ff887c', '#ffd07d', '#71e5c0'].map((color, i) => (
        <rect key={color} x={63 + i * 11} y="24" width="6" height="6" fill={color} />
      ))}
      {step === 2 && (
        <g>
          <rect x="69" y="49" width="65" height="69" fill="#c55e99" />
          <circle cx="105" cy="77" r="16" fill="#ffe9a6" />
          <path d="M69 73L84 80L102 98L125 75L134 82V118H69z" fill="#524888" />
          <path d="M69 95H134V118H69z" fill="#ec9785" />
          <path d="M94 98H117M101 105H112M99 112H110" stroke="#fff5a2" strokeWidth="3" />
        </g>
      )}
      <g transform={step === 2 ? 'translate(118 0) scale(.49 1)' : undefined}>
        {[90, 150, 130, 146, 82].map((len, i) => (
          <path
            className="flow-line"
            style={{ animationDelay: i * 0.13 + 's' }}
            pathLength="1"
            key={i}
            d={'M70 ' + (51 + i * 15) + 'h' + len}
            stroke={i ? '#9499c6' : '#ffcb78'}
            strokeWidth={i ? 4 : 7}
          />
        ))}
      </g>
    </>
  )
}
function ValleyLayers({ step }: { step: number }) {
  return (
    <>
      <rect x="24" y="16" width="240" height="116" fill="#302965" />
      <rect x="24" y="48" width="240" height="34" fill="#ad628f" />
      <circle cx="172" cy="58" r="24" fill="#ffdc92" />
      <path d="M24 31L58 46L76 43L119 72L149 70L169 79L204 72L221 49L245 42L264 23V83H24Z" fill="#58488b" />
      <path d="M24 50L66 57L94 80H125L142 86H188L217 78L242 52H264V94H24Z" fill="#272450" />
      <rect x="24" y="87" width="240" height="45" fill="#ae689d" />
      {Array.from({ length: 11 }, (_, i) => (
        <rect
          className={step > 0 ? 'glimmer-line' : ''}
          key={i}
          x={162 - i * 2}
          y={88 + i * 4}
          width={22 + i * 3}
          height={2}
          fill="#ffdb96"
          style={{ animationDelay: -i * 0.22 + 's' }}
        />
      ))}
      {step === 0 && <path stroke="#fff" strokeDasharray="4 3" d="M24 49H264M24 86H264" />}
      {step === 2 && (
        <g className="wave-study">
          <path
            d="M24 120L79 106L115 117L187 96L224 102L264 96V135H24Z"
            fill="#312864"
            stroke="#ffda75"
            strokeWidth={3}
          />
        </g>
      )}
    </>
  )
}

export function CaseStudy({ name }: { name: StudyKey }) {
  const [step, select] = useItem('step-' + name, 0)
  const item = studies[name]
  const Drawing = { pmac: MotionPath, esp32: RoundDisplay, journal: JournalPage, valley: ValleyLayers }[name]
  return (
    <div id={'case-' + name} className="study details">
      <div className="blueprint" aria-hidden="true">
        <svg key={step} viewBox="0 0 288 148">
          <Drawing step={step} />
        </svg>
      </div>
      <div className="study-body">
        <h2>{item.title}</h2>
        <div role="group" aria-label={item.title} className="steps">
          {item.steps.map(([label], i) => (
            <button key={label} type="button" aria-pressed={step === i} onClick={() => select(i)}>
              <span />
              {label}
            </button>
          ))}
        </div>
        <div className="step-copy" aria-live="polite" key={step}>
          <h3>{item.steps[step][1]}</h3>
          <p>{item.steps[step][2]}</p>
        </div>
        <a href={href('blog/' + item.article)} className="study-link">
          {item.link} <Icon name="arrow" size={18} />
        </a>
      </div>
    </div>
  )
}
