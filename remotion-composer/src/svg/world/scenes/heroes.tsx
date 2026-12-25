// Chỉ để tham khảo bố cục: hook của 30 kịch bản. Đừng dùng nguyên xi một cảnh nào trong đây.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person} from '../person/Person';
import {PEOPLE} from '../person/presets';
import {PAL} from '../style';
import {Sky, Hills, Ground, Water, Tree, Building, Plume, Cloud, Lightning, Snow, Rain} from '../scene/Backdrop';
import {Truss, Panel, Rock} from '../scene/Props';
import {SuspensionBridge, Dam, Volcano, Wave, Iceberg, CrossSection} from '../scene/Structures';
import {ControlPanel, Telegraph, Parachute, Bomb, DeckChair, Sled, DivingBell} from '../scene/Machines';
import {DateCard, NumberCard, CompareCard, Gauge, BarMeter, Stopwatch, SwitchPanel, Counter, Ruler} from '../ui/Overlay';
import {Animal, ANIMALS} from '../animal/Animal';
import {Mesh} from '../vehicle/mesh3d';
import {buildAircraft, AIRCRAFT} from '../vehicle/aircraft';
import {buildShip, SHIPS} from '../vehicle/ship';
import {buildRocket, ROCKETS, SPACECRAFT} from '../vehicle/space';
import {clipAbove, tilt} from '../vehicle/prim3d';
import {WorldMap} from '../map/WorldMap';
import {FONT} from '../../fonts';

// ======================================================================================
// One hero still per script: the hook frame, built only from library objects.
// Each scene shows how a script "uplifts" the base objects (presets + params).
// ======================================================================================
const W = 1080, H = 1920;
const Hook: React.FC<{text: string; y?: number; c?: string}> = ({text, y = 230, c = '#fff'}) => {
  const words = text.split(' ');
  const lines: string[] = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > 24) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  const h = lines.length * 74 + 56;
  return (
    <g>
      <rect x={60} y={y - 76} width={W - 120} height={h} rx={34} fill="#2a1d18" opacity={0.72} />
      {lines.map((l, i) => <text key={i} x={W / 2} y={y + i * 74} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={60} fill={c} stroke="#2a1d18" strokeWidth={6} paintOrder="stroke" strokeLinejoin="round">{l}</text>)}
    </g>
  );
};
const Frame: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#f1e8d6'}) => (
  <AbsoluteFill style={{background: bg}}><svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>{children}</svg></AbsoluteFill>
);
const A = (k: string) => buildAircraft(AIRCRAFT[k]);
const S = (k: string) => clipAbove(buildShip(SHIPS[k]), 0);

export const HEROES: Record<string, React.FC> = {
  'chile-33': () => (
    <Frame>
      <Sky tod="dusk" horizon={1150} sun={[820, 900]} clouds={3} seed={4} />
      <Hills y={1000} color="#c98a62" amp={150} kind="mountains" seed={8} />
      <Ground y={1250} color="#e3c79c" stripe="#d4b385" />
      <Truss x={760} y={1300} w={240} h={620} c="#c2553f" />
      <path d="M 760 1300 V 1520" stroke="#3b2a24" strokeWidth={16} /><path d="M 760 1300 V 1520" stroke="#9aa3ad" strokeWidth={8} />
      <Person {...PEOPLE.rescuer} x={420} y={1720} s={1.4} expr="surprised" armR={{a: 120, e: 30}} armL={{a: 20, e: -20}} holdR="paper" />
      <Panel x={540} y={560} w={820} h={170} c="#fffdf6" text="“Cả 33 chúng tôi đều ổn”" size={52} rot={-3} />
      <DateCard x={540} y={1840} date="Ngày thứ 17" place="Mỏ San José, Chile · 2010" />
      <Hook text="Mũi khoan rút lên kèm một mẩu giấy" />
    </Frame>
  ),
  'ba-5390': () => (
    <Frame>
      <Sky tod="day" horizon={1920} clouds={4} seed={2} />
      <Cloud x={200} y={1600} s={2.2} o={0.9} /><Cloud x={900} y={1750} s={2.6} o={0.9} />
      <Mesh faces={A('bac111')} x={560} y={1350} scale={18} yaw={-38} pitch={4} roll={-6} camTilt={12} outline={4} />
      {/* close-up inset: the windscreen gone, wind rushing in */}
      <circle cx={540} cy={820} r={330} fill="#1d2633" stroke="#3b2a24" strokeWidth={10} />
      <path d="M 300 700 L 780 700 L 820 930 L 260 930 Z" fill="#9fd4ea" stroke="#3b2a24" strokeWidth={8} />
      <path d="M 300 700 L 360 760 L 330 820 L 400 870 L 360 930 M 780 700 L 720 770 L 760 840 L 700 930" fill="none" stroke="#f3ead8" strokeWidth={6} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${320 + i * 90} ${760 + (i % 2) * 60} l -120 ${-30 - i * 8}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.8} />)}
      {[[420, 1010, -20], [600, 980, 25], [700, 1060, -40]].map(([x, y, r], i) => <rect key={i} x={x} y={y} width={70} height={90} rx={6} fill="#f7f4ee" stroke="#3b2a24" strokeWidth={4} transform={`rotate(${r} ${x} ${y})`} />)}
      <NumberCard x={540} y={1760} value={5270} unit="m" caption="kính buồng lái bung ra ở độ cao này" />
      <Hook text="Kính bung ra, cơ trưởng bị hút ra ngoài" />
    </Frame>
  ),
  carrington: () => (
    <Frame>
      <Sky tod="polar" horizon={1300} clouds={0} stars />
      <path d="M 0 500 C 300 380 600 620 1080 420 L 1080 640 C 700 760 360 560 0 720 Z" fill="#6ee0a8" opacity={0.45} />
      <path d="M 0 640 C 360 520 700 760 1080 560 L 1080 700 C 700 860 300 660 0 820 Z" fill="#c38ef0" opacity={0.3} />
      <Hills y={1250} color="#2f3b52" amp={80} seed={3} />
      <Ground y={1300} color="#7a5a3e" specks={false} />
      <rect x={120} y={1390} width={840} height={60} rx={12} fill="#9a6b43" stroke="#3b2a24" strokeWidth={5} />
      <Telegraph x={700} y={1390} s={1.3} spark />
      <Person {...PEOPLE.telegraphist} x={330} y={1820} s={1.25} expr="scared" armL={{a: 60, e: 60}} armR={{a: 60, e: 60}} />
      <DateCard x={540} y={1100} date="Tháng 9 · 1859" />
      <Hook text="Máy điện báo tự toé lửa dù đã rút pin" />
    </Frame>
  ),
  otzi: () => (
    <Frame>
      <Sky tod="day" horizon={900} clouds={3} seed={7} />
      <Hills y={760} color="#9aa7b8" amp={240} kind="mountains" snow seed={5} />
      <Ground y={980} color="#f4f7fa" specks={false} />
      {/* glacier cut open: a person lies inside the ice */}
      <path d="M 40 1220 C 300 1180 760 1200 1040 1230 L 1040 1640 C 760 1680 300 1660 40 1620 Z" fill="#cfe8f2" stroke="#3b2a24" strokeWidth={6} />
      <g transform="rotate(-84 540 1430)">
        <Person {...PEOPLE.base} hair="long" hairColor={PAL.hair.brown} facial="beard" facialColor={PAL.hair.brown} outfit="coat" top="#8a6a46" bottom="#6e5438" skin={PAL.skin[3]} x={540} y={1430 + 210} s={0.85} expr="calm" shadow={false} />
      </g>
      <path d="M 40 1220 C 300 1180 760 1200 1040 1230 L 1040 1640 C 760 1680 300 1660 40 1620 Z" fill="#e6f5fb" opacity={0.45} />
      {[[140, 1290], [880, 1300], [620, 1580], [260, 1560]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 40 -14 M ${x + 10} ${y + 16} l 30 -10`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}
      <Person {...PEOPLE.explorer} x={300} y={1200} s={0.95} expr="surprised" armR={{a: 35, e: -40}} armL={{a: 15, e: -10}} />
      <Person {...PEOPLE.base} hat="beanie" hatColor="#d9443a" outfit="parka" top="#4a78c2" x={780} y={1200} s={0.92} expr="surprised" armL={{a: 35, e: -40}} armR={{a: 15, e: -10}} />
      <NumberCard x={540} y={1800} value={5000} unit="năm" caption="ông đã nằm trong băng hơn 5.000 năm" />
      <Hook text="Hai người đi bộ thấy một người nằm trong băng" />
    </Frame>
  ),
  'ba9-ash': () => (
    <Frame>
      <Sky tod="night" horizon={1400} clouds={0} stars />
      <Plume x={180} y={1500} h={1100} w={320} dark={0.75} seed={3} />
      <Mesh faces={A('b747')} x={560} y={820} scale={13} yaw={-32} pitch={3} roll={-8} camTilt={16} />
      <Gauge x={300} y={1500} r={150} value={0} label="ĐỘNG CƠ" ticks={['0', '', '']} danger={[0, 0.15]} />
      <Panel x={720} y={1500} w={380} h={170} text="4 / 4 TẮT" size={64} color="#d9443a" />
      <Hook text="“Cả 4 động cơ đều tắt”" />
    </Frame>
  ),
  'harrison-okene': () => (
    <Frame bg="#1f5f80">
      <rect x={0} y={0} width={W} height={H} fill="#1f5f80" />
      {/* one compartment of the upturned tug: air trapped at the top, sea water below */}
      <rect x={70} y={560} width={940} height={1000} rx={20} fill="#d7e7ec" stroke="#3b2a24" strokeWidth={8} />
      <rect x={70} y={560} width={940} height={60} fill="#6f7884" stroke="#3b2a24" strokeWidth={6} />
      <Person {...PEOPLE.base} outfit="tshirt" top="#e9e2cf" bottom="#3a3a42" skin={PAL.skin[4]} hair="short" hairColor={PAL.hair.black} x={640} y={1360} s={1.05} expr="worried" armL={{a: 35, e: 40}} armR={{a: 35, e: 40}} shadow={false} />
      <rect x={70} y={1060} width={940} height={500} fill="#2b7fb0" opacity={0.82} />
      <path d="M 70 1060 Q 200 1044 330 1060 T 590 1060 T 850 1060 T 1010 1060" fill="none" stroke="#eaf6fb" strokeWidth={6} />
      {/* diver arriving with a torch, hand reaching */}
      <path d="M 300 1300 L 600 1210 L 600 1420 Z" fill="#fff3b0" opacity={0.35} />
      <g transform="rotate(-70 240 1360)"><Person {...PEOPLE.diver} x={240} y={1360 + 200} s={0.7} expr="determined" armR={{a: 150, e: 10}} shadow={false} /></g>
      <Panel x={540} y={680} w={420} h={100} text="Túi khí" size={48} />
      <Counter x={540} y={1760} value={60} prefix="Hơn" suffix="giờ" labelColor="#f3ead8" />
      <Hook text="Gần ba ngày sau, thợ lặn chạm vào một bàn tay" />
    </Frame>
  ),
  krakatoa: () => (
    <Frame>
      <Sky tod="dusk" horizon={1250} clouds={2} seed={9} />
      <Water y={1250} color="#3f7fa8" />
      <Plume x={540} y={1150} h={1000} w={420} dark={0.6} seed={5} />
      <Volcano x={540} y={1260} w={620} h={330} island glow={0.9} />
      <NumberCard x={540} y={1600} value={4800} unit="km" caption="vẫn có người nghe thấy tiếng nổ" />
      <DateCard x={540} y={1840} date="27 · 8 · 1883" place="Krakatoa, Indonesia" />
      <Hook text="Tiếng động lớn nhất từng được ghi lại" />
    </Frame>
  ),
  'goldsboro-1961': () => (
    <Frame>
      <Sky tod="night" horizon={1350} clouds={0} stars />
      <Ground y={1350} color="#4f5e3a" stripe="#465433" specks={false} />
      <Bomb x={540} y={1050} s={1.2} chute rot={6} />
      <SwitchPanel x={540} y={1560} n={8} on={7} label="7 / 8 bước kích hoạt đã bật" />
      <DateCard x={540} y={1830} date="24 · 1 · 1961" place="Goldsboro, North Carolina" />
      <Hook text="Chỉ một công tắc cứu cả vùng" />
    </Frame>
  ),
  'gimli-glider': () => (
    <Frame>
      <Sky tod="dusk" horizon={1350} clouds={3} seed={6} />
      <Ground y={1350} color="#9bb56a" stripe="#8aa45c" />
      <Mesh faces={A('b767')} x={540} y={820} scale={13} yaw={-28} pitch={-4} roll={4} camTilt={10} />
      <Gauge x={540} y={1330} r={140} value={0} label="NHIÊN LIỆU" danger={[0, 0.2]} />
      <CompareCard x={540} y={1690} left={['cần tính theo', 'kg']} right={['đã tính theo', 'pound']} />
      <Hook text="Ở độ cao 12 km, máy bay hết sạch nhiên liệu" />
    </Frame>
  ),
  'tilly-smith': () => (
    <Frame>
      <Sky tod="day" horizon={1050} clouds={3} seed={3} />
      <Wave x={760} y={1060} w={700} h={160} c="#2f6f9a" />
      <Water y={1060} color="#5aa6cf" calm />
      <rect x={0} y={1180} width={W} height={160} fill="#bfe0ee" opacity={0.6} />
      <Ground y={1320} color="#f2dfb0" specks />
      <Tree x={120} y={1380} s={1.3} kind="palm" /><Tree x={980} y={1400} s={1.1} kind="palm" />
      <Person {...PEOPLE.kidGirl} x={420} y={1800} s={1.5} expr="worried" armR={{a: 110, e: 10}} armL={{a: 20, e: -10}} look={0.6} />
      <Person {...PEOPLE.base} outfit="tshirt" top="#e8553f" x={720} y={1780} s={1.2} expr="surprised" look={-0.5} />
      <Hook text="Bài học địa lý của cô bé 10 tuổi cứu cả bãi biển" />
    </Frame>
  ),
  tunguska: () => (
    <Frame>
      <Sky tod="day" horizon={1150} clouds={0} seed={8} />
      <circle cx={760} cy={480} r={120} fill="#fff6c9" opacity={0.9} /><circle cx={760} cy={480} r={260} fill="#fff1a8" opacity={0.35} />
      <Hills y={1150} color="#6b7d5a" amp={60} seed={4} />
      <Ground y={1250} color="#8c9b6a" stripe="#7d8c5e" />
      {Array.from({length: 9}, (_, i) => <g key={i} transform={`rotate(${78 + (i % 3) * 4} ${120 + i * 110} ${1420 + (i % 2) * 60})`}><Tree x={120 + i * 110} y={1420 + (i % 2) * 60} s={0.9} kind="pine" c="#6d7b4e" /></g>)}
      <NumberCard x={540} y={1700} value={2150} unit="km²" caption="rừng bị quật đổ" />
      <Hook text="Cây đổ rạp cả vùng rộng lớn, không có miệng hố" />
    </Frame>
  ),
  'joughin-titanic': () => (
    <Frame>
      <Sky tod="night" horizon={1000} clouds={0} stars />
      <Water y={1000} color="#1d2a44" calm />
      <Mesh faces={clipAbove(tilt(buildShip(SHIPS.titanic), 32, 0, [-60, 0, 0]), 0)} x={600} y={990} scale={2.3} yaw={-70} camTilt={-6} persp={900} outline={3} />
      <DeckChair x={200} y={1130} s={0.8} rot={20} /><DeckChair x={880} y={1180} s={0.7} rot={-30} />
      {/* the baker treading water: body hidden under the surface */}
      <Person {...PEOPLE.base} outfit="shirt" top="#f7f4ee" bottom="#f7f4ee" hat="bowler" hatColor="#f7f4ee" facial="mustache" x={540} y={1800} s={1.15} expr="determined" armL={{a: 110, e: 30}} armR={{a: 110, e: 30}} shadow={false} />
      <rect x={0} y={1420} width={W} height={500} fill="#1d2a44" opacity={0.9} />
      <path d="M 0 1420 Q 135 1400 270 1420 T 540 1420 T 810 1420 T 1080 1420" fill="none" stroke="#9fc3dc" strokeWidth={7} />
      <BarMeter x={940} y={1800} h={280} value={0.08} c="#4a90c2" label="Nước" bulb marks={[{at: 0.08, text: '<0°C'}]} labelColor="#f3ead8" />
      <Hook text="Thợ làm bánh Titanic bơi hàng giờ trong nước buốt" />
    </Frame>
  ),
  'alvarenga-438': () => (
    <Frame>
      <Sky tod="day" horizon={1150} clouds={2} seed={11} />
      <Water y={1150} color="#2f7fb3" />
      <Mesh faces={S('fishing-skiff')} x={540} y={1240} scale={70} yaw={-30} camTilt={-18} persp={40} outline={4} />
      <Person {...PEOPLE.base} outfit="tshirt" top="#e9e2cf" facial="beard" hair="curly" skin={PAL.skin[3]} x={540} y={1180} s={0.62} expr="determined" shadow={false} />
      <Animal {...ANIMALS.seabird} x={820} y={700} wings="up" />
      <Counter x={540} y={1650} value={438} prefix="Ngày" />
      <Hook text="Một ngư dân trôi dạt trên biển 438 ngày" />
    </Frame>
  ),
  'pale-blue-dot': () => (
    <Frame>
      <Sky tod="night" horizon={1920} clouds={0} stars />
      <path d="M 0 900 L 1080 760 L 1080 820 L 0 980 Z" fill="#f2c46a" opacity={0.16} />
      <circle cx={760} cy={830} r={5} fill="#9fd4ea" />
      <circle cx={760} cy={830} r={46} fill="none" stroke="#f4c430" strokeWidth={6} />
      <Mesh faces={SPACECRAFT.voyager()} x={330} y={1350} scale={70} yaw={-40} pitch={10} camTilt={20} outline={4} />
      <NumberCard x={540} y={1720} value={6} unit="tỷ km" caption="khoảng cách tới Trái Đất" />
      <Hook text="Trái Đất chụp từ cách 6 tỷ km. Bạn thấy nó không?" />
    </Frame>
  ),
  carpathia: () => (
    <Frame>
      <Sky tod="night" horizon={1150} clouds={0} stars />
      <Water y={1150} color="#1d2a44" calm />
      <Iceberg x={170} y={1150} s={0.9} under={false} /><Iceberg x={950} y={1170} s={0.6} under={false} />
      <Mesh faces={S('carpathia')} x={560} y={1140} scale={4.2} yaw={-35} camTilt={-8} persp={550} outline={4} />
      <NumberCard x={540} y={1600} value={705} unit="người" caption="được tàu cứu lên" />
      <Hook text="Con tàu lao xuyên băng trong đêm để cứu người" />
    </Frame>
  ),
  'jetblue-292': () => (
    <Frame bg="#cfd6dc">
      <rect x={0} y={0} width={W} height={H} fill="#d9dfe4" />
      {/* cabin: seat back with a live TV showing their own plane */}
      <rect x={140} y={560} width={800} height={1000} rx={60} fill="#3b4a66" stroke="#3b2a24" strokeWidth={8} />
      <rect x={220} y={640} width={640} height={440} rx={20} fill="#9fd4ea" stroke="#3b2a24" strokeWidth={8} />
      <Mesh faces={A('a320')} x={540} y={860} scale={11} yaw={-28} pitch={6} camTilt={14} outline={3} />
      <rect x={250} y={670} width={190} height={56} rx={12} fill="#d9443a" />
      <text x={345} y={710} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#fff">TRỰC TIẾP</text>
      <Person {...PEOPLE.base} outfit="tshirt" top="#f4c430" x={330} y={1980} s={1.25} expr="surprised" look={0.3} shadow={false} />
      <Person {...PEOPLE.attendant} hair="curly" outfit="sweater" top="#6aa84f" x={760} y={1990} s={1.2} expr="worried" look={-0.3} shadow={false} />
      <Panel x={540} y={1200} w={560} h={120} text="Bánh mũi kẹt xoay ngang" size={46} color="#d9443a" />
      <Hook text="Họ xem trên TV chính máy bay mình sắp hạ cánh" />
    </Frame>
  ),
  'lake-nyos': () => (
    <Frame>
      <Sky tod="night" horizon={1100} clouds={0} stars />
      <circle cx={860} cy={520} r={56} fill="#f3ead8" opacity={0.9} />
      {/* crater rim high up, lake inside it */}
      <path d="M -40 1000 C 120 760 300 700 460 720 C 560 730 640 800 700 900 L 1120 1180 L 1120 1300 L -40 1300 Z" fill="#3e4f45" stroke="#3b2a24" strokeWidth={6} />
      <ellipse cx={300} cy={760} rx={170} ry={34} fill="#2f6f9a" stroke="#3b2a24" strokeWidth={5} />
      <Ground y={1300} color="#4f6b44" stripe="#47603d" specks={false} />
      <Building x={660} y={1520} w={190} h={130} kind="house" wall="#e9d6b4" roof="#a65a3a" lit />
      <Building x={900} y={1580} w={170} h={120} kind="house" wall="#e9d6b4" roof="#8a4b3a" lit />
      <Tree x={480} y={1560} s={0.9} kind="round" c="#3f6a3a" />
      <Animal {...ANIMALS.cow} x={380} y={1700} s={0.8} flip />
      {/* the colourless gas, drawn as a tinted fog pouring out of the lake and down into the valley */}
      <defs>
        <linearGradient id="co2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6f0c8" stopOpacity="0.85" /><stop offset="1" stopColor="#b9e0a6" stopOpacity="0.55" /></linearGradient>
      </defs>
      <path d="M 170 750 C 230 700 400 700 460 760 C 560 850 640 980 760 1120 C 860 1240 980 1330 1120 1400 L 1120 1720 C 900 1700 760 1640 620 1660 C 480 1680 300 1740 120 1720 C 40 1600 60 1420 120 1260 C 160 1120 120 900 170 750 Z" fill="url(#co2)" stroke="#f3ead8" strokeWidth={5} strokeDasharray="14 12" />
      <path d="M 220 900 C 300 1000 420 1120 560 1260 M 300 860 C 420 980 560 1100 740 1260 M 160 1100 C 260 1260 420 1420 600 1560" fill="none" stroke="#f3ead8" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      {[[560, 1260, 40], [740, 1260, 30], [600, 1560, 60]].map(([x, y, a], i) => <path key={i} d={`M ${x} ${y} l -34 -6 M ${x} ${y} l -8 -32`} transform={`rotate(${a} ${x} ${y})`} stroke="#f3ead8" strokeWidth={8} strokeLinecap="round" opacity={0.8} />)}
      <Panel x={540} y={1820} w={720} h={110} text="Khí CO₂ không màu, không mùi" size={44} />
      <Hook text="Một đêm, hồ nước thả ra đám khí không màu" />
    </Frame>
  ),
  'tham-luang': () => (
    <Frame bg="#141110">
      <rect x={0} y={0} width={W} height={H} fill="#2a2320" />
      {/* cave chamber walls */}
      <path d="M 0 500 C 200 560 380 480 560 540 C 760 600 900 500 1080 560 L 1080 0 L 0 0 Z" fill="#1f1a17" stroke="#3b2a24" strokeWidth={6} />
      <path d="M 0 1920 L 0 1500 C 300 1480 700 1520 1080 1490 L 1080 1920 Z" fill="#1f1a17" />
      {/* muddy ledge with the group of 12 boys and their coach */}
      <path d="M 300 1180 C 420 1150 900 1140 1080 1160 L 1080 1320 C 900 1340 500 1340 330 1300 Z" fill="#7a5a3e" stroke="#3b2a24" strokeWidth={6} />
      {Array.from({length: 7}, (_, i) => <Person key={'b' + i} {...PEOPLE.teen} top={['#d9443a', '#f4c430', '#2f4f8a', '#6aa84f', '#e8553f', '#3f8f8a', '#7e5aa8'][i]} hair={i % 2 ? 'short' : 'curly'} skin={PAL.skin[1 + (i % 3)]} x={420 + i * 92} y={1170} s={0.4} expr={i % 3 === 0 ? 'smile' : 'calm'} shadow={false} />)}
      {Array.from({length: 5}, (_, i) => <Person key={'f' + i} {...PEOPLE.teen} top={['#f29bb0', '#4a78c2', '#ee7b35', '#9fd4ea', '#b9a46a'][i]} hair={i % 2 ? 'curly' : 'short'} skin={PAL.skin[2 + (i % 2)]} x={470 + i * 112} y={1270} s={0.42} expr="calm" shadow={false} />)}
      <Person {...PEOPLE.base} outfit="jacket" top="#5a6270" skin={PAL.skin[2]} x={1010} y={1240} s={0.46} expr="determined" shadow={false} />
      {/* water below the ledge */}
      <rect x={0} y={1330} width={W} height={260} fill="#2b5f7a" opacity={0.9} />
      <path d="M 0 1330 Q 135 1316 270 1330 T 540 1330 T 810 1330 T 1080 1330" fill="none" stroke="#9fc3dc" strokeWidth={6} />
      {/* diver surfacing with a torch */}
      <Person {...PEOPLE.diver} x={170} y={1560} s={0.62} expr="determined" armR={{a: 120, e: 10}} shadow={false} />
      <rect x={0} y={1420} width={420} height={170} fill="#2b5f7a" opacity={0.85} />
      {/* darkness everywhere except the torch beam */}
      <defs>
        <radialGradient id="beam" cx="0.62" cy="0.62" r="0.5"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="0.55" stopColor="#000" stopOpacity="0.05" /><stop offset="1" stopColor="#000" stopOpacity="0.8" /></radialGradient>
      </defs>
      <rect x={0} y={380} width={W} height={1300} fill="url(#beam)" />
      <path d="M 250 1250 L 1080 1020 L 1080 1360 Z" fill="#fff3b0" opacity={0.18} />
      <Counter x={540} y={1790} value={17} prefix="" suffix="ngày" labelColor="#f3ead8" />
      <Hook text="12 cậu bé và HLV kẹt trong hang ngập nước" />
    </Frame>
  ),
  endurance: () => (
    <Frame>
      <Sky tod="polar" horizon={1150} clouds={0} stars />
      <Ground y={1150} color="#eef4f8" specks={false} />
      <Iceberg x={170} y={1160} s={0.8} under={false} /><Iceberg x={930} y={1150} s={0.7} under={false} />
      <Mesh faces={tilt(buildShip(SHIPS.endurance), 0, 14)} x={560} y={1200} scale={13} yaw={-35} camTilt={-8} persp={160} outline={4} />
      {[0, 1, 2].map((i) => <Person key={i} {...PEOPLE.explorer} x={300 + i * 230} y={1720 + (i % 2) * 30} s={0.9} expr={i === 1 ? 'determined' : 'calm'} />)}
      <NumberCard x={540} y={560} value={28} unit="người" caption="kẹt ở Nam Cực, tất cả sống sót" />
      <Hook text="Tàu bị băng nghiền nát. Tất cả đều sống" />
    </Frame>
  ),
  'golden-gate-1987': () => (
    <Frame>
      <Sky tod="day" horizon={1250} clouds={4} seed={14} />
      <Hills y={1150} color="#7c9a63" amp={90} seed={6} />
      <Water y={1250} color="#3f7fa8" />
      <SuspensionBridge x={540} y={1150} w={1100} tower={520} arch={0.1} crowd={1} />
      <NumberCard x={540} y={1600} value={300000} unit="người" caption="đứng cùng lúc trên cầu" />
      <Hook text="Đám đông nặng đến mức kéo phẳng cả mặt cầu" />
    </Frame>
  ),
  'garuda-421': () => (
    <Frame>
      <Sky tod="storm" horizon={1050} clouds={4} seed={15} />
      <Ground y={1050} color="#7db35a" stripe="#6ea24c" />
      <path d="M 0 1250 C 300 1180 600 1330 1080 1220 L 1080 1500 C 700 1600 300 1430 0 1520 Z" fill="#8a7a52" stroke="#3b2a24" strokeWidth={5} />
      <Mesh faces={clipAbove(buildAircraft(AIRCRAFT.b737), -0.6)} x={600} y={1400} scale={24} yaw={-24} camTilt={-14} persp={140} outline={4} />
      <Person {...PEOPLE.base} outfit="shirt" top="#f4c430" x={180} y={1750} s={1} expr="worried" armR={{a: 110, e: 20}} />
      <DateCard x={640} y={1780} date="16 · 1 · 2002" place="Sông Bengawan Solo" />
      <Hook text="Máy bay đáp xuống dòng sông, 7 năm trước Sully" />
    </Frame>
  ),
  'nome-serum-run': () => (
    <Frame>
      <Sky tod="polar" horizon={1150} clouds={0} stars />
      <Hills y={1100} color="#dfe8ef" amp={100} snow seed={9} />
      <Ground y={1250} color="#f4f7fa" specks={false} />
      <Snow t={0} />
      <Animal {...ANIMALS.togo} x={820} y={1520} run={0.1} s={0.85} />
      <Animal {...ANIMALS['sled-dog']} x={560} y={1540} run={0.6} s={0.8} />
      <Sled x={270} y={1560} s={0.9} />
      <Person {...PEOPLE.explorer} x={150} y={1560} s={0.8} expr="determined" />
      <BarMeter x={940} y={1050} h={360} value={0.1} c="#4a90c2" label="Nhiệt độ" bulb marks={[{at: 0.1, text: '-50°C'}]} />
      <NumberCard x={540} y={1790} value={1085} unit="km" caption="chạy tiếp sức trong 5 ngày rưỡi" />
      <Hook text="Thuốc cứu người phải đi bằng chó kéo xe" />
    </Frame>
  ),
  'lituya-bay': () => (
    <Frame>
      <Sky tod="dusk" horizon={1300} clouds={1} seed={16} />
      <Hills y={1000} color="#5d6b78" amp={300} kind="mountains" snow seed={10} />
      <Water y={1300} color="#3a6f8f" />
      <Wave x={420} y={1310} w={900} h={760} c="#2f5f7f" />
      <Mesh faces={S('lifeboat')} x={860} y={1360} scale={18} yaw={-20} camTilt={-20} persp={40} outline={3} />
      <Ruler x={960} y={1300} len={0} />
      <NumberCard x={540} y={1650} value={524} unit="m" caption="sóng dâng cao nhất từng ghi nhận" />
      <Hook text="Con sóng 524 mét. Vẫn có người sống sót" />
    </Frame>
  ),
  'apollo-13': () => (
    <Frame>
      <Sky tod="night" horizon={1920} clouds={0} stars />
      <circle cx={180} cy={1700} r={420} fill="#4a8fc8" stroke="#3b2a24" strokeWidth={6} />
      <Mesh faces={SPACECRAFT['apollo-csm-lm']()} x={500} y={820} scale={52} yaw={-35} pitch={-10} camTilt={14} outline={4} />
      <circle cx={360} cy={850} r={60} fill="#fff4b0" opacity={0.9} /><circle cx={360} cy={850} r={120} fill="#ffe27a" opacity={0.35} />
      <NumberCard x={640} y={1450} value={320000} unit="km" caption="cách Trái Đất khi bình oxy nổ" />
      <Hook text="Họ về nhà bằng băng keo và giấy bìa" />
    </Frame>
  ),
  'mars-polar-lander': () => (
    <Frame>
      <Sky tod="smog" horizon={1400} clouds={0} seed={17} />
      <Hills y={1350} color="#b4643f" amp={70} seed={11} />
      <Ground y={1450} color="#c87a4e" stripe="#b86c42" />
      <Parachute x={540} y={760} r={200} c="#e8a24a" c2="#f7f4ee" />
      <Mesh faces={SPACECRAFT['mars-lander']()} x={540} y={880} scale={110} yaw={-25} camTilt={10} outline={4} />
      <Panel x={540} y={1250} w={520} h={140} text="ĐÃ CHẠM ĐẤT?" size={60} color="#d9443a" />
      <Hook text="Tàu tự tắt động cơ vì tưởng đã chạm đất" />
    </Frame>
  ),
  'folsom-dam-1995': () => (
    <Frame>
      <Sky tod="day" horizon={900} clouds={3} seed={18} />
      <Hills y={900} color="#a0a56a" amp={90} seed={12} />
      <Dam x={540} y={1450} w={900} h={560} gates={5} open={[0, 0, 1, 0, 0]} flow={1} />
      <Water y={1450} color="#5b9ec9" />
      <Stopwatch x={540} y={1690} r={100} t={5} max={10} text="5 giây" />
      <Hook text="Cửa đập bật tung vì một cái chốt gỉ" />
    </Frame>
  ),
  'apollo-12': () => (
    <Frame>
      <Sky tod="storm" horizon={1600} clouds={5} seed={19} />
      <Rain t={0} />
      <Mesh faces={buildRocket(ROCKETS['saturn-v'])} x={600} y={1350} scale={9} yaw={20} camTilt={-6} outline={3} />
      <path d="M 600 1420 C 560 1500 520 1600 480 1760 L 760 1760 C 700 1600 650 1500 600 1420 Z" fill="#f8c86a" opacity={0.85} />
      <Lightning x={300} y={200} len={900} />
      <Stopwatch x={240} y={1500} r={100} t={36} max={60} text="36 giây" />
      <Hook text="Tên lửa bị sét đánh hai lần khi vừa phóng" />
    </Frame>
  ),
  'tacoma-narrows': () => (
    <Frame>
      <Sky tod="storm" horizon={1250} clouds={4} seed={20} />
      <Hills y={1150} color="#55704f" amp={120} seed={13} />
      <Water y={1250} color="#3f6f8a" />
      <SuspensionBridge x={540} y={1150} w={1100} tower={480} c="#5d8f6a" sway={1} phase={1} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${60} ${500 + i * 90} C 300 ${470 + i * 90} 500 ${540 + i * 90} 760 ${500 + i * 90}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8} />)}
      <DateCard x={540} y={1600} date="7 · 11 · 1940" place="Cầu Tacoma Narrows, Mỹ" />
      <Hook text="Cây cầu chỉ đứng được 4 tháng. Thủ phạm là gió" />
    </Frame>
  ),
  juliane: () => (
    <Frame>
      <Sky tod="day" horizon={900} clouds={2} seed={21} />
      <Ground y={900} color="#3f6b3a" specks={false} />
      {Array.from({length: 7}, (_, i) => <Tree key={i} x={80 + i * 160} y={1150 + (i % 2) * 80} s={1.4} kind="round" c={i % 2 ? '#3f7a3a' : '#4f8f45'} />)}
      <path d="M 0 1500 C 300 1440 700 1560 1080 1480 L 1080 1620 C 700 1700 300 1580 0 1640 Z" fill="#7a9fb0" stroke="#3b2a24" strokeWidth={5} />
      <Person {...PEOPLE.teen} hair="long" hairColor={PAL.hair.blond} outfit="dress" top="#f2f0e6" skin={PAL.skin[0]} x={520} y={1480} s={1.1} expr="determined" />
      <Counter x={540} y={1790} value={11} prefix="Ngày" />
      <Hook text="Rơi từ 3 km, cô gái 17 tuổi đi bộ 11 ngày" />
    </Frame>
  ),
  'mars-climate-orbiter': () => (
    <Frame>
      <Sky tod="night" horizon={1920} clouds={0} stars />
      <circle cx={760} cy={1500} r={520} fill="#c8643a" stroke="#3b2a24" strokeWidth={6} />
      <circle cx={600} cy={1300} r={70} fill="#b4572f" opacity={0.7} /><circle cx={900} cy={1600} r={110} fill="#b4572f" opacity={0.6} />
      <Mesh faces={SPACECRAFT.orbiter()} x={360} y={760} scale={70} yaw={-30} camTilt={24} outline={4} />
      <CompareCard x={540} y={1150} left={['nhóm A', 'pound']} right={['nhóm B', 'newton']} />
      <Hook text="Con tàu biến mất vì hai nhóm dùng hai đơn vị" />
    </Frame>
  ),
};

export const Hero: React.FC<{slug: string}> = ({slug}) => {
  const C = HEROES[slug];
  return C ? <C /> : <Frame><text x={540} y={960} textAnchor="middle" fontSize={60}>{slug}</text></Frame>;
};
