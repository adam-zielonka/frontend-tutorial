import React, {useEffect, useId, useRef, useState, type ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useHistory} from '@docusaurus/router';
import BrowserWindow from '../BrowserWindow';
import {courseChapters} from '../../lib/course';
import styles from './styles.module.css';

export type CourseIllustrationTopic = 'intro' | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08';

export type Illustration = {
  src: string; title: string; alt: string; description: string;
  /** `browser` shows a screenshot inside a browser-window frame; `url` fills its address bar. */
  frame?: 'browser' | undefined; url?: string | undefined;
};
type Props = {topic: CourseIllustrationTopic; illustration: undefined | Illustration; pageTitle?: string | undefined};
type DrawingProps = {id: string};

// Chapter names always come from course/chapters.json; these are the drawings' own words.
const chapters: Record<CourseIllustrationTopic, {
  title: string;
  description: string;
  caption: string;
}> = {
  intro: {
    title: 'The eight chapters of the course',
    description: `Eight connected stops: ${courseChapters.map((chapter, index) => `${index + 1}. ${chapter.title}`).join(', ')}.`,
    caption: 'From the tools on your computer to the way we use React with MobX at work.',
  },
  '01': {
    title: 'Who does what in the tool set',
    description: 'Node.js runs the tools. pnpm installs the packages. Vite serves the app to the browser and strips the TypeScript types without checking them. VS Code and tsc, which pnpm build runs, check the types and catch a typo like expres before it reaches the browser, where React renders the UI.',
    caption: 'Node runs the tools and pnpm installs them. Vite serves the app and strips the types; VS Code and tsc check them.',
  },
  '02': {
    title: 'The same environment on every computer',
    description: 'Windows with WSL, macOS and Linux all lead to the same environment: a terminal that runs pnpm and Git, Git that remembers every commit, and VS Code. Linux is the target, because CI and servers run it.',
    caption: 'Windows with WSL, macOS or Linux: the same terminal, Git and VS Code everywhere.',
  },
  '03': {
    title: 'Read the app from the outside in',
    description: 'Three files in order. index.html holds the root div and loads main.tsx. main.tsx creates the React root and renders App. App.tsx is the first component: a button that says Count is 0. vite.config.ts tells Vite how to serve it all.',
    caption: 'Vite serves index.html, index.html loads main.tsx, and main.tsx renders App.',
  },
  '04': {
    title: 'Two spells connect a store to React',
    description: 'The first spell, makeAutoObservable, turns a plain Store class into observable state with actions and a computed sum. The second spell, observer, lets a React component re-render when the values it reads change. A click calls a counter’s add action, the store changes, and the component shows the new total of ten.',
    caption: 'First spell: makeAutoObservable. Second spell: observer.',
  },
  '05': {
    title: 'A dashboard of loading ramps',
    description: 'ShippingBoard Lite gets a dashboard view next to the loadings table. The UI store remembers which view is open. Each ramp is a RampBox: A is empty, B is loaded with Militech loading 0007701 at two of two pallets, and C is in progress with two LoadingBox cards. The ramp status colours each box.',
    caption: 'What the business needs: an overview of what is on each loading ramp.',
  },
  '06': {
    title: 'From a button click to an assertion',
    description: 'Set a counter to 42, add one, and assert that its new value is 43.',
    caption: 'Write the test, watch it fail, then make it pass.',
  },
  '07': {
    title: 'From RAMPS.json to the board',
    description: 'A request for RAMPS.json, written with await or then, checks response.ok and maps the response to ramps A, B and more on the board. The store keeps a status: loading, then done or error. An error shows a Retry button that loads again.',
    caption: 'The store loads the data. React only shows what the store has.',
  },
  '08': {
    title: 'How the pallet count drives UI5 controls',
    description: 'A UI5 Button, a registered add icon and a ProgressIndicator make a pallet-loading screen inside one ThemeProvider. Six of ten pallets gives 60% progress, and the count stays between zero and ten.',
    caption: 'Wrap the app once, register the icons, and derive progress from the pallet count.',
  },
};

const chapterLabel = (topic: CourseIllustrationTopic) => topic === 'intro' ? 'Your learning route'
  : `${topic} / ${courseChapters[Number(topic) - 1]?.title ?? ''}`;

/** Break a chapter name into short lines for an SVG label. */
function wrapWords(text: string, width: number) {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function Arrow({id, d, secondary = false, dashed = false}: DrawingProps & {
  d: string;
  secondary?: boolean;
  dashed?: boolean;
}) {
  return <path d={d} className={`${styles.arrow} ${secondary ? styles.amberLine : ''}`}
    strokeDasharray={dashed ? '6 8' : undefined}
    markerEnd={`url(#${id}-${secondary ? 'amber' : 'arrow'})`} />;
}

function Window({x, y, width, height, label, children}: {
  x: number; y: number; width: number; height: number; label: string; children?: ReactNode;
}) {
  return <g transform={`translate(${x} ${y})`}>
    <rect className={styles.shadow} x="5" y="7" width={width} height={height} rx="14" />
    <rect className={styles.paper} width={width} height={height} rx="14" />
    <path className={styles.rule} d={`M0 38 H${width}`} />
    <circle className={styles.dot} cx="16" cy="19" r="3" />
    <circle className={styles.dot} cx="28" cy="19" r="3" />
    <text className={styles.windowLabel} x="44" y="25">{label}</text>
    {children}
  </g>;
}

function Pallet({x, y, scale = 1}: {x: number; y: number; scale?: number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} className={styles.package}>
    <path d="M0 12 24 0 48 12 24 25Z" />
    <path d="M0 12V39L24 52V25M48 12V39L24 52M12 6 36 19V31" />
    <path d="M-4 45 24 60 52 45M-4 51 24 66 52 51" />
  </g>;
}

function Check({x, y, size = 13}: {x: number; y: number; size?: number}) {
  return <path className={styles.check} d={`M${x - size / 2} ${y} l${size / 3} ${size / 3} ${size * .7} ${-size * .75}`} />;
}

function RouteIcon({index}: {index: number}) {
  switch (index) {
    case 0: return <g className={styles.icon}>
      <path d="M-24-10H24V20H-24ZM-9-10V-20H9V-10M-24 0H24M-4-4V6H4V-4" />
    </g>;
    case 1: return <g className={styles.icon}>
      <rect x="-25" y="-20" width="50" height="40" rx="4" /><path d="m-15-7 8 7-8 7M0 9H15" />
    </g>;
    case 2: return <g className={styles.icon}>
      {[0, 60, 120].map(rotation => <ellipse key={rotation} rx="28" ry="10" transform={`rotate(${rotation})`} />)}
      <circle r="3" />
    </g>;
    case 3: return <g className={styles.icon}>
      <path d="M-24-22H-14V22H-24M24-22H14V22H24M-5-11 5 11M-11 3H11" />
    </g>;
    case 4: return <g className={styles.icon}>
      <rect x="-26" y="-22" width="52" height="44" rx="3" /><path d="M-26-10H26M-9-10V22M9-10V22M-20 0H-15M-2 0H3M16 0H21M-2 8H3" />
    </g>;
    case 5: return <g className={styles.icon}>
      <circle r="24" /><path d="m-12 0 8 9 18-20" />
    </g>;
    case 6: return <g className={styles.icon}>
      <path d="M-24-11H20L11-20M24 11H-20L-11 20M20-11 11-2M-20 11-11 2" />
    </g>;
    default: return <g className={styles.icon}>
      <rect x="-25" y="-22" width="21" height="21" rx="3" /><rect x="4" y="-22" width="21" height="21" rx="3" />
      <rect x="-25" y="7" width="50" height="15" rx="3" />
    </g>;
  }
}

function Intro() {
  const history = useHistory();
  const base = useBaseUrl('/');
  const stops = [{x: 65, y: 92}, {x: 222, y: 92}, {x: 378, y: 92}, {x: 535, y: 92},
    {x: 535, y: 292}, {x: 378, y: 292}, {x: 222, y: 292}, {x: 65, y: 292}];
  return <>
    <path className={styles.routeHalo} d="M65 92H535Q585 92 585 152V232Q585 292 535 292H65" />
    <path className={styles.route} d="M65 92H535Q585 92 585 152V232Q585 292 535 292H65" />
    {courseChapters.map((chapter, index) => <g key={chapter.id} transform={`translate(${stops[index].x} ${stops[index].y})`}
      className={styles.stop} onClick={() => history.push(`${base}${chapter.id}`)}>
      {/* The reading pane lists the same chapters as links; the drawing is a pointer shortcut. */}
      <circle className={index === 4 || index === 7 ? styles.goldDisc : styles.disc} r="43" />
      <RouteIcon index={index} />
      <text className={styles.stepNumber} textAnchor="middle" y="-63">0{index + 1}</text>
      <text className={styles.routeLabel} textAnchor="middle" y="70">
        {/* Stop 4 sits beside the route's turn; a narrower label keeps clear of it. */}
        {wrapWords(chapter.title, index === 3 ? 8 : 13).map((line, row) => <tspan key={line} x="0" dy={row ? 22 : 0}>{line}</tspan>)}
      </text>
    </g>)}
  </>;
}

function ToolSet({id}: DrawingProps) {
  return <>
    <Window x={22} y={24} width={318} height={166} label="VS Code and tsc">
      <text className={styles.code} x="20" y="76">priority: 'expres'</text>
      <path className={styles.squiggle} d="M131 86q4-5 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0" />
      <path className={styles.cross} d="m24 108 13 13m0-13-13 13" />
      <text className={styles.smallLabel} x="48" y="121">typo found before it runs</text>
      <text className={styles.nodeLabel} x="20" y="156">check the types</text>
    </Window>
    <Window x={362} y={24} width={216} height={166} label="Browser">
      <Pallet x={22} y={58} scale={.8} />
      <text className={styles.metric} x="88" y="104">16</text>
      <text className={styles.smallLabel} x="89" y="129">pallets</text>
      <text className={styles.smallLabel} x="14" y="156">React renders the UI</text>
    </Window>
    <rect className={styles.wash} x="22" y="236" width="556" height="176" rx="24" />
    <rect className={styles.paper} x="46" y="258" width="150" height="88" rx="12" />
    <text className={styles.code} x="121" y="294" textAnchor="middle">pnpm</text>
    <text className={styles.smallLabel} x="121" y="322" textAnchor="middle">installs</text>
    <Arrow id={id} d="M204 302H232" />
    <rect className={styles.goldPaper} x="240" y="258" width="182" height="88" rx="12" />
    <text className={styles.code} x="331" y="290" textAnchor="middle">Vite</text>
    <text className={styles.smallLabel} x="331" y="314" textAnchor="middle">serves the app,</text>
    <text className={styles.smallLabel} x="331" y="336" textAnchor="middle">strips the types</text>
    <Arrow id={id} d="M430 302H462Q475 302 475 288V202" secondary />
    <text className={styles.smallLabel} x="488" y="262">JavaScript</text>
    <text className={styles.nodeLabel} x="46" y="392">Node.js runs the tools</text>
    <path className={styles.dashedLine} d="M121 250V202" />
    <text className={styles.smallLabel} x="134" y="226">pnpm build runs tsc</text>
  </>;
}

function Workflow({id}: DrawingProps) {
  const systems = [
    {x: 20, name: 'Windows', note: 'with WSL'},
    {x: 215, name: 'macOS', note: 'UNIX-like'},
    {x: 410, name: 'Linux', note: 'CI and servers'},
  ];
  return <>
    {systems.map(system => <g key={system.name}>
      <rect className={system.name === 'Linux' ? styles.goldPaper : styles.paper} x={system.x} y="22" width="170" height="86" rx="16" />
      <text className={styles.nodeLabel} x={system.x + 85} y="58" textAnchor="middle">{system.name}</text>
      <text className={styles.smallLabel} x={system.x + 85} y="86" textAnchor="middle">{system.note}</text>
      <Arrow id={id} d={`M${system.x + 85} 114V146`} secondary={system.name === 'Linux'} />
    </g>)}
    <rect className={styles.wash} x="16" y="154" width="568" height="226" rx="24" />
    <text className={styles.nodeLabel} x="300" y="190" textAnchor="middle">the same environment everywhere</text>
    <Window x={34} y={210} width={172} height={146} label="Terminal">
      <text className={styles.smallLabel} x="16" y="72">runs pnpm</text>
      <text className={styles.smallLabel} x="16" y="100">runs Git</text>
      <text className={styles.smallLabel} x="16" y="128">same on every OS</text>
    </Window>
    <Window x={222} y={210} width={156} height={146} label="Git">
      <path className={styles.inkLine} d="M22 96H134M70 96Q90 96 100 72H130" />
      {[22, 70, 134].map(x => <circle key={x} className={styles.disc} cx={x} cy="96" r="8" />)}
      <circle className={styles.goldDisc} cx="130" cy="72" r="8" />
      <text className={styles.smallLabel} x="78" y="130" textAnchor="middle">time travel</text>
    </Window>
    <Window x={394} y={210} width={172} height={146} label="VS Code">
      <text className={styles.codeSmall} x="16" y="72">App.tsx</text>
      <path className={styles.rule} d="M16 84H156M16 104H120M16 124H140" />
      <Check x={146} y={66} />
    </Window>
    <text className={styles.handNote} x="300" y="428" textAnchor="middle">Linux is the target</text>
  </>;
}

function EntryFiles({id}: DrawingProps) {
  const files = [
    {y: 16, name: 'index.html', lines: ['<div id="root"></div>', '<script src="main.tsx">'], step: 'Vite serves it'},
    {y: 164, name: 'main.tsx', lines: ['createRoot(root)', '  .render(<App />)'], step: 'starts React'},
    {y: 312, name: 'App.tsx', lines: [], step: 'the first component'},
  ];
  return <>
    {files.map((file, index) => <g key={file.name}>
      <Window x={20} y={file.y} width={330} height={104} label={file.name}>
        {file.lines.map((line, row) => <text key={line} className={styles.codeSmall} x="18" y={70 + row * 24}>{line}</text>)}
        {!file.lines.length && <>
          <rect className={styles.goldPaper} x="18" y="50" width="150" height="40" rx="10" />
          <text className={styles.codeSmall} x="93" y="76" textAnchor="middle">Count is 0</text>
        </>}
      </Window>
      <text className={styles.stepNumber} x="384" y={file.y + 44}>0{index + 1}</text>
      <text className={styles.smallLabel} x="384" y={file.y + 72}>{file.step}</text>
      {index < 2 && <Arrow id={id} d={`M185 ${file.y + 112}V${file.y + 140}`} />}
    </g>)}
  </>;
}

function Mobx({id}: DrawingProps) {
  return <>
    <rect className={styles.paper} x="18" y="34" width="178" height="150" rx="18" />
    <text className={styles.nodeLabel} x="38" y="70">class Store</text>
    <text className={styles.codeSmall} x="38" y="108">counters = [...]</text>
    <text className={styles.codeSmall} x="38" y="136">addCounter()</text>
    <text className={styles.codeSmall} x="38" y="164">get sum()</text>
    <Arrow id={id} d="M204 109H384" />
    <text className={styles.smallLabel} x="294" y="90" textAnchor="middle">first spell</text>
    <text className={styles.codeSmall} x="294" y="138" textAnchor="middle">makeAutoObservable</text>
    <rect className={styles.wash} x="392" y="34" width="190" height="150" rx="22" />
    <text className={styles.nodeLabel} x="487" y="70" textAnchor="middle">observable</text>
    {[2, 3, 5].map((value, index) => <g key={value}>
      <rect className={styles.paper} x={412 + index * 52} y="88" width="44" height="50" rx="9" />
      <text className={styles.counterValue} x={434 + index * 52} y="123" textAnchor="middle">{value}</text>
    </g>)}
    <text className={styles.codeSmall} x="487" y="166" textAnchor="middle">sum = 10</text>
    <Arrow id={id} d="M487 192V272" />
    <text className={styles.smallLabel} x="472" y="226" textAnchor="end">second spell</text>
    <text className={styles.codeSmall} x="472" y="252" textAnchor="end">observer</text>
    <Window x={392} y={282} width={190} height={130} label="observer(App)">
      <text className={styles.metric} x="95" y="92" textAnchor="middle">10</text>
      <text className={styles.smallLabel} x="95" y="116" textAnchor="middle">new sum</text>
    </Window>
    <rect className={styles.goldPaper} x="18" y="292" width="178" height="96" rx="18" />
    <text className={styles.nodeLabel} x="107" y="328" textAnchor="middle">click +1</text>
    <text className={styles.codeSmall} x="107" y="364" textAnchor="middle">counter.add(1)</text>
    <Arrow id={id} d="M204 330C280 330 300 160 384 160" secondary />
    <text className={styles.handNote} x="18" y="434">derive it, don't duplicate it</text>
  </>;
}

function ShippingBoard({id}: DrawingProps) {
  return <>
    <defs>
      <pattern id={`${id}-stripes`} width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <rect className={styles.stripeBase} width="13" height="13" />
        <rect className={styles.stripeInk} width="5" height="13" />
      </pattern>
    </defs>
    <Window x={15} y={26} width={570} height={344} label="ShippingBoard Lite">
      <rect className={styles.selectedTab} x="272" y="7" width="133" height="25" rx="5" />
      <text className={styles.smallLabel} x="338" y="26" textAnchor="middle">Dashboard</text>
      <text className={styles.smallLabel} x="480" y="26" textAnchor="middle">Loadings</text>
      {[{name: 'A', x: 16}, {name: 'B', x: 203}, {name: 'C', x: 390}].map(ramp => <g key={ramp.name} transform={`translate(${ramp.x} 54)`}>
        <rect className={styles.paper} width="164" height="270" rx="8" />
        <text className={styles.rampLetter} x="82" y="29" textAnchor="middle">{ramp.name}</text>
        <rect x="5" y="43" width="154" height="220" fill={`url(#${id}-stripes)`} rx="4" />
        {ramp.name === 'A' ? <>
          <text className={styles.nodeLabel} x="82" y="143" textAnchor="middle">Available</text>
          <path className={styles.inkLine} d="M60 166H104M82 155V177" />
        </> : ramp.name === 'B' ? <>
          <rect className={styles.loadedWash} x="5" y="43" width="154" height="220" rx="4" />
          <rect className={styles.paper} x="13" y="54" width="138" height="179" rx="5" />
          <text className={styles.shipmentId} x="23" y="79">0007701</text>
          <path className={styles.rule} d="M23 91H141" />
          <text className={styles.smallLabel} x="23" y="116">06:00–09:00</text>
          <text className={styles.nodeLabel} x="23" y="147">Militech</text>
          <text className={styles.smallLabel} x="23" y="172">2/2 pallets</text>
          <rect className={styles.track} x="23" y="192" width="118" height="12" rx="5" />
          <rect className={styles.loadedFill} x="23" y="192" width="118" height="12" rx="5" />
          <text className={styles.statusLabel} x="82" y="252" textAnchor="middle">Loaded</text>
        </> : <>
          <rect className={styles.progressWash} x="5" y="43" width="154" height="220" rx="4" />
          {[{y: 54, code: '0007702', picked: '1/1', progress: 118}, {y: 145, code: '0007703', picked: '11/22', progress: 59}].map(loading => <g key={loading.code} transform={`translate(13 ${loading.y})`}>
            <rect className={styles.paper} width="138" height="82" rx="5" />
            <text className={styles.shipmentId} x="10" y="24">{loading.code}</text>
            <text className={styles.smallLabel} x="10" y="48">{loading.picked} pallets</text>
            <rect className={styles.track} x="10" y="61" width="118" height="9" rx="4" />
            <rect className={loading.progress === 118 ? styles.loadedFill : styles.progressFill} x="10" y="61" width={loading.progress} height="9" rx="4" />
          </g>)}
          <text className={styles.statusLabel} x="82" y="252" textAnchor="middle">In progress</text>
        </>}
      </g>)}
    </Window>
    {/* What the chapter adds, under the parts it names. */}
    <path className={styles.dashedLine} d="M113 354V386M244 300V386M487 354V386" />
    <text className={styles.smallLabel} x="113" y="408" textAnchor="middle">RampBox</text>
    <text className={styles.smallLabel} x="244" y="408" textAnchor="middle">LoadingBox</text>
    <text className={styles.smallLabel} x="487" y="408" textAnchor="middle">ramp status</text>
    <text className={styles.handNote} x="300" y="440" textAnchor="middle">the UI store remembers the view</text>
  </>;
}

function Tests({id}: DrawingProps) {
  const phases = [
    {x: 18, name: 'Arrange', value: "setValue('42')", number: '01'},
    {x: 220, name: 'Act', value: 'add(1)', number: '02'},
    {x: 422, name: 'Assert', value: 'toBe(43)', number: '03'},
  ];
  return <>
    <Arrow id={id} d="M183 128H208" />
    <Arrow id={id} d="M385 128H410" />
    {phases.map(phase => <g key={phase.name} transform={`translate(${phase.x} 40)`}>
      <rect className={phase.name === 'Assert' ? styles.goldPaper : styles.paper} width="160" height="159" rx="20" />
      <text className={styles.stepNumber} x="20" y="33">{phase.number}</text>
      <text className={styles.nodeLabel} x="20" y="73">{phase.name}</text>
      <text className={styles.code} x="20" y="122">{phase.value}</text>
    </g>)}
    <text className={styles.smallLabel} x="300" y="252" textAnchor="middle">One click on +1</text>
    <text className={styles.counterValue} x="165" y="335" textAnchor="middle">42</text>
    <Arrow id={id} d="M205 321H385" />
    <text className={styles.counterValue} x="430" y="335" textAnchor="middle">43</text>
    <Check x={430} y={370} size={19} />
    <text className={styles.handNote} x="300" y="431" textAnchor="middle">Counter actions · capacity · total</text>
  </>;
}

function Fetch({id}: DrawingProps) {
  return <>
    <Window x={16} y={30} width={172} height={156} label="Request">
      <text className={styles.code} x="16" y="76">RAMPS.json</text>
      <text className={styles.smallLabel} x="16" y="106">await or then</text>
      <circle className={styles.loadingRing} cx="30" cy="132" r="11" />
      <text className={styles.smallLabel} x="50" y="138">waiting</text>
    </Window>
    <Arrow id={id} d="M194 108H214" />
    <path className={styles.goldPaper} d="M300 30 380 108 300 186 220 108Z" />
    <text className={styles.codeSmall} x="300" y="114" textAnchor="middle">response.ok</text>
    <Arrow id={id} d="M386 108H412" />
    <Window x={420} y={30} width={164} height={156} label="Board">
      <text className={styles.smallLabel} x="18" y="72">Ramp A</text><Check x={132} y={66} />
      <path className={styles.rule} d="M18 86H146" />
      <text className={styles.smallLabel} x="18" y="114">Ramp B</text><Check x={132} y={108} />
      <path className={styles.rule} d="M18 128H146" />
      <text className={styles.smallLabel} x="18" y="152">…</text>
    </Window>
    <Arrow id={id} d="M300 192V226" secondary />
    <text className={styles.smallLabel} x="314" y="216">not ok: throw</text>
    <rect className={styles.wash} x="16" y="236" width="568" height="190" rx="24" />
    <text className={styles.code} x="38" y="270">store.status</text>
    <rect className={styles.paper} x="36" y="306" width="132" height="44" rx="22" />
    <text className={styles.smallLabel} x="102" y="334" textAnchor="middle">loading</text>
    <Arrow id={id} d="M174 320Q208 294 242 294" />
    <Arrow id={id} d="M174 338Q208 372 242 372" secondary />
    <rect className={styles.paper} x="250" y="272" width="124" height="44" rx="22" />
    <text className={styles.smallLabel} x="300" y="300" textAnchor="middle">done</text>
    <Check x={350} y={293} />
    <text className={styles.smallLabel} x="388" y="300">ramps on the board</text>
    <rect className={styles.paper} x="250" y="350" width="124" height="44" rx="22" />
    <text className={styles.smallLabel} x="312" y="378" textAnchor="middle">error</text>
    <Arrow id={id} d="M380 372H412" secondary />
    <rect className={styles.goldPaper} x="420" y="350" width="118" height="44" rx="10" />
    <text className={styles.nodeLabel} x="479" y="380" textAnchor="middle">Retry</text>
    <Arrow id={id} d="M479 400V414H102V358" dashed secondary />
  </>;
}

function Ui5({id}: DrawingProps) {
  return <>
    <rect className={styles.provider} x="204" y="21" width="377" height="395" rx="27" />
    <text className={styles.code} x="231" y="59">ThemeProvider</text>
    <text className={styles.smallLabel} x="231" y="85">one shared theme</text>
    <Arrow id={id} d="M179 107H273V190" dashed />
    <Arrow id={id} d="M157 218H249" dashed secondary />
    <Arrow id={id} d="M182 335H249" dashed />
    <g transform="translate(20 56)">
      <rect className={styles.paper} width="158" height="97" rx="16" />
      <text className={styles.code} x="17" y="32">Button</text>
      <rect className={styles.solidAccent} x="17" y="49" width="124" height="31" rx="6" />
      <path className={styles.onAccentLine} d="M34 58V71M28 65H40M52 65H122" />
    </g>
    <g transform="translate(32 183)">
      <circle className={styles.goldDisc} cx="36" cy="35" r="33" />
      <path className={styles.inkLine} d="M36 20V50M21 35H51" />
      <text className={styles.smallLabel} x="48" y="93" textAnchor="middle">registered icon</text>
    </g>
    <g transform="translate(12 310)">
      <rect className={styles.paper} width="170" height="88" rx="16" />
      <text className={styles.codeSmall} x="12" y="31">ProgressIndicator</text>
      <rect className={styles.track} x="14" y="51" width="142" height="14" rx="7" />
      <rect className={styles.progressFill} x="14" y="51" width="85" height="14" rx="7" />
    </g>
    <Window x={260} y={119} width={291} height={253} label="Your loading interface">
      <Pallet x={24} y={58} scale={.85} />
      <text className={styles.counterValue} x="92" y="86">6 / 10</text>
      <text className={styles.smallLabel} x="93" y="113">pallets loaded</text>
      <rect className={styles.solidAccent} x="23" y="140" width="245" height="43" rx="9" />
      <path className={styles.onAccentLine} d="M44 153V171M35 162H53" />
      <text className={styles.onAccentText} x="72" y="169">Load pallet</text>
      <rect className={styles.track} x="23" y="204" width="245" height="17" rx="8" />
      <rect className={styles.progressFill} x="23" y="204" width="147" height="17" rx="8" />
      <text className={styles.smallLabel} x="268" y="243" textAnchor="end">60%</text>
    </Window>
    <text className={styles.handNote} x="397" y="403" textAnchor="middle">0 ≤ pallets ≤ 10</text>
  </>;
}

const drawings: Record<CourseIllustrationTopic, React.ComponentType<DrawingProps>> = {
  intro: Intro, '01': ToolSet, '02': Workflow, '03': EntryFiles, '04': Mobx,
  '05': ShippingBoard, '06': Tests, '07': Fetch, '08': Ui5,
};

// "4.2. Create store" and "Create store" name the same page.
const plainTitle = (title = '') => title.replace(/^\d+(\.\d+)*\.\s*/, '').trim();

/** A chapter's visual companion; the outer region scrolls inside a flex pane. */
export default function CourseIllustration({topic, illustration, pageTitle}: Props) {
  const [enlarged, setEnlarged] = useState(false);
  const pane = useRef<HTMLElement>(null);
  const id = `course-illustration-${useId().replace(/:/g, '')}`;
  const chapter = chapters[topic];
  const Drawing = drawings[topic];
  const illustrationUrl = useBaseUrl(illustration?.src ?? '/');

  useEffect(() => {
    if (!pane.current || typeof ResizeObserver === 'undefined') return;
    // Resizing the reading pane also changes the space available to a diagram.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 640) setEnlarged(false);
    });
    observer.observe(pane.current);
    return () => observer.disconnect();
  }, []);

  const heading = illustration?.title ?? chapter.title;
  // The reading pane already shows the lesson title; do not repeat it here.
  const showHeading = plainTitle(heading) !== plainTitle(pageTitle);
  const showEyebrow = topic !== 'intro' || !illustration;
  const kind = illustration?.frame === 'browser' ? 'screenshot' : 'diagram';
  const caption = illustration ? illustration.description : chapter.caption;
  const image = illustration && <img className={styles.drawing} src={illustrationUrl} alt={illustration.alt} />;
  return <section ref={pane} className={styles.illustration} data-course-illustration={topic}
    aria-label={`${heading} illustration`} tabIndex={0}>
    <figure className={styles.sheet}>
      {(showEyebrow || showHeading) && <header className={styles.heading}>
        {showEyebrow && <p className={styles.eyebrow}>{chapterLabel(topic)}</p>}
        {showHeading && <h2>{heading}</h2>}
      </header>}
      <div className={styles.diagramTools}>
        <button type="button" className="course-button" aria-pressed={enlarged} aria-controls={`${id}-drawing`}
          onClick={() => setEnlarged(value => !value)}>{enlarged ? `Fit ${kind}` : `Enlarge ${kind}`}</button>
        {enlarged && <span>Scroll the {kind} to see every detail.</span>}
      </div>
      <div id={`${id}-drawing`} className={`${styles.stage} ${enlarged ? styles.enlarged : ''}`}
        tabIndex={enlarged ? 0 : undefined} role={enlarged ? 'region' : undefined}
        aria-label={enlarged ? `Enlarged ${kind}; scroll to explore` : undefined}>
        {illustration ? illustration.frame === 'browser'
          // A real screenshot of the app, in the original tutorial's browser frame.
          ? <BrowserWindow className={styles.frame} url={illustration.url ?? 'localhost:5173'}>{image}</BrowserWindow>
          : image
          : <svg className={styles.drawing} viewBox="0 0 600 450" role="img"
            aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} focusable="false">
            <title id={`${id}-title`}>{chapter.title}</title>
            <desc id={`${id}-description`}>{chapter.description}</desc>
            <defs>
              <marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path className={styles.arrowHead} d="m1 1 7 4-7 4" />
              </marker>
              <marker id={`${id}-amber`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path className={styles.amberHead} d="m1 1 7 4-7 4" />
              </marker>
            </defs>
            <Drawing id={id} />
          </svg>}
      </div>
      {caption && <figcaption className={styles.caption}>
        <span className={styles.captionLine} aria-hidden="true" />
        <p>{caption}</p>
      </figcaption>}
    </figure>
  </section>;
}
