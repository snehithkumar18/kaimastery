import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  Sparkles,
  Layers,
  Zap,
  Info,
  ChevronRight
} from 'lucide-react';

const YoutubeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);
import { audioEngine } from '../../lib/audioEngine';

export interface ExerciseFormDetail {
  id: string;
  name: string;
  category: 'Push' | 'Pull' | 'Core' | 'Legs' | 'Static Lever';
  level: number;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  tendonLoad: 'Mild' | 'Moderate' | 'High' | 'Elite Extreme';
  activationPercentages: { muscle: string; percent: number }[];
  wrongForm: {
    title: string;
    mistakes: string[];
    hazardWarning: string;
  };
  rightForm: {
    title: string;
    cues: string[];
    biomechanicalBenefit: string;
  };
  kaiAudioCue: string;
  youtubeTutorialUrl?: string;
}

export const EXERCISE_FORM_DATA: ExerciseFormDetail[] = [
  {
    id: 'push_up',
    name: 'Standard Push-Up',
    category: 'Push',
    level: 1,
    primaryMuscles: ['Pectoralis Major', 'Anterior Deltoid', 'Triceps Brachii'],
    secondaryMuscles: ['Serratus Anterior', 'Core (Rectus Abdominis)', 'Gluteus Maximus'],
    tendonLoad: 'Mild',
    activationPercentages: [
      { muscle: 'Pectoralis Major', percent: 50 },
      { muscle: 'Triceps Brachii', percent: 25 },
      { muscle: 'Anterior Deltoid', percent: 15 },
      { muscle: 'Core & Serratus', percent: 10 }
    ],
    wrongForm: {
      title: 'The "Flared Elbow & Sagging Spine" Trap',
      mistakes: [
        'Elbows flaring out at 90° (T-shape) causing subacromial impingement',
        'Sagging hips (anterior pelvic tilt) putting shear stress on L4-L5 lumbar vertebrae',
        'Head poking forward to fake chest depth without actually reaching full range'
      ],
      hazardWarning: 'Shoulder capsule grinding, rotator cuff tears, and lower back hyperextension.'
    },
    rightForm: {
      title: 'The "Arrowhead Hollow-Body" Lock',
      cues: [
        'Keep elbows tracking back at 45° like an arrowhead, not a T',
        'Clench glutes and lock ribs down into a rigid hollow-body plank',
        'Descend until chest grazes floor; protract shoulder blades firmly at apex'
      ],
      biomechanicalBenefit: 'Full pectoral fiber stretch with zero shoulder impingement and bulletproof core bracing.'
    },
    kaiAudioCue: 'Elbows at 45 degrees. Squeeze your glutes and push the floor away at the top.'
  },
  {
    id: 'pull_up',
    name: 'Strict Deadstop Pull-Up',
    category: 'Pull',
    level: 3,
    primaryMuscles: ['Latissimus Dorsi', 'Biceps Brachii', 'Brachioradialis'],
    secondaryMuscles: ['Lower Trapezius', 'Rhomboids', 'Teres Major', 'Core'],
    tendonLoad: 'Moderate',
    activationPercentages: [
      { muscle: 'Latissimus Dorsi', percent: 55 },
      { muscle: 'Biceps & Forearms', percent: 25 },
      { muscle: 'Rhomboids & Traps', percent: 12 },
      { muscle: 'Core Bracing', percent: 8 }
    ],
    wrongForm: {
      title: 'The "Kipping Neck-Reacher" Trap',
      mistakes: [
        'Kicking knees and swinging hips to bypass lat muscle recruitment',
        'Reaching chin over bar while shoulders remain shrugged forward into ears',
        'Dropping rapidly into bottom without controlling the eccentric phase'
      ],
      hazardWarning: 'Distal bicep tendon strain, labrum tears, and zero true vertical pull strength.'
    },
    rightForm: {
      title: 'The "Chest-To-Bar Scapular Depressor"',
      cues: [
        'Start from full dead hang; depress scapula (shoulders down) before bending elbows',
        'Drive elbows down towards your back pockets, aiming clavicle to bar',
        'Control the descent for 2-3 seconds until arms are completely locked out'
      ],
      biomechanicalBenefit: 'Complete latissimus motor unit recruitment and bulletproof distal bicep tendon resilience.'
    },
    kaiAudioCue: 'Depress your shoulder blades first. Drive elbows to your back pockets—no swinging.'
  },
  {
    id: 'dips',
    name: 'Parallel Bar Dips',
    category: 'Push',
    level: 4,
    primaryMuscles: ['Lower Pectoralis', 'Triceps Brachii (All 3 Heads)', 'Anterior Deltoid'],
    secondaryMuscles: ['Latissimus Dorsi (Stabilizer)', 'Rhomboids', 'Wrist Flexors'],
    tendonLoad: 'High',
    activationPercentages: [
      { muscle: 'Triceps Brachii', percent: 45 },
      { muscle: 'Lower Pectoralis', percent: 35 },
      { muscle: 'Anterior Deltoid', percent: 15 },
      { muscle: 'Wrist Stabilizers', percent: 5 }
    ],
    wrongForm: {
      title: 'The "Shoulder Dump & Short Dip" Trap',
      mistakes: [
        'Allowing shoulders to roll forward (anterior glide) at the bottom',
        'Dropping lower than your passive mobility allows, stressing AC joint',
        'Flaring elbows outward rather than maintaining parallel forearm path'
      ],
      hazardWarning: 'Anterior shoulder capsule dislocation stress and sternal costochondritis.'
    },
    rightForm: {
      title: 'The "Active Scapular Depression" Dip',
      cues: [
        'Depress shoulders hard into the bars; keep chest open and neck long',
        'Lean torso slightly forward (15-20°) to bias lower chest fibers',
        'Descend to 90° elbow bend; explode up to active locked out top hold'
      ],
      biomechanicalBenefit: 'Massive triceps and lower chest overload while keeping rotator cuff seated securely in glenoid fossa.'
    },
    kaiAudioCue: 'Keep shoulders depressed. Never let your shoulders dump forward at the bottom.'
  },
  {
    id: 'l_sit',
    name: 'Floor / Bar L-Sit',
    category: 'Core',
    level: 6,
    primaryMuscles: ['Rectus Abdominis', 'Iliopsoas (Hip Flexors)', 'Quadriceps (Rectus Femoris)'],
    secondaryMuscles: ['Triceps Brachii', 'Lower Trapezius (Depressors)', 'Forearms'],
    tendonLoad: 'Moderate',
    activationPercentages: [
      { muscle: 'Hip Flexors (Psoas)', percent: 40 },
      { muscle: 'Rectus Abdominis', percent: 35 },
      { muscle: 'Quadriceps (Knee Lock)', percent: 15 },
      { muscle: 'Scapular Depressors', percent: 10 }
    ],
    wrongForm: {
      title: 'The "Bent Knee & Sunken Shoulder" Trap',
      mistakes: [
        'Allowing knees to bend due to weak quad compression and hamstring tightness',
        'Shoulders shrugging up into ears with zero scapular depression',
        'Hips sitting behind hands instead of pushing forward between palms'
      ],
      hazardWarning: 'Psoas cramping, lack of tendon adaptation, and inability to unlock levers.'
    },
    rightForm: {
      title: 'The "Iron Compression V-Lock"',
      cues: [
        'Push hands through floor/bars; push body as high as possible (depression)',
        'Point toes hard and squeeze quads until knees are locked completely straight',
        'Pull thighs upward towards ribs using abdominal compression'
      ],
      biomechanicalBenefit: 'Extreme neurological core compression, building the kinetic bridge for Planche and Manna.'
    },
    kaiAudioCue: 'Push the floor through the earth. Point your toes and lock your knees into steel.'
  },
  {
    id: 'handstand',
    name: 'Freestanding Handstand',
    category: 'Static Lever',
    level: 7,
    primaryMuscles: ['Anterior & Lateral Deltoids', 'Trapezius (Upper & Lower Elevation)', 'Forearm Flexors'],
    secondaryMuscles: ['Core (Hollow Body)', 'Gluteus', 'Triceps (Lockout)'],
    tendonLoad: 'High',
    activationPercentages: [
      { muscle: 'Shoulders & Trapezius', percent: 45 },
      { muscle: 'Forearm Grip & Wrists', percent: 30 },
      { muscle: 'Core & Glutes (Alignment)', percent: 15 },
      { muscle: 'Triceps Extension', percent: 10 }
    ],
    wrongForm: {
      title: 'The "Banana Back Scorpian" Trap',
      mistakes: [
        'Arching lower back into a banana curve to compensate for closed shoulders',
        'Bent elbows trying to muscle balance rather than locking bone-on-bone',
        'Flat hands with relaxed fingers instead of active claw grip'
      ],
      hazardWarning: 'Extreme wrist hyperextension sprains and lumbar facet joint compression.'
    },
    rightForm: {
      title: 'The "Straight Line Bone-Stacked" Handstand',
      cues: [
        'Claw floor with fingertips like talons (cambered hand grip)',
        'Open shoulders fully (180° flexion) and elevate traps toward ears',
        'Posterior pelvic tilt: ribs glued to hips, toes pointed straight to ceiling'
      ],
      biomechanicalBenefit: 'Bone-stacked vertical equilibrium requiring minimum energy expenditure.'
    },
    kaiAudioCue: 'Claw the ground with your fingers. Open your shoulders 180 degrees and tuck your ribs.'
  },
  {
    id: 'muscle_up',
    name: 'Strict Bar Muscle-Up',
    category: 'Pull',
    level: 8,
    primaryMuscles: ['Latissimus Dorsi', 'Pectoralis Major', 'Triceps Brachii'],
    secondaryMuscles: ['Forearm Flexors (False Grip)', 'Core', 'Rear Deltoids'],
    tendonLoad: 'High',
    activationPercentages: [
      { muscle: 'Explosive Lats & Teres', percent: 40 },
      { muscle: 'Triceps & Chest Transition', percent: 35 },
      { muscle: 'Forearms & Wrist Turn', percent: 15 },
      { muscle: 'Abdominal Bracing', percent: 10 }
    ],
    wrongForm: {
      title: 'The "Chicken Wing Elbow" Trap',
      mistakes: [
        'Throwing one elbow over the bar first while the other lags behind',
        'Excessive swing kick with knees bent',
        'Failing to pull high enough (below sternum) before initiating transition'
      ],
      hazardWarning: 'Severe rotator cuff tears, subscapularis tendonitis, and sternoclavicular trauma.'
    },
    rightForm: {
      title: 'The "High-Pull Arc & Simultaneous Roll"',
      cues: [
        'Pull explosively around the bar in a curved C-arc, aiming chest to navel',
        'At the apex, rotate both wrists simultaneously over the bar together',
        'Dip upward with controlled tricep drive to full support lockout'
      ],
      biomechanicalBenefit: 'Elite neurological explosive power and seamless kinetic transfer from pull to press.'
    },
    kaiAudioCue: 'Both elbows over the bar together. Never chicken wing—protect your shoulders.'
  },
  {
    id: 'front_lever',
    name: 'Full Front Lever',
    category: 'Static Lever',
    level: 9,
    primaryMuscles: ['Latissimus Dorsi (Full Length)', 'Teres Major', 'Rectus Abdominis'],
    secondaryMuscles: ['Rear Deltoids', 'Pectoralis Minor', 'Gluteus', 'Forearms'],
    tendonLoad: 'Elite Extreme',
    activationPercentages: [
      { muscle: 'Latissimus Dorsi (Straight Arm)', percent: 55 },
      { muscle: 'Core & Abdominal Wall', percent: 25 },
      { muscle: 'Rear Delts & Rhomboids', percent: 12 },
      { muscle: 'Glutes & Hamstrings', percent: 8 }
    ],
    wrongForm: {
      title: 'The "Pike Hip & Bent Arm" Trap',
      mistakes: [
        'Bending elbows slightly to reduce leverage (robbing straight-arm tendon gains)',
        'Piking hips upward (bent at waist) because core cannot bridge to lats',
        'Retracting scapula excessively instead of maintaining neutral depression'
      ],
      hazardWarning: 'Distal bicep tendon strain and false progression illusions.'
    },
    rightForm: {
      title: 'The "180° Iron Lat Lever"',
      cues: [
        'Elbows locked like cast iron; push down against the bar like a straight-arm pulldown',
        'Body completely parallel to floor in one single horizontal line from head to toe',
        'Engage glutes to eliminate any hip sag or hip pike'
      ],
      biomechanicalBenefit: 'Maximum possible straight-arm horizontal pulling strength on earth.'
    },
    kaiAudioCue: 'Push the bar down through your lats. Straight arms—zero bend. One iron plank.'
  },
  {
    id: 'planche',
    name: 'Full Planche',
    category: 'Static Lever',
    level: 10,
    primaryMuscles: ['Anterior Deltoid (Extreme Load)', 'Biceps Brachii Tendons', 'Serratus Anterior'],
    secondaryMuscles: ['Pectoralis Major', 'Core', 'Gluteus Maximus', 'Lower Back'],
    tendonLoad: 'Elite Extreme',
    activationPercentages: [
      { muscle: 'Anterior Deltoids', percent: 60 },
      { muscle: 'Bicep Tendons (Straight-Arm)', percent: 20 },
      { muscle: 'Serratus & Upper Back', percent: 12 },
      { muscle: 'Core & Posterior Chain', percent: 8 }
    ],
    wrongForm: {
      title: 'The "Retracted Winged Scapula" Trap',
      mistakes: [
        'Retracting shoulder blades (letting chest collapse between shoulders)',
        'Hyperextending lumbar spine (curving back like a banana to hold legs up)',
        'Bending elbows into a pseudo-planche push-up posture'
      ],
      hazardWarning: 'Catastrophic bicep tendon tear, wrist TFCC strain, and anterior capsule tears.'
    },
    rightForm: {
      title: 'The "Hollow Protracted Apex"',
      cues: [
        'Lean forward until shoulders are far past wrists with locked straight arms',
        'Maximum scapular protraction: dome upper back to ceiling like an angry cat',
        'Posterior pelvic tilt: clamp glutes hard to bring legs in line with shoulders'
      ],
      biomechanicalBenefit: 'The absolute apex of human bodyweight leverage and tendon force transmission.'
    },
    kaiAudioCue: 'Lean forward past your wrists. Push the floor away into maximum protraction. Lock in!'
  }
];

interface BiomechanicsMuscleLabProps {
  initialExerciseId?: string;
  onLaunchWorkout?: (exerciseName: string) => void;
  onTestBenchmark?: (exerciseId: string) => void;
}

export const BiomechanicsMuscleLab: React.FC<BiomechanicsMuscleLabProps> = ({
  initialExerciseId = 'push_up',
  onLaunchWorkout,
  onTestBenchmark
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialExerciseId);
  const [activeTab, setActiveTab] = useState<'form' | 'muscles' | 'biomechanics'>('form');
  const [bodyView, setBodyView] = useState<'front' | 'back'>('front');
  const [speakingCue, setSpeakingCue] = useState(false);

  const selectedExercise =
    EXERCISE_FORM_DATA.find((e) => e.id === selectedId) || EXERCISE_FORM_DATA[0];

  const handlePlayVoice = () => {
    setSpeakingCue(true);
    audioEngine.speakKai(selectedExercise.kaiAudioCue);
    setTimeout(() => setSpeakingCue(false), 3000);
  };

  const getTendonBadgeColor = (load: string) => {
    switch (load) {
      case 'Mild':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Moderate':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'High':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Elite Extreme':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse';
      default:
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
    }
  };

  return (
    <div className="w-full rounded-[2.5rem] bg-[#0A0D18] border border-purple-900/40 p-4 sm:p-6 text-slate-100 shadow-2xl overflow-hidden font-sans">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-purple-900/40 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-purple-600/30 text-purple-300 border border-purple-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
              <Activity className="w-3 h-3 text-purple-400" />
              Fitonomy-Grade Anatomy Engine
            </span>
            <span className="text-xs text-slate-400 font-bold">
              Level {selectedExercise.level}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            Biomechanical Form & Muscle Lab
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Anatomical muscle recruitment, tendon loads, and Right vs. Wrong mistake prevention.
          </p>
        </div>

        {/* Listen to Kai Cue Button */}
        <button
          onClick={handlePlayVoice}
          className={`px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto ${
            speakingCue
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/40 ring-2 ring-purple-300'
              : 'bg-slate-800/90 text-purple-300 hover:bg-slate-800 border border-purple-500/30'
          }`}
        >
          <Volume2 className={`w-4 h-4 ${speakingCue ? 'animate-bounce text-white' : 'text-purple-400'}`} />
          <span>{speakingCue ? 'Kai Speaking...' : 'Hear Sensei Cue'}</span>
        </button>
      </div>

      {/* Movement Selector Horizontal Scroll */}
      <div className="py-3 overflow-x-auto flex items-center gap-2 no-scrollbar">
        {EXERCISE_FORM_DATA.map((ex) => (
          <button
            key={ex.id}
            onClick={() => setSelectedId(ex.id)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedId === ex.id
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 scale-102 border border-purple-400/40'
                : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800 hover:border-purple-900/50'
            }`}
          >
            <span>{ex.name}</span>
            <span className="text-[10px] opacity-75">Lvl {ex.level}</span>
          </button>
        ))}
      </div>

      {/* Mode Sub-Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-slate-800 my-3">
        <button
          onClick={() => setActiveTab('form')}
          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'form'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          <span>Right vs Wrong</span>
        </button>
        <button
          onClick={() => setActiveTab('muscles')}
          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'muscles'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Muscle Heatmap</span>
        </button>
        <button
          onClick={() => setActiveTab('biomechanics')}
          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'biomechanics'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          <span>Tendon Dynamics</span>
        </button>
      </div>

      {/* TAB 1: RIGHT FORM VS WRONG FORM (FITONOMY SIGNATURE FEATURE) */}
      {activeTab === 'form' && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          {/* Side-by-Side Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* WRONG FORM CARD */}
            <div className="rounded-3xl bg-gradient-to-b from-rose-950/40 via-slate-900 to-black/80 border border-rose-500/40 p-4 sm:p-5 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-rose-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-rose-600/30 flex items-center justify-center text-rose-400 border border-rose-500/40">
                    <XCircle className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-rose-400 block">
                      Common Mistake
                    </span>
                    <h4 className="text-sm font-black text-rose-100">
                      {selectedExercise.wrongForm.title}
                    </h4>
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-extrabold border border-rose-500/30">
                  ❌ WRONG
                </span>
              </div>

              {/* Mistake Checklist */}
              <div className="space-y-2.5 my-4">
                {selectedExercise.wrongForm.mistakes.map((mistake, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="text-rose-400 font-black mt-0.5">✕</span>
                    <span className="leading-snug">{mistake}</span>
                  </div>
                ))}
              </div>

              {/* Medical / Injury Hazard Warning Box */}
              <div className="p-3 rounded-2xl bg-rose-950/60 border border-rose-500/30 text-rose-200 text-xs">
                <span className="font-black text-rose-400 block mb-0.5 flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                  Injury Hazard:
                </span>
                <p className="text-[11px] leading-relaxed text-rose-200/90 font-medium">
                  {selectedExercise.wrongForm.hazardWarning}
                </p>
              </div>
            </div>

            {/* RIGHT FORM CARD */}
            <div className="rounded-3xl bg-gradient-to-b from-emerald-950/30 via-slate-900 to-black/80 border border-emerald-500/40 p-4 sm:p-5 shadow-xl relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-emerald-600/30 flex items-center justify-center text-emerald-400 border border-emerald-500/40">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                      Kai Sensei Standard
                    </span>
                    <h4 className="text-sm font-black text-emerald-100">
                      {selectedExercise.rightForm.title}
                    </h4>
                  </div>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/30">
                  ✔️ CORRECT
                </span>
              </div>

              {/* Cues Checklist */}
              <div className="space-y-2.5 my-4">
                {selectedExercise.rightForm.cues.map((cue, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                    <span className="text-emerald-400 font-black mt-0.5">✓</span>
                    <span className="leading-snug">{cue}</span>
                  </div>
                ))}
              </div>

              {/* Biomechanical Advantage Box */}
              <div className="p-3 rounded-2xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-200 text-xs">
                <span className="font-black text-emerald-400 block mb-0.5 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Biomechanical Advantage:
                </span>
                <p className="text-[11px] leading-relaxed text-emerald-200/90 font-medium">
                  {selectedExercise.rightForm.biomechanicalBenefit}
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: ANATOMICAL MUSCLE HEATMAP (FITONOMY 3D HIGHLIGHTING) */}
      {activeTab === 'muscles' && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          {/* Front / Back Toggle & Tendon Rating */}
          <div className="flex items-center justify-between bg-slate-900/90 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">Anatomy Perspective:</span>
              <div className="flex gap-1 p-0.5 bg-black/60 rounded-xl border border-slate-700">
                <button
                  onClick={() => setBodyView('front')}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    bodyView === 'front'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Front Kinetic Chain
                </button>
                <button
                  onClick={() => setBodyView('back')}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    bodyView === 'back'
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Posterior Chain
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-bold hidden sm:inline">Tendon Load:</span>
              <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full border ${getTendonBadgeColor(selectedExercise.tendonLoad)}`}>
                {selectedExercise.tendonLoad}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            {/* Visual Anatomical Body Silhouette Heatmap */}
            <div className="relative rounded-3xl bg-gradient-to-b from-slate-900 via-[#101428] to-[#0B0D18] border border-purple-500/30 p-5 flex flex-col items-center justify-center min-h-[260px] shadow-inner overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#7c3aed_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />

              {/* Glowing Muscle SVG Silhouette Mockup */}
              <div className="relative z-10 w-44 h-56 flex items-center justify-center">
                <svg viewBox="0 0 200 300" className="w-full h-full filter drop-shadow-[0_0_15px_rgba(124,58,237,0.4)]">
                  {/* Head */}
                  <circle cx="100" cy="35" r="18" fill="#1E293B" stroke="#475569" strokeWidth="2" />
                  
                  {/* Torso & Core */}
                  <path
                    d="M75 55 L125 55 L115 140 L85 140 Z"
                    fill={selectedExercise.category === 'Core' || selectedExercise.primaryMuscles.includes('Rectus Abdominis') ? '#EF4444' : '#1E293B'}
                    stroke="#475569"
                    strokeWidth="2"
                    className="transition-colors duration-500"
                  />
                  
                  {/* Pectorals / Chest or Lats */}
                  <ellipse
                    cx="88" cy="75" rx="12" ry="10"
                    fill={selectedExercise.primaryMuscles.includes('Pectoralis Major') || selectedExercise.primaryMuscles.includes('Latissimus Dorsi') ? '#F59E0B' : '#334155'}
                  />
                  <ellipse
                    cx="112" cy="75" rx="12" ry="10"
                    fill={selectedExercise.primaryMuscles.includes('Pectoralis Major') || selectedExercise.primaryMuscles.includes('Latissimus Dorsi') ? '#F59E0B' : '#334155'}
                  />

                  {/* Shoulders (Deltoids) */}
                  <circle
                    cx="65" cy="62" r="11"
                    fill={selectedExercise.primaryMuscles.some((m) => m.includes('Deltoid')) ? '#EF4444' : '#334155'}
                  />
                  <circle
                    cx="135" cy="62" r="11"
                    fill={selectedExercise.primaryMuscles.some((m) => m.includes('Deltoid')) ? '#EF4444' : '#334155'}
                  />

                  {/* Arms (Biceps / Triceps) */}
                  <path
                    d="M62 73 L50 120 L45 155"
                    stroke={selectedExercise.primaryMuscles.some((m) => m.includes('Triceps') || m.includes('Biceps')) ? '#F59E0B' : '#475569'}
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <path
                    d="M138 73 L150 120 L155 155"
                    stroke={selectedExercise.primaryMuscles.some((m) => m.includes('Triceps') || m.includes('Biceps')) ? '#F59E0B' : '#475569'}
                    strokeWidth="10"
                    strokeLinecap="round"
                  />

                  {/* Legs (Quads / Glutes) */}
                  <path
                    d="M87 140 L82 220 L78 285"
                    stroke={selectedExercise.category === 'Legs' ? '#EF4444' : '#334155'}
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path
                    d="M113 140 L118 220 L122 285"
                    stroke={selectedExercise.category === 'Legs' ? '#EF4444' : '#334155'}
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Heatmap Legend Pin */}
                <div className="absolute bottom-2 inset-x-2 flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-wider bg-black/60 py-1 rounded-xl border border-slate-800">
                  <span className="flex items-center gap-1 text-amber-400">
                    <span className="w-2 h-2 rounded-full bg-amber-400" /> Primary Fire
                  </span>
                  <span className="flex items-center gap-1 text-purple-400">
                    <span className="w-2 h-2 rounded-full bg-purple-500" /> Stabilizer
                  </span>
                </div>
              </div>
            </div>

            {/* Percentage Activation Breakdown Cards */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-purple-300">
                Neurological Muscle Recruitment Breakdown
              </h4>

              <div className="space-y-2.5">
                {selectedExercise.activationPercentages.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-xs font-black">
                      <span className="text-slate-200">{item.muscle}</span>
                      <span className="text-amber-400 font-mono">{item.percent}%</span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 via-amber-400 to-rose-500 rounded-full transition-all duration-500"
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Stabilizer Muscles Tag Cloud */}
              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
                  Secondary & Synergist Stabilizers:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedExercise.secondaryMuscles.map((sec, i) => (
                    <span
                      key={i}
                      className="text-[10px] font-black px-2.5 py-1 rounded-xl bg-purple-950/40 text-purple-300 border border-purple-800/40"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: TENDON ADAPTATION & JOINT DYNAMICS */}
      {activeTab === 'biomechanics' && (
        <div className="space-y-3 pt-1 animate-fadeIn">
          <div className="p-4 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              <h4 className="text-sm font-black text-white">
                Tendon Collagen Synthesis & Recovery Timeline
              </h4>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Muscles adapt to mechanical tension within 48 to 72 hours through myofibrillar hypertrophy.
              However, <strong>dense connective tissue (collagen fibrils in bicep, rotator cuff, and patellar tendons)</strong> takes 
              between <strong>90 to 180 days</strong> to remodel.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-center">
              <div className="p-3 rounded-2xl bg-black/50 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Tendon Rating</div>
                <div className="text-sm font-black text-amber-400 mt-0.5">{selectedExercise.tendonLoad}</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/50 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Tempo Cadence</div>
                <div className="text-sm font-black text-purple-400 mt-0.5">3-1-1 Biomechanical</div>
              </div>
              <div className="p-3 rounded-2xl bg-black/50 border border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Optimal Frequency</div>
                <div className="text-sm font-black text-emerald-400 mt-0.5">3x Weekly</div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-purple-950/30 border border-purple-500/20 text-xs text-purple-200 flex items-start gap-2">
              <Info className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Kai Sensei Principle:</strong> If you feel sharp tendon pinch rather than muscular burn, 
                immediately regress to the foundation stage. Tendons do not have direct vascular supply—they hydrate through slow time-under-tension.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Action Footer Bar */}
      <div className="mt-4 pt-3 border-t border-purple-900/40 flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div className="text-xs text-slate-400 font-medium text-center sm:text-left">
          Ready to verify this movement under strict clinical standards?
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {/* YouTube Master Tutorial Button */}
          <a
            href={selectedExercise.youtubeTutorialUrl || `https://www.youtube.com/results?search_query=kai+mastery+${encodeURIComponent(selectedExercise.name)}+form`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-lg shadow-rose-600/30 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <YoutubeIcon className="w-4 h-4 text-white" />
            <span>YouTube Tutorial</span>
          </a>

          {onTestBenchmark && (
            <button
              onClick={() => onTestBenchmark(selectedExercise.id)}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black shadow-lg shadow-purple-600/30 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Test Form Benchmark</span>
            </button>
          )}

          {onLaunchWorkout && (
            <button
              onClick={() => onLaunchWorkout(selectedExercise.name)}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-black border border-purple-500/30 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <span>Train Movement</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

    </div>
  );
};
