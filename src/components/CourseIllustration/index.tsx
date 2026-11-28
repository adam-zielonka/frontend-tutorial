import React, {useEffect, useId, useRef, useState, type ReactNode} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {useHistory} from '@docusaurus/router';
import BrowserWindow from '../BrowserWindow';
import {courseChapters} from '../../lib/course';
import styles from './styles.module.css';

export type CourseIllustrationTopic = 'intro' | '01' | '02' | '03' | '04' | '05' | '06' | '07' | '08'
  // Pages with a drawing of their own, chosen with `course_drawing` in the front matter.
  | 'help' | 'test-kinds';
export const courseDrawings: readonly string[] = ['help', 'test-kinds'];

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
  /** A label instead of the chapter one, or the chapter (01–08) a page drawing belongs to. */
  eyebrow?: string; chapter?: string;
}> = {
  intro: {
    title: 'The eight chapters of the course',
    description: `Eight connected stops: ${courseChapters.map((chapter, index) => `${index + 1}. ${chapter.title}`).join(', ')}.`,
    caption: 'From the tools on your computer to the way we use React with MobX at work.',
  },
  '01': {
    title: 'Who does what in the tool set',
    description: 'One typo, expres, and what each tool does with it. Node.js runs the tools. pnpm installs the packages. Vite serves the app and strips the TypeScript types without checking them, so the browser shows S-101 expres anyway. tsc checks the types: pnpm build runs it and fails. VS Code uses the same checks and underlines expres as you type.',
    caption: 'Node runs the tools and pnpm installs them. Vite serves the app and strips the types; VS Code and tsc check them.',
  },
  '02': {
    title: 'The same environment on every computer',
    description: 'Windows needs WSL or Developer Mode, macOS needs Git to respect letter case, and Linux is what CI and servers run. All three lead to the same environment: a terminal with zsh and Starship that runs pnpm and Git, Git for time travel, and VS Code with its built-in terminal. Linux is the target.',
    caption: 'Windows with WSL, macOS or Linux: the same terminal, Git and VS Code everywhere.',
  },
  '03': {
    title: 'Read the app from the outside in',
    description: 'Four nested layers, numbered like the files on the page. 1, vite.config.ts: the configuration of Vite, the tool that serves the app. 2, index.html: the page with the root div and the main script. 3, src/main.tsx: creates the React app in the root div. 4, src/App.tsx: the first component, with a heading and a Count is 0 button.',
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
    title: 'The test does the clicking for us',
    description: 'Every test has three parts. Arrange: create a CounterStore. Act: setValue 42 and add 1. Assert: expect 43. A new test fails once first: the new counter test expected 1 and received 0. Fix the test to expect 0 and it passes.',
    caption: 'Write the test, watch it fail, then make it pass.',
  },
  '07': {
    title: 'From RAMPS.json to the board',
    description: 'store.init sets the status to loading and sends a request for RAMPS.json, written with await or then. If response.ok, runInAction stores the ramps and sets done, and the board shows ramps A, B and more. If not, the request throws, the status becomes error and a Retry button calls init again.',
    caption: 'The store loads the data. React only shows what the store has.',
  },
  '08': {
    title: 'UI5 components on the loading screen',
    description: 'One ThemeProvider wraps the app. Inside, the Shipment loading screen shows 6 / 10 pallets loaded. A ProgressIndicator shows 60%, and two UI5 Buttons, Load pallet and Reset, use the imported add and refresh icons. Load pallet stops at a capacity of 10.',
    caption: 'Wrap the app once, import the icons, and derive progress from the pallet count.',
  },
  help: {
    title: 'Where your code lives',
    eyebrow: 'Course help',
    description: 'Your code in the editor is saved in this browser, separately for each lesson. Download my files turns it into one JSON file. Work locally shows how to get the lesson project on your computer and import that file into it; there /App.tsx lives in src/App.tsx. Show solution never overwrites your code, and Online editor starts from the lesson\'s own files.',
    caption: 'Download your files before you clear browser data or switch devices.',
  },
  'test-kinds': {
    title: 'Three kinds of tests',
    chapter: '06',
    description: 'Store tests run in Vitest without a browser and take milliseconds, so most tests are store tests. Component tests add happy-dom, which emulates the browser. End-to-end tests drive a real browser with Playwright; they are slow, so keep them for the paths that matter.',
    caption: 'The closer a test gets to the user, the slower it runs, so write fewer of them.',
  },
};

const chapterLabel = (topic: CourseIllustrationTopic) => {
  const {eyebrow, chapter = topic} = chapters[topic];
  return eyebrow ?? (chapter === 'intro' ? 'Your learning route' : `${chapter} / ${courseChapters[Number(chapter) - 1]?.title ?? ''}`);
};

/** Split a name into at most two lines of similar length, so no word is left alone. */
function balancedLines(text: string, width: number) {
  if (text.length <= width) return [text];
  const words = text.split(' ');
  let best = [text];
  let longest = Infinity;
  for (let split = 1; split < words.length; split++) {
    const lines = [words.slice(0, split).join(' '), words.slice(split).join(' ')];
    const length = Math.max(...lines.map(line => line.length));
    if (length < longest) { best = lines; longest = length; }
  }
  return best;
}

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

/** An accent arrow; `secondary` is the amber "look here" path (a user action), `danger` a failure path. */
function Arrow({id, d, secondary = false, danger = false, dashed = false}: DrawingProps & {
  d: string;
  secondary?: boolean;
  danger?: boolean;
  dashed?: boolean;
}) {
  return <path d={d} className={`${styles.arrow} ${danger ? styles.dangerLine : secondary ? styles.amberLine : ''}`}
    strokeDasharray={dashed ? '6 8' : undefined}
    markerEnd={`url(#${id}-${danger ? 'danger' : secondary ? 'amber' : 'arrow'})`} />;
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

function useOpenChapter() {
  const history = useHistory();
  const base = useBaseUrl('/');
  return (chapterId: string) => history.push(`${base}${chapterId}`);
}

function Intro() {
  const openChapter = useOpenChapter();
  const stops = [{x: 65, y: 92}, {x: 222, y: 92}, {x: 378, y: 92}, {x: 535, y: 92},
    {x: 535, y: 292}, {x: 378, y: 292}, {x: 222, y: 292}, {x: 65, y: 292}];
  return <>
    <path className={styles.routeHalo} d="M65 92H535Q585 92 585 152V232Q585 292 535 292H65" />
    <path className={styles.route} d="M65 92H535Q585 92 585 152V232Q585 292 535 292H65" />
    {courseChapters.map((chapter, index) => <g key={chapter.id} transform={`translate(${stops[index].x} ${stops[index].y})`}
      className={styles.stop} onClick={() => openChapter(chapter.id)}>
      {/* The reading pane lists the same chapters as links; the drawing is a pointer shortcut. */}
      <circle className={styles.disc} r="43" />
      <RouteIcon index={index} />
      <text className={styles.stepNumber} textAnchor="middle" y="-63">0{index + 1}</text>
      <text className={styles.routeLabel} textAnchor="middle" y="70">
        {/* Stop 4 sits beside the route's turn; a narrower label keeps clear of it. */}
        {wrapWords(chapter.title, index === 3 ? 8 : 13).map((line, row) => <tspan key={line} x="0" dy={row ? 22 : 0}>{line}</tspan>)}
      </text>
    </g>)}
  </>;
}

/** The same route as one column, for phones. */
function IntroNarrow() {
  const openChapter = useOpenChapter();
  const row = (index: number) => 46 + index * 72;
  return <>
    <path className={styles.routeHalo} d={`M40 ${row(0)}V${row(7)}`} />
    <path className={styles.route} d={`M40 ${row(0)}V${row(7)}`} />
    {courseChapters.map((chapter, index) => <g key={chapter.id} transform={`translate(40 ${row(index)})`}
      className={styles.stop} onClick={() => openChapter(chapter.id)}>
      <circle className={styles.disc} r="27" />
      <g transform="scale(.58)"><RouteIcon index={index} /></g>
      <text className={styles.stepNumber} x="44" y="-9">0{index + 1}</text>
      <text className={styles.routeLabel} x="44" y="14">
        {balancedLines(chapter.title, 21).map((line, line_) => <tspan key={line} x="44" dy={line_ ? 21 : 0}>{line}</tspan>)}
      </text>
    </g>)}
  </>;
}

function ToolSet({id}: DrawingProps) {
  return <>
    {/* One typo, two outcomes: the browser shows it, the type checks catch it. */}
    <Window x={22} y={24} width={286} height={158} label="Browser">
      <rect className={styles.amberOutline} x="10" y="52" width="160" height="32" rx="8" />
      <text className={styles.smallLabel} x="18" y="74">S-101 · expres</text>
      <text className={styles.smallLabel} x="18" y="106">S-102 · standard</text>
      <text className={styles.smallLabel} x="18" y="138">S-103 · standard</text>
    </Window>
    <Window x={324} y={24} width={254} height={158} label="VS Code">
      <text className={styles.code} x="22" y="84">expres</text>
      <path className={styles.squiggle} d="M22 94q4-5 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0" />
      <path className={styles.cross} d="m18 120 13 13m0-13-13 13" />
      <text className={styles.smallLabel} x="40" y="133">underlined as you type</text>
    </Window>
    <rect className={styles.wash} x="22" y="236" width="556" height="190" rx="24" />
    <rect className={styles.paper} x="40" y="258" width="130" height="94" rx="12" />
    <text className={styles.code} x="105" y="296" textAnchor="middle">pnpm</text>
    <text className={styles.smallLabel} x="105" y="324" textAnchor="middle">installs</text>
    <Arrow id={id} d="M176 305H192" />
    <rect className={styles.goldPaper} x="198" y="258" width="170" height="94" rx="12" />
    <text className={styles.code} x="283" y="290" textAnchor="middle">Vite</text>
    <text className={styles.smallLabel} x="283" y="315" textAnchor="middle">serves the app,</text>
    <text className={styles.smallLabel} x="283" y="337" textAnchor="middle">strips the types</text>
    <rect className={styles.paper} x="392" y="258" width="168" height="94" rx="12" />
    <text className={styles.code} x="476" y="290" textAnchor="middle">tsc</text>
    <text className={styles.smallLabel} x="476" y="315" textAnchor="middle">checks the types</text>
    <path className={styles.cross} d="m426 327 11 11m0-11-11 11" />
    <text className={styles.smallLabel} x="444" y="339">build fails</text>
    <text className={styles.nodeLabel} x="40" y="404">Node.js runs the tools</text>
    {/* Vite's JavaScript reaches the browser; VS Code runs the same checks as tsc. */}
    <Arrow id={id} d="M283 252V190" secondary />
    <text className={styles.smallLabel} x="183" y="222">JavaScript</text>
    <path className={styles.dashedLine} d="M476 252V190" />
    <text className={styles.smallLabel} x="466" y="222" textAnchor="end">same checks</text>
  </>;
}

function Workflow({id}: DrawingProps) {
  const systems = [
    {x: 20, name: 'Windows', notes: ['WSL, or', 'Developer Mode']},
    {x: 215, name: 'macOS', notes: ['Git: letter', 'case matters']},
    {x: 410, name: 'Linux', notes: ['CI, servers', 'and WSL']},
  ];
  return <>
    {systems.map(system => <g key={system.name}>
      <rect className={system.name === 'Linux' ? styles.goldPaper : styles.paper} x={system.x} y="18" width="170" height="108" rx="16" />
      <text className={styles.nodeLabel} x={system.x + 85} y="52" textAnchor="middle">{system.name}</text>
      {system.notes.map((note, row) => <text key={note} className={styles.smallLabel} x={system.x + 85} y={80 + row * 22} textAnchor="middle">{note}</text>)}
      <Arrow id={id} d={`M${system.x + 85} 132V158`} secondary={system.name === 'Linux'} />
    </g>)}
    <rect className={styles.wash} x="16" y="166" width="568" height="218" rx="24" />
    <Window x={34} y={188} width={172} height={174} label="Terminal">
      <text className={styles.smallLabel} x="16" y="74">zsh, Starship</text>
      <text className={styles.smallLabel} x="16" y="104">runs pnpm</text>
      <text className={styles.smallLabel} x="16" y="134">and Git</text>
    </Window>
    <Window x={222} y={188} width={156} height={174} label="Git">
      <path className={styles.inkLine} d="M22 104H134M70 104Q90 104 100 80H130" />
      {[22, 70, 134].map(x => <circle key={x} className={styles.disc} cx={x} cy="104" r="8" />)}
      <circle className={styles.goldDisc} cx="130" cy="80" r="8" />
      <text className={styles.smallLabel} x="78" y="146" textAnchor="middle">time travel</text>
    </Window>
    <Window x={394} y={188} width={172} height={174} label="VS Code">
      <path className={styles.rule} d="M16 62H150M16 80H118M16 98H138" />
      <rect className={styles.wash} x="12" y="112" width="148" height="48" rx="8" />
      <path className={styles.inkLine} d="m24 128 7 6-7 6M38 142H50" />
      <text className={styles.smallLabel} x="60" y="142">terminal</text>
    </Window>
    <text className={styles.handNote} x="300" y="424" textAnchor="middle">Linux is the target</text>
  </>;
}

function EntryFiles() {
  return <>
    {/* Four nested layers, numbered like the files on the page; no code, just what each file is. */}
    <rect className={styles.provider} x="18" y="18" width="564" height="414" rx="24" />
    <text className={styles.stepNumber} x="40" y="52">01</text>
    <text className={styles.code} x="78" y="52">vite.config.ts</text>
    <text className={styles.smallLabel} x="40" y="78">configures Vite, which serves it all</text>
    <Window x={46} y={96} width={508} height={316} label="">
      <text className={styles.stepNumber} x="44" y="25">02</text>
      <text className={styles.code} x="82" y="25">index.html</text>
      <text className={styles.smallLabel} x="206" y="25">the page and its main script</text>
    </Window>
    <rect className={styles.wash} x="72" y="152" width="456" height="240" rx="16" />
    <rect className={styles.rootDiv} x="72" y="152" width="456" height="240" rx="16" />
    <text className={styles.stepNumber} x="94" y="184">03</text>
    <text className={styles.code} x="132" y="184">src/main.tsx</text>
    <text className={styles.smallLabel} x="94" y="210">creates React in the root div</text>
    <rect className={styles.paper} x="98" y="228" width="404" height="144" rx="14" />
    <text className={styles.stepNumber} x="120" y="260">04</text>
    <text className={styles.code} x="158" y="260">src/App.tsx</text>
    <text className={styles.smallLabel} x="120" y="286">the first component</text>
    <rect className={styles.goldPaper} x="120" y="306" width="164" height="44" rx="10" />
    <text className={styles.buttonLabel} x="202" y="334" textAnchor="middle">Count is 0</text>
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
  // The three parts named in 6.1: arrange creates the store, act calls its actions, assert checks.
  const phases = [
    {x: 18, name: 'Arrange', lines: ['a new', 'CounterStore'], number: '01'},
    {x: 216, name: 'Act', lines: ['setValue 42,', 'add 1'], number: '02'},
    {x: 414, name: 'Assert', lines: ['expect 43'], number: '03'},
  ];
  return <>
    <Arrow id={id} d="M190 112H210" />
    <Arrow id={id} d="M388 112H408" />
    {phases.map(phase => <g key={phase.name} transform={`translate(${phase.x} 26)`}>
      <rect className={phase.name === 'Assert' ? styles.goldPaper : styles.paper} width="168" height="158" rx="20" />
      <text className={styles.stepNumber} x="20" y="33">{phase.number}</text>
      <text className={styles.nodeLabel} x="20" y="71">{phase.name}</text>
      {phase.lines.map((line, row) => <text key={line} className={styles.smallLabel} x="20" y={107 + row * 24}>{line}</text>)}
    </g>)}
    {/* "It's worth seeing every new test fail once." */}
    <text className={styles.smallLabel} x="18" y="232">new counter, first run</text>
    <rect className={styles.failWash} x="18" y="246" width="236" height="92" rx="16" />
    <path className={styles.cross} d="m40 280 14 14m0-14-14 14" />
    <text className={styles.smallLabel} x="72" y="281">expected 1,</text>
    <text className={styles.smallLabel} x="72" y="306">received 0</text>
    <Arrow id={id} d="M262 292H338" />
    <text className={styles.smallLabel} x="300" y="278" textAnchor="middle">fix 1 → 0</text>
    <text className={styles.smallLabel} x="346" y="232">run again</text>
    <rect className={styles.passWash} x="346" y="246" width="236" height="92" rx="16" />
    <Check x={377} y={293} size={19} />
    <text className={styles.smallLabel} x="406" y="281">expected 0,</text>
    <text className={styles.smallLabel} x="406" y="306">received 0</text>
    <text className={styles.handNote} x="300" y="400" textAnchor="middle">every new test fails once</text>
  </>;
}

function Fetch({id}: DrawingProps) {
  return <>
    <Window x={16} y={24} width={172} height={140} label="Request">
      <text className={styles.code} x="16" y="74">RAMPS.json</text>
      <text className={styles.smallLabel} x="16" y="104">await or then</text>
    </Window>
    <Arrow id={id} d="M194 94H214" />
    <path className={styles.goldPaper} d="M300 24 380 94 300 164 220 94Z" />
    <text className={styles.codeSmall} x="300" y="100" textAnchor="middle">response.ok</text>
    <Window x={420} y={24} width={164} height={150} label="Board">
      <text className={styles.smallLabel} x="18" y="70">Ramp A</text><Check x={132} y={64} />
      <path className={styles.rule} d="M18 82H146" />
      <text className={styles.smallLabel} x="18" y="106">Ramp B</text><Check x={132} y={100} />
      <text className={styles.smallLabel} x="18" y="130">…</text>
    </Window>
    {/* The data goes through the store; the board only shows what the store has. */}
    <rect className={styles.wash} x="16" y="200" width="568" height="234" rx="24" />
    <text className={styles.code} x="124" y="234">store.status</text>
    <text className={styles.smallLabel} x="124" y="260">done and error</text>
    <text className={styles.smallLabel} x="124" y="282">in runInAction</text>
    <rect className={styles.paper} x="36" y="300" width="132" height="44" rx="22" />
    <text className={styles.smallLabel} x="102" y="328" textAnchor="middle">loading</text>
    <path className={styles.dashedLine} d="M102 294V176" />
    <text className={styles.smallLabel} x="112" y="190">init</text>
    <Arrow id={id} d="M346 140 444 256" />
    <text className={styles.smallLabel} x="376" y="190" textAnchor="end">ok</text>
    <rect className={styles.paper} x="440" y="262" width="124" height="44" rx="22" />
    <text className={styles.smallLabel} x="490" y="290" textAnchor="middle">done</text>
    <Check x={540} y={283} />
    <Arrow id={id} d="M502 256V182" />
    <Arrow id={id} d="M300 170V344" danger />
    <text className={styles.smallLabel} x="312" y="300">not ok:</text>
    <text className={styles.smallLabel} x="312" y="322">throw</text>
    <rect className={styles.paper} x="238" y="352" width="124" height="44" rx="22" />
    <text className={styles.smallLabel} x="300" y="380" textAnchor="middle">error</text>
    <Arrow id={id} d="M368 374H414" secondary />
    <rect className={styles.goldPaper} x="420" y="352" width="118" height="44" rx="10" />
    <text className={styles.nodeLabel} x="479" y="382" textAnchor="middle">Retry</text>
    <Arrow id={id} d="M479 402V418H102V350" dashed secondary />
  </>;
}

function Ui5({id}: DrawingProps) {
  return <>
    {/* Each UI5 part points at the region it makes on the real screen from 8.3. */}
    <rect className={styles.provider} x="210" y="20" width="374" height="414" rx="26" />
    <Window x={230} y={44} width={334} height={322} label="Shipment loading">
      <text className={styles.nodeLabel} x="18" y="84">6 / 10 pallets loaded</text>
      <text className={styles.smallLabel} x="18" y="124">60%</text>
      <rect className={styles.track} x="18" y="134" width="296" height="14" rx="7" />
      <rect className={styles.progressFill} x="18" y="134" width="178" height="14" rx="7" />
      <g className={styles.ui5Controls}>
        <rect className={styles.solidAccent} x="18" y="172" width="172" height="44" rx="8" />
        <path className={styles.onAccentLine} d="M40 185V203M31 194H49" />
        <text className={styles.onAccentText} x="60" y="201">Load pallet</text>
        <rect className={styles.outlineButton} x="200" y="172" width="114" height="44" rx="8" />
        <path className={styles.accentLine} d="M230 190a8 8 0 1 0 0 8M230 183v7h-7" />
        <text className={styles.accentText} x="246" y="201">Reset</text>
      </g>
      <Arrow id={id} d="M40 254V226" />
      <Arrow id={id} d="M226 254V226" />
      <text className={styles.smallLabel} x="133" y="280" textAnchor="middle">imported icons:</text>
      <text className={styles.smallLabel} x="133" y="302" textAnchor="middle">add, refresh</text>
    </Window>
    <text className={styles.handNote} x="397" y="408" textAnchor="middle">Load pallet stops at 10</text>
    <g transform="translate(14 52)">
      <rect className={styles.paper} width="166" height="68" rx="14" />
      <text className={styles.code} x="14" y="30">ThemeProvider</text>
      <text className={styles.smallLabel} x="14" y="54">wraps the app</text>
    </g>
    <Arrow id={id} d="M186 86H204" dashed />
    <g transform="translate(14 152)">
      <rect className={styles.paper} width="180" height="66" rx="14" />
      <text className={styles.codeSmall} x="10" y="28">ProgressIndicator</text>
      <text className={styles.smallLabel} x="10" y="52">6 of 10 is 60%</text>
    </g>
    <Arrow id={id} d="M200 185H244" />
    <g transform="translate(14 232)">
      <rect className={styles.paper} width="180" height="66" rx="14" />
      <text className={styles.code} x="14" y="30">Button</text>
      <text className={styles.smallLabel} x="14" y="54">Load pallet, Reset</text>
    </g>
    <Arrow id={id} d="M200 265H222V238H244" />
  </>;
}

function Help({id}: DrawingProps) {
  return <>
    <Window x={16} y={30} width={160} height={150} label="Editor">
      <path className={styles.rule} d="M18 64H142M18 84H112M18 104H132" />
      <text className={styles.smallLabel} x="18" y="138">your code</text>
    </Window>
    <Arrow id={id} d="M182 105H244" />
    <text className={styles.smallLabel} x="213" y="90" textAnchor="middle">saved</text>
    <rect className={styles.wash} x="250" y="50" width="184" height="110" rx="18" />
    <text className={styles.nodeLabel} x="342" y="96" textAnchor="middle">This browser</text>
    <text className={styles.smallLabel} x="342" y="126" textAnchor="middle">for each lesson</text>
    <Arrow id={id} d="M440 105H470" />
    <g transform="translate(478 44)" className={styles.package}>
      <path d="M0 0H62L88 26V112H0Z" /><path d="M62 0V26H88" />
    </g>
    <text className={styles.codeSmall} x="522" y="122" textAnchor="middle">.json</text>
    <text className={styles.smallLabel} x="522" y="184" textAnchor="middle">Download</text>
    <text className={styles.smallLabel} x="522" y="206" textAnchor="middle">my files</text>
    <Arrow id={id} d="M522 214V244" />
    <Window x={300} y={250} width={284} height={150} label="Your computer">
      <text className={styles.smallLabel} x="18" y="72">you import it here</text>
      <text className={styles.codeSmall} x="18" y="104">src/App.tsx</text>
      <text className={styles.smallLabel} x="18" y="130">is the editor's /App.tsx</text>
    </Window>
    <text className={styles.smallLabel} x="16" y="262">Show solution never</text>
    <text className={styles.smallLabel} x="16" y="284">overwrites your code.</text>
    <text className={styles.smallLabel} x="16" y="330">Online editor starts</text>
    <text className={styles.smallLabel} x="16" y="352">from the lesson's files,</text>
    <text className={styles.smallLabel} x="16" y="374">without your edits.</text>
  </>;
}

function TestKinds({id}: DrawingProps) {
  const kinds = [
    {x: 18, name: 'Store', tool: 'Vitest', runs: 'no browser', count: 'most tests'},
    {x: 214, name: 'Component', tool: 'Vitest', runs: 'with happy-dom', count: 'some'},
    {x: 410, name: 'End-to-end', tool: 'Playwright', runs: 'real browser', count: 'key paths'},
  ];
  return <>
    {kinds.map((kind, index) => <g key={kind.name} transform={`translate(${kind.x} 26)`}>
      <rect className={index === 2 ? styles.goldPaper : styles.paper} width="172" height="300" rx="20" />
      <g transform="translate(86 62)" className={styles.icon}>
        {index === 0 && <><rect x="-26" y="-24" width="52" height="48" rx="6" /><path d="M-26-8H26M-16 4H8M-16 14H14" /></>}
        {index === 1 && <><rect x="-30" y="-22" width="60" height="44" rx="6" /><path d="M-30-10H30" /><rect x="-18" y="0" width="36" height="12" rx="4" /></>}
        {index === 2 && <><rect x="-32" y="-24" width="64" height="48" rx="6" /><path d="M-32-12H32" /><circle cx="-24" cy="-18" r="1.5" /><circle cx="-18" cy="-18" r="1.5" /><path d="M-4 2 8 12 0 13 4 22" /></>}
      </g>
      <text className={styles.nodeLabel} x="86" y="138" textAnchor="middle">{kind.name}</text>
      <text className={styles.code} x="86" y="180" textAnchor="middle">{kind.tool}</text>
      <text className={styles.smallLabel} x="86" y="222" textAnchor="middle">{kind.runs}</text>
      <path className={styles.rule} d="M24 246H148" />
      <text className={styles.smallLabel} x="86" y="276" textAnchor="middle">{kind.count}</text>
    </g>)}
    <Arrow id={id} d="M40 372H560" secondary />
    <text className={styles.handNote} x="300" y="414" textAnchor="middle">slower, but closer to the user</text>
  </>;
}

const drawings: Record<CourseIllustrationTopic, React.ComponentType<DrawingProps>> = {
  intro: Intro, '01': ToolSet, '02': Workflow, '03': EntryFiles, '04': Mobx,
  '05': ShippingBoard, '06': Tests, '07': Fetch, '08': Ui5, help: Help, 'test-kinds': TestKinds,
};

/** Phone layouts with their own canvas; they replace the wide drawing in narrow panes. */
const narrowDrawings: Partial<Record<CourseIllustrationTopic, {Drawing: React.ComponentType<DrawingProps>; viewBox: string}>> = {
  intro: {Drawing: IntroNarrow, viewBox: '0 0 300 600'},
};

// "4.2. Create store" and "Create store" name the same page.
const plainTitle = (title = '') => title.replace(/^\d+(\.\d+)*\.\s*/, '').trim();

// Below these scales the text in a drawing or a screenshot gets too small to read (about 12px).
const readableDrawing = .7;
const readableScreenshot = .75;

/** Scale of the visible drawing or screenshot against its own size. */
function shownScale(stage: HTMLElement) {
  const image = stage.querySelector('img');
  if (image) return image.naturalWidth ? image.getBoundingClientRect().width / image.naturalWidth : 1;
  const drawing = [...stage.querySelectorAll('svg')].find(svg => getComputedStyle(svg).display !== 'none');
  const box = drawing?.viewBox.baseVal;
  if (!drawing || !box?.width) return 1;
  const shown = drawing.getBoundingClientRect();
  return Math.min(shown.width / box.width, shown.height / box.height);
}

/** A chapter's visual companion; the outer region scrolls inside a flex pane. */
export default function CourseIllustration({topic, illustration, pageTitle}: Props) {
  const [enlarged, setEnlarged] = useState(false);
  const [small, setSmall] = useState(false);
  const pane = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const id = `course-illustration-${useId().replace(/:/g, '')}`;
  const chapter = chapters[topic];
  const Drawing = drawings[topic];
  const narrow = narrowDrawings[topic];
  const illustrationUrl = useBaseUrl(illustration?.src ?? '/');
  // Files named name@2x.png are captured at twice the size they are meant to be shown.
  const density = illustration && /@2x\.\w+$/.test(illustration.src) ? 2 : 1;
  // The parent builds a new illustration object on every render; the file is what matters.
  const imageSrc = illustration?.src;

  useEffect(() => {
    const element = pane.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    let width = -1;
    let height = -1;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (stage.current) setSmall(shownScale(stage.current) < (imageSrc ? readableScreenshot : readableDrawing));
      });
    };
    // A new pane size means a new fit: leave the enlarged view and measure again.
    const observer = new ResizeObserver(([entry]) => {
      const {width: nextWidth, height: nextHeight} = entry.contentRect;
      if (Math.abs(nextWidth - width) < 1 && Math.abs(nextHeight - height) < 1) return;
      width = nextWidth;
      height = nextHeight;
      setEnlarged(false);
      measure();
    });
    observer.observe(element);
    const image = element.querySelector('img');
    image?.addEventListener('load', measure);
    return () => {
      observer.disconnect();
      image?.removeEventListener('load', measure);
      cancelAnimationFrame(frame);
    };
  }, [imageSrc, topic]);

  const heading = illustration?.title ?? chapter.title;
  // The reading pane already shows the lesson title; do not repeat it here.
  const showHeading = plainTitle(heading) !== plainTitle(pageTitle);
  const showEyebrow = topic !== 'intro' || !illustration;
  const kind = illustration?.frame === 'browser' ? 'screenshot' : 'diagram';
  const caption = illustration ? illustration.description : chapter.caption;
  // A 2x file is given only through srcset, so every screen reads it at half its pixel size.
  const image = illustration && (density > 1
    ? <img className={styles.drawing} srcSet={`${illustrationUrl} ${density}x`} alt={illustration.alt} />
    : <img className={styles.drawing} src={illustrationUrl} alt={illustration.alt} />);
  // A drawing is one figure; the phone layout (if any) only replaces the wide one on narrow panes.
  const svg = (Content: React.ComponentType<DrawingProps>, viewBox: string, variant: 'wide' | 'narrow') => {
    const prefix = variant === 'wide' ? id : `${id}-narrow`;
    return <svg className={`${styles.drawing} ${variant === 'wide' ? styles.wideDrawing : styles.narrowDrawing}`}
      viewBox={viewBox} role="img" aria-labelledby={`${prefix}-title`} aria-describedby={`${prefix}-description`} focusable="false">
      <title id={`${prefix}-title`}>{chapter.title}</title>
      <desc id={`${prefix}-description`}>{chapter.description}</desc>
      <defs>
        <marker id={`${prefix}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path className={styles.arrowHead} d="m1 1 7 4-7 4" />
        </marker>
        <marker id={`${prefix}-amber`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path className={styles.amberHead} d="m1 1 7 4-7 4" />
        </marker>
        <marker id={`${prefix}-danger`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path className={styles.dangerHead} d="m1 1 7 4-7 4" />
        </marker>
      </defs>
      <Content id={prefix} />
    </svg>;
  };
  return <section ref={pane} className={`${styles.illustration} ${narrow && !illustration ? styles.hasNarrow : ''}`}
    data-course-illustration={topic} aria-label={`${heading} illustration`} tabIndex={0}>
    <figure className={`${styles.sheet} ${small || enlarged ? styles.withTools : ''}`}>
      {(showEyebrow || showHeading) && <header className={styles.heading}>
        {showEyebrow && <p className={styles.eyebrow}>{chapterLabel(topic)}</p>}
        {showHeading && <h2>{heading}</h2>}
      </header>}
      {(small || enlarged) && <div className={styles.diagramTools}>
        <button type="button" className="course-button" aria-pressed={enlarged} aria-controls={`${id}-drawing`}
          onClick={() => setEnlarged(value => !value)}>{enlarged ? `Fit ${kind}` : `Enlarge ${kind}`}</button>
        {enlarged && <span>Scroll the {kind} to see every detail.</span>}
      </div>}
      <div ref={stage} id={`${id}-drawing`} className={`${styles.stage} ${enlarged ? styles.enlarged : ''}`}
        tabIndex={enlarged ? 0 : undefined} role={enlarged ? 'region' : undefined}
        aria-label={enlarged ? `Enlarged ${kind}; scroll to explore` : undefined}>
        {illustration ? illustration.frame === 'browser'
          // A real screenshot of the app in a browser frame; the page reaches the frame's edges.
          ? <BrowserWindow className={styles.frame} bodyStyle={{padding: 0}} url={illustration.url ?? 'localhost:5173'}>{image}</BrowserWindow>
          : image
          : <>
            {svg(Drawing, '0 0 600 450', 'wide')}
            {narrow && svg(narrow.Drawing, narrow.viewBox, 'narrow')}
          </>}
      </div>
      {caption && <figcaption className={styles.caption}>
        <span className={styles.captionLine} aria-hidden="true" />
        <p>{caption}</p>
      </figcaption>}
    </figure>
  </section>;
}
