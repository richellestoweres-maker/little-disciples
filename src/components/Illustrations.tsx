// Storybook style illustrations, drawn in code so they stay sharp on every screen.
import React from "react";
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from "react-native-svg";

type SceneProps = { height?: number; width?: number | string };

function Tree({ x, y, s = 1, dark }: { x: number; y: number; s?: number; dark?: boolean }) {
  const leaf = dark ? "#1F3A33" : "#7FA36B";
  const leaf2 = dark ? "#26453D" : "#93B57C";
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`}>
      <Rect x={-6} y={-10} width={12} height={60} rx={4} fill={dark ? "#1A2A26" : "#7A5A3C"} />
      <Circle cx={0} cy={-30} r={34} fill={leaf} />
      <Circle cx={-26} cy={-14} r={24} fill={leaf2} />
      <Circle cx={26} cy={-16} r={26} fill={leaf2} />
      <Circle cx={4} cy={-52} r={22} fill={leaf2} />
    </G>
  );
}

function Flowers({ y, color = "#F2C1C9", count = 14, width = 400 }: { y: number; color?: string; count?: number; width?: number }) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const x = (i * width) / count + ((i * 37) % 23);
    const yy = y + ((i * 53) % 30);
    items.push(<Circle key={i} cx={x} cy={yy} r={3.5} fill={i % 3 === 0 ? "#FFF6E0" : i % 3 === 1 ? color : "#F6D27A"} />);
  }
  return <G>{items}</G>;
}

function Cloud({ x, y, s = 1, color = "#FFFFFF" }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${s})`} opacity={0.9}>
      <Ellipse cx={0} cy={0} rx={30} ry={14} fill={color} />
      <Ellipse cx={22} cy={-8} rx={20} ry={14} fill={color} />
      <Ellipse cx={-20} cy={-4} rx={16} ry={11} fill={color} />
    </G>
  );
}

/** Home hero: sunrise meadow with an open Bible and a cross. */
export function MeadowScene({ height = 300, width = "100%" }: SceneProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F9DDA6" />
          <Stop offset="0.6" stopColor="#FBEFD6" />
          <Stop offset="1" stopColor="#F7F1E6" />
        </LinearGradient>
        <RadialGradient id="mglow" cx="200" cy="120" r="170" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFF8E3" stopOpacity="1" />
          <Stop offset="1" stopColor="#FFF8E3" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect width={400} height={300} fill="url(#msky)" />
      <Circle cx={200} cy={120} r={170} fill="url(#mglow)" />
      {Array.from({ length: 14 }, (_, i) => {
        const a = (Math.PI * (i + 0.5)) / 14;
        return <Path key={i} d={`M200 118 L${200 + Math.cos(a + Math.PI) * 260} ${118 + Math.sin(a + Math.PI) * 260} L${200 + Math.cos(a + Math.PI + 0.08) * 260} ${118 + Math.sin(a + Math.PI + 0.08) * 260} Z`} fill="#FFF3D0" opacity={0.45} />;
      })}
      <Cloud x={70} y={60} s={0.8} />
      <Cloud x={330} y={48} s={0.7} />
      <Path d="M0 190 Q100 150 200 175 T400 165 L400 300 L0 300 Z" fill="#C9D5A6" />
      <Path d="M0 215 Q120 185 230 210 T400 200 L400 300 L0 300 Z" fill="#A9C08A" />
      <Tree x={40} y={200} s={1.05} />
      <Tree x={360} y={195} s={1.15} />
      <Tree x={95} y={215} s={0.6} />
      <Path d="M0 245 Q150 225 260 245 T400 238 L400 300 L0 300 Z" fill="#8FA98A" />
      <Flowers y={250} width={400} count={18} />
      {/* Open Bible with cross */}
      <G transform="translate(200 150)">
        <Rect x={-3.5} y={-58} width={7} height={46} rx={2} fill="#D4A548" />
        <Rect x={-16} y={-46} width={32} height={7} rx={2} fill="#D4A548" />
        <Path d="M-48 -8 Q-24 -18 0 -8 L0 14 Q-24 4 -48 14 Z" fill="#FFF9EC" stroke="#C9A45C" strokeWidth={2} />
        <Path d="M48 -8 Q24 -18 0 -8 L0 14 Q24 4 48 14 Z" fill="#FFF9EC" stroke="#C9A45C" strokeWidth={2} />
        <Path d="M-52 12 Q-24 2 0 12 Q24 2 52 12 L52 18 Q24 8 0 18 Q-24 8 -52 18 Z" fill="#8A5A3A" />
      </G>
    </Svg>
  );
}

/** Noah's ark under a rainbow. */
export function ArkScene({ height = 260, width = "100%" }: SceneProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="asky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#A9CBE3" />
          <Stop offset="1" stopColor="#EEF4E8" />
        </LinearGradient>
      </Defs>
      <Rect width={400} height={260} fill="url(#asky)" />
      {["#E98B7B", "#F2B66D", "#F4DC7A", "#9CC58A", "#8DB5D6", "#B39CD0"].map((c, i) => (
        <Path key={c} d={`M${60 + i * 9} 170 A${140 - i * 9} ${130 - i * 9} 0 0 1 ${340 - i * 9} 170`} stroke={c} strokeWidth={9} fill="none" opacity={0.8} />
      ))}
      <Cloud x={70} y={70} s={0.9} />
      <Cloud x={320} y={60} s={0.8} />
      <Path d="M0 190 Q120 170 220 185 T400 180 L400 260 L0 260 Z" fill="#A9C08A" />
      <Path d="M0 220 Q150 200 260 218 T400 210 L400 260 L0 260 Z" fill="#8FA98A" />
      {/* Ark */}
      <G transform="translate(120 120)">
        <Path d="M0 50 L160 50 L140 92 L20 92 Z" fill="#8A5A3A" />
        <Path d="M0 50 L160 50 L156 60 L4 60 Z" fill="#A06B45" />
        {[66, 76, 86].map((y) => (
          <Path key={y} d={`M${(y - 50) * 0.4 + 4} ${y} L${160 - (y - 50) * 0.4 - 4} ${y}`} stroke="#6E4630" strokeWidth={2} />
        ))}
        <Rect x={40} y={18} width={80} height={32} rx={4} fill="#B98257" />
        <Path d="M32 20 L80 0 L128 20 Z" fill="#7A4E33" />
        <Rect x={72} y={28} width={16} height={22} rx={3} fill="#5E3B27" />
        {/* Giraffes */}
        <G transform="translate(54 4)">
          <Rect x={0} y={-30} width={7} height={40} rx={3} fill="#E9C46A" />
          <Ellipse cx={6} cy={-32} rx={9} ry={6} fill="#E9C46A" />
          <Circle cx={3} cy={-18} r={2} fill="#B07C3A" />
          <Circle cx={4} cy={-6} r={2} fill="#B07C3A" />
        </G>
        <G transform="translate(102 0)">
          <Rect x={0} y={-36} width={7} height={46} rx={3} fill="#E9C46A" />
          <Ellipse cx={6} cy={-38} rx={9} ry={6} fill="#E9C46A" />
          <Circle cx={3} cy={-24} r={2} fill="#B07C3A" />
          <Circle cx={4} cy={-10} r={2} fill="#B07C3A" />
        </G>
      </G>
      {/* Elephant, lion, sheep */}
      <G transform="translate(70 215)">
        <Ellipse cx={0} cy={0} rx={28} ry={18} fill="#A7A9B4" />
        <Circle cx={-24} cy={-8} r={13} fill="#A7A9B4" />
        <Path d="M-34 -2 Q-40 14 -32 20" stroke="#A7A9B4" strokeWidth={7} fill="none" strokeLinecap="round" />
        <Circle cx={-26} cy={-11} r={2} fill="#3E3A35" />
      </G>
      <G transform="translate(300 222)">
        <Circle cx={0} cy={-6} r={16} fill="#D98E45" />
        <Circle cx={0} cy={-6} r={10} fill="#E9B26A" />
        <Ellipse cx={22} cy={4} rx={20} ry={11} fill="#E9B26A" />
        <Circle cx={-3} cy={-8} r={1.6} fill="#3E3A35" />
        <Circle cx={3} cy={-8} r={1.6} fill="#3E3A35" />
      </G>
      <G transform="translate(350 230)">
        <Ellipse cx={0} cy={0} rx={16} ry={11} fill="#FFFDF7" />
        <Circle cx={-14} cy={-4} r={7} fill="#5E554C" />
      </G>
      <Flowers y={232} width={400} count={12} />
    </Svg>
  );
}

/** Golden evening with a big tree, for prayer. */
export function SunsetScene({ height = 220, width = "100%" }: SceneProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="ssky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#C9B8E3" />
          <Stop offset="0.55" stopColor="#F6C99A" />
          <Stop offset="1" stopColor="#F9E3BF" />
        </LinearGradient>
      </Defs>
      <Rect width={400} height={220} fill="url(#ssky)" />
      <Circle cx={250} cy={150} r={40} fill="#FCE7B0" opacity={0.9} />
      <Path d="M0 160 Q120 130 220 150 T400 140 L400 220 L0 220 Z" fill="#C7A97F" opacity={0.7} />
      <Path d="M0 185 Q150 160 260 180 T400 172 L400 220 L0 220 Z" fill="#9C8F6A" />
      <Tree x={50} y={150} s={1.3} />
      <Flowers y={196} width={400} count={10} />
    </Svg>
  );
}

/** Starry night with a moon and a lit cabin, for bedtime. */
export function NightScene({ height = 260, width = "100%" }: SceneProps) {
  const stars = Array.from({ length: 28 }, (_, i) => ({ x: (i * 97) % 400, y: (i * 61) % 150, r: i % 4 === 0 ? 1.8 : 1.1 }));
  return (
    <Svg width={width} height={height} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1B2340" />
          <Stop offset="1" stopColor="#2E3A63" />
        </LinearGradient>
      </Defs>
      <Rect width={400} height={260} fill="url(#nsky)" />
      {stars.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F6EBC8" opacity={0.85} />
      ))}
      <Circle cx={320} cy={60} r={30} fill="#F6E3A8" />
      <Circle cx={334} cy={50} r={28} fill="#1E2747" />
      <Path d="M0 190 Q120 165 220 185 T400 175 L400 260 L0 260 Z" fill="#26324F" />
      <Tree x={40} y={190} s={1} dark />
      <G transform="translate(300 175)">
        <Rect x={0} y={0} width={60} height={42} fill="#4A3B33" />
        <Path d="M-8 2 L30 -26 L68 2 Z" fill="#3A2E28" />
        <Rect x={10} y={12} width={14} height={14} fill="#F6C76A" />
        <Rect x={36} y={12} width={14} height={14} fill="#F6C76A" />
      </G>
      <Path d="M0 225 Q150 205 260 222 T400 215 L400 260 L0 260 Z" fill="#1E2840" />
    </Svg>
  );
}

/** A winding path up a hill to a flag, for the Faith Journey. */
export function PathScene({ height = 200, width = "100%" }: SceneProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#BFD6E6" />
          <Stop offset="1" stopColor="#F7F1E6" />
        </LinearGradient>
      </Defs>
      <Rect width={400} height={200} fill="url(#psky)" />
      <Cloud x={80} y={40} s={0.7} />
      <Path d="M40 200 L170 60 L230 110 L270 80 L390 200 Z" fill="#9DB686" />
      <Path d="M120 200 L200 40 L300 200 Z" fill="#7FA36B" />
      <Path d="M150 200 Q190 170 180 140 Q170 110 205 90 Q225 75 200 52" stroke="#F2E2C2" strokeWidth={8} fill="none" strokeLinecap="round" />
      <Rect x={199} y={22} width={3} height={30} fill="#7A5A3C" />
      <Path d="M202 22 L224 28 L202 36 Z" fill="#E07A5F" />
      <Tree x={60} y={175} s={0.6} />
      <Tree x={350} y={178} s={0.7} />
    </Svg>
  );
}

/** Sea with a big whale tail, for Bible Games. */
export function SeaScene({ height = 180, width = "100%" }: SceneProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#7FB3D5" />
          <Stop offset="1" stopColor="#2F6F9F" />
        </LinearGradient>
      </Defs>
      <Rect width={400} height={70} fill="#CFE3EF" />
      <Path d="M0 60 Q60 40 120 58 T260 52 T400 56 L400 70 L0 70 Z" fill="#9DB9CB" />
      <Rect y={66} width={400} height={114} fill="url(#sea)" />
      <Path d="M150 160 Q120 120 140 95 Q160 110 170 140 Q190 100 225 98 Q210 130 182 165 Z" fill="#355C7D" />
      <Path d="M0 150 Q40 140 80 150 T160 150 T240 150 T320 150 T400 150" stroke="#E6F2F8" strokeWidth={3} fill="none" opacity={0.7} />
      <Path d="M0 120 Q40 110 80 120 T160 120 T240 120 T320 120 T400 120" stroke="#E6F2F8" strokeWidth={2} fill="none" opacity={0.5} />
      <Circle cx={140} cy={90} r={4} fill="#FFFFFF" opacity={0.8} />
      <Circle cx={230} cy={92} r={3} fill="#FFFFFF" opacity={0.8} />
    </Svg>
  );
}

/** The teacher's friendly face: Teacher Hope (woman) or Teacher Sam (man). */
export function TeacherAvatar({ size = 160, look = "woman" }: { size?: number; look?: "woman" | "man" }) {
  if (look === "man") return <TeacherSam size={size} />;
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Defs>
        <RadialGradient id="tbg" cx="80" cy="70" r="90" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#FFF8EA" />
          <Stop offset="1" stopColor="#F1E2C6" />
        </RadialGradient>
      </Defs>
      <Circle cx={80} cy={80} r={80} fill="url(#tbg)" />
      <Path d="M30 100 Q24 40 80 30 Q136 40 130 100 Q134 140 112 150 L48 150 Q26 140 30 100 Z" fill="#7A4A2E" />
      <Path d="M44 160 Q50 128 80 126 Q110 128 116 160 Z" fill="#8FA98A" />
      <Rect x={70} y={108} width={20} height={22} rx={8} fill="#F2C9A4" />
      <Ellipse cx={80} cy={82} rx={34} ry={38} fill="#F6D2B0" />
      <Path d="M46 76 Q52 42 84 44 Q112 46 116 76 Q104 58 84 58 Q62 58 46 76 Z" fill="#7A4A2E" />
      <Ellipse cx={67} cy={84} rx={4} ry={5} fill="#3E2A20" />
      <Ellipse cx={93} cy={84} rx={4} ry={5} fill="#3E2A20" />
      <Circle cx={68.5} cy={82.5} r={1.4} fill="#FFFFFF" />
      <Circle cx={94.5} cy={82.5} r={1.4} fill="#FFFFFF" />
      <Path d="M61 74 Q67 71 73 74" stroke="#5E3A24" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Path d="M87 74 Q93 71 99 74" stroke="#5E3A24" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={60} cy={96} r={6} fill="#F2A99A" opacity={0.5} />
      <Circle cx={100} cy={96} r={6} fill="#F2A99A" opacity={0.5} />
      <Path d="M68 100 Q80 110 92 100" stroke="#B5584A" strokeWidth={3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

function TeacherSam({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160">
      <Defs>
        <RadialGradient id="sbg" cx="80" cy="70" r="90" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#F2F7FA" />
          <Stop offset="1" stopColor="#D9E6EE" />
        </RadialGradient>
      </Defs>
      <Circle cx={80} cy={80} r={80} fill="url(#sbg)" />
      <Path d="M40 160 Q46 126 80 124 Q114 126 120 160 Z" fill="#5E8BA8" />
      <Path d="M68 126 L80 140 L92 126 Z" fill="#FFFDF9" />
      <Rect x={70} y={106} width={20} height={22} rx={8} fill="#D9A47C" />
      <Ellipse cx={80} cy={80} rx={33} ry={37} fill="#E6B48C" />
      <Path d="M46 78 Q42 40 80 38 Q118 40 114 78 Q110 58 96 54 Q86 60 72 56 Q56 58 46 78 Z" fill="#4A3326" />
      <Path d="M52 92 Q56 116 80 118 Q104 116 108 92 Q100 104 80 104 Q60 104 52 92 Z" fill="#4A3326" opacity={0.85} />
      <Ellipse cx={67} cy={82} rx={4} ry={5} fill="#2E1F18" />
      <Ellipse cx={93} cy={82} rx={4} ry={5} fill="#2E1F18" />
      <Circle cx={68.5} cy={80.5} r={1.4} fill="#FFFFFF" />
      <Circle cx={94.5} cy={80.5} r={1.4} fill="#FFFFFF" />
      <Path d="M60 72 Q67 68 74 72" stroke="#3A271C" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M86 72 Q93 68 100 72" stroke="#3A271C" strokeWidth={3} fill="none" strokeLinecap="round" />
      <Path d="M68 98 Q80 107 92 98" stroke="#FFFDF9" strokeWidth={3} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

/** A friendly child face for the greeting card. */
export function KidAvatar({ size = 64, age = 5 }: { size?: number; age?: number }) {
  const teen = age >= 13;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={50} fill="#DCE8F0" />
      <Path d="M22 100 Q26 76 50 74 Q74 76 78 100 Z" fill={teen ? "#5E8BA8" : "#C98B6B"} />
      <Ellipse cx={50} cy={50} rx={24} ry={26} fill="#F3CBA5" />
      <Path d={teen ? "M26 46 Q28 20 52 20 Q76 22 74 46 Q66 32 50 32 Q36 32 26 46 Z" : "M26 48 Q22 22 50 20 Q80 20 74 48 Q72 34 62 32 Q58 38 50 34 Q42 38 36 32 Q28 36 26 48 Z"} fill="#7A4A2E" />
      <Circle cx={41} cy={52} r={3} fill="#3E2A20" />
      <Circle cx={59} cy={52} r={3} fill="#3E2A20" />
      <Circle cx={36} cy={60} r={4} fill="#F2A99A" opacity={0.5} />
      <Circle cx={64} cy={60} r={4} fill="#F2A99A" opacity={0.5} />
      <Path d="M42 63 Q50 70 58 63" stroke="#A85A4A" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export type CharacterKind = "noah" | "jonah" | "daniel" | "moses" | "david" | "joseph" | "mary" | "esther" | "peter" | "abraham" | "miriam" | "paul";

const CHAR_STYLE: Record<CharacterKind, { hair: string; beard?: string; robe: string; skin: string; head?: string }> = {
  noah: { hair: "#E8E4DC", beard: "#F2EFE8", robe: "#8A6A4A", skin: "#E9C2A0" },
  abraham: { hair: "#CFC8BC", beard: "#DDD7CC", robe: "#6E7F9A", skin: "#D9AC86", head: "#C9B48A" },
  moses: { hair: "#9A9187", beard: "#B4ABA0", robe: "#B5584A", skin: "#C99B74" },
  jonah: { hair: "#4A3326", beard: "#4A3326", robe: "#5E8BA8", skin: "#C99B74", head: "#3D6E8A" },
  daniel: { hair: "#5A3A26", robe: "#C9A45C", skin: "#D7A57E" },
  david: { hair: "#B06A3A", robe: "#8FA98A", skin: "#EAC09A" },
  joseph: { hair: "#3E2A20", robe: "#E07A5F", skin: "#C99B74" },
  peter: { hair: "#6E5340", beard: "#6E5340", robe: "#7C8C6B", skin: "#D9AC86" },
  paul: { hair: "#5A4636", beard: "#6B5848", robe: "#9C7BB0", skin: "#D7A57E" },
  mary: { hair: "#3E2A20", robe: "#7FA7C9", skin: "#E3B48E", head: "#A9C7DC" },
  esther: { hair: "#2E1F18", robe: "#B39CD0", skin: "#C99B74", head: "#E9C46A" },
  miriam: { hair: "#4A3326", robe: "#E9B26A", skin: "#D7A57E", head: "#E98B7B" },
};

/** Simple storybook portraits of Bible people for games and badges. */
export function CharacterFace({ kind, size = 84 }: { kind: CharacterKind; size?: number }) {
  const c = CHAR_STYLE[kind];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect width={100} height={100} rx={18} fill="#F6E9D2" />
      <Path d="M14 100 Q18 72 50 70 Q82 72 86 100 Z" fill={c.robe} />
      {c.head ? <Path d="M20 58 Q18 18 50 16 Q82 18 80 58 L74 80 L26 80 Z" fill={c.head} /> : <Path d="M24 52 Q22 20 50 18 Q78 20 76 52 Q70 34 50 34 Q30 34 24 52 Z" fill={c.hair} />}
      <Ellipse cx={50} cy={50} rx={21} ry={24} fill={c.skin} />
      {c.head ? <Path d="M30 40 Q34 26 50 26 Q66 26 70 40 Q60 32 50 32 Q40 32 30 40 Z" fill={c.hair} /> : null}
      {c.beard ? <Path d="M30 52 Q32 82 50 84 Q68 82 70 52 Q64 64 50 64 Q36 64 30 52 Z" fill={c.beard} /> : null}
      <Circle cx={42} cy={48} r={2.6} fill="#3E2A20" />
      <Circle cx={58} cy={48} r={2.6} fill="#3E2A20" />
      <Path d={c.beard ? "M44 60 Q50 63 56 60" : "M43 59 Q50 65 57 59"} stroke="#8A4A3A" strokeWidth={2} fill="none" strokeLinecap="round" />
      {!c.beard ? (
        <>
          <Circle cx={37} cy={56} r={3.5} fill="#F2A99A" opacity={0.45} />
          <Circle cx={63} cy={56} r={3.5} fill="#F2A99A" opacity={0.45} />
        </>
      ) : null}
    </Svg>
  );
}

/** Small icon set for the home tiles. */
export function TileIcon({ name, size = 46 }: { name: "book" | "pray" | "question" | "sprout" | "games" | "moon" | "mountain" | "scroll" | "compass"; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {name === "book" && (
        <G>
          <Path d="M4 12 Q14 8 24 12 L24 40 Q14 36 4 40 Z" fill="#9DB686" stroke="#6E8A5E" strokeWidth={1.5} />
          <Path d="M44 12 Q34 8 24 12 L24 40 Q34 36 44 40 Z" fill="#B7CC9C" stroke="#6E8A5E" strokeWidth={1.5} />
          <Path d="M8 16 Q15 13 21 16 M8 21 Q15 18 21 21 M27 16 Q33 13 40 16 M27 21 Q33 18 40 21" stroke="#FFF9EC" strokeWidth={1.6} fill="none" />
        </G>
      )}
      {name === "pray" && (
        <G>
          <Path d="M24 6 Q19 14 18 26 L14 38 L22 42 L24 30 Z" fill="#F3C49B" stroke="#C98B6B" strokeWidth={1.4} />
          <Path d="M24 6 Q29 14 30 26 L34 38 L26 42 L24 30 Z" fill="#F6D2B0" stroke="#C98B6B" strokeWidth={1.4} />
          <Path d="M10 40 L22 44 L26 44 L38 40 L38 46 L10 46 Z" fill="#C98B6B" />
        </G>
      )}
      {name === "question" && (
        <G>
          <Path d="M8 22 Q8 8 24 8 Q40 8 40 22 Q40 34 26 35 L18 42 L19 35 Q8 33 8 22 Z" fill="#7FA36B" />
          <Path d="M19 18 Q19 13 24 13 Q29 13 29 17.5 Q29 21 25 22.5 L24.5 26" stroke="#FFF9EC" strokeWidth={3} fill="none" strokeLinecap="round" />
          <Circle cx={24.5} cy={30.5} r={2} fill="#FFF9EC" />
        </G>
      )}
      {name === "sprout" && (
        <G>
          <Path d="M24 44 L24 22" stroke="#6E8A5E" strokeWidth={3} strokeLinecap="round" />
          <Path d="M24 24 Q10 24 8 10 Q22 10 24 24 Z" fill="#8FB073" />
          <Path d="M24 22 Q38 22 40 8 Q26 8 24 22 Z" fill="#A9C68A" />
        </G>
      )}
      {name === "games" && (
        <G>
          <Path d="M8 18 Q8 12 14 12 L34 12 Q40 12 40 18 L43 32 Q44 38 38 38 Q34 38 31 33 L17 33 Q14 38 10 38 Q4 38 5 32 Z" fill="#8A8FA3" />
          <Path d="M14 20 L14 28 M10 24 L18 24" stroke="#FFF9EC" strokeWidth={2.6} strokeLinecap="round" />
          <Circle cx={32} cy={21} r={2.4} fill="#E07A5F" />
          <Circle cx={36} cy={26} r={2.4} fill="#F2C14E" />
        </G>
      )}
      {name === "moon" && (
        <G>
          <Circle cx={22} cy={26} r={15} fill="#5E6B9A" />
          <Circle cx={29} cy={21} r={13} fill="#F6F0E2" />
          <Path d="M38 8 L39.5 12 L44 13 L39.5 14.5 L38 19 L36.5 14.5 L32 13 L36.5 12 Z" fill="#5E8BA8" />
        </G>
      )}
      {name === "mountain" && (
        <G>
          <Path d="M4 42 L18 18 L26 28 L32 20 L44 42 Z" fill="#8FA98A" />
          <Path d="M14 42 L24 22 L36 42 Z" fill="#6E8A5E" />
          <Rect x={23.5} y={8} width={1.8} height={16} fill="#7A5A3C" />
          <Path d="M25 8 L34 11 L25 14 Z" fill="#E07A5F" />
        </G>
      )}
      {name === "scroll" && (
        <G>
          <Rect x={10} y={12} width={28} height={24} fill="#F6E3B4" stroke="#C9A45C" strokeWidth={1.5} />
          <Rect x={6} y={8} width={36} height={6} rx={3} fill="#C98B6B" />
          <Rect x={6} y={34} width={36} height={6} rx={3} fill="#C98B6B" />
          <Path d="M15 20 L33 20 M15 25 L33 25 M15 30 L27 30" stroke="#B08A5A" strokeWidth={1.6} />
        </G>
      )}
      {name === "compass" && (
        <G>
          <Circle cx={24} cy={24} r={18} fill="#F6E3B4" stroke="#C9A45C" strokeWidth={2} />
          <Polygon points="24,10 28,24 24,38 20,24" fill="#E07A5F" />
          <Polygon points="24,24 28,24 24,38 20,24" fill="#5E8BA8" />
          <Circle cx={24} cy={24} r={2.5} fill="#3E3A35" />
        </G>
      )}
    </Svg>
  );
}
