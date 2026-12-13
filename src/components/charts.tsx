import { Area, AreaChart, CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Modality, TrendPoint } from '../types';
import { MODALITY_COLORS } from '../data/modalities';

const axis = { stroke: '#8f8ea8', fontSize: 12 };

export function CdiChart({ data, height = 280 }: { data: TrendPoint[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="cdiFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7f68fb" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#7f68fb" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#ece9f8" vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis domain={[40, 100]} tick={axis} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e6e4f2', fontSize: 12 }} formatter={(v: number) => [v, 'Illustrative CDI']} />
        <Area type="monotone" dataKey="cdi" stroke="#6d5efc" strokeWidth={3} fill="url(#cdiFill)" dot={false} activeDot={{ r: 5 }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ModalityTrend({ data, modality, baseline, height = 220 }: { data: TrendPoint[]; modality: Modality; baseline?: number | null; height?: number }) {
  const color = MODALITY_COLORS[modality];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#ece9f8" vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis domain={[30, 100]} tick={axis} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e6e4f2', fontSize: 12 }} />
        {baseline != null && <ReferenceLine y={baseline} stroke={color} strokeDasharray="5 5" label={{ value: 'Baseline', fill: color, fontSize: 11, position: 'insideTopRight' }} />}
        <Line type="monotone" dataKey={modality} stroke={color} strokeWidth={2.5} dot={{ r: 2.5 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function AllModalitiesChart({ data, height = 320 }: { data: TrendPoint[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#ece9f8" vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis domain={[30, 100]} tick={axis} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e6e4f2', fontSize: 12 }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        {(['speech', 'memory', 'drawing', 'reaction'] as Modality[]).map((m) => (
          <Line key={m} type="monotone" dataKey={m} name={m[0].toUpperCase() + m.slice(1)} stroke={MODALITY_COLORS[m]} strokeWidth={2} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Small sparkline for cards. */
export function Spark({ data, modality }: { data: TrendPoint[]; modality: Modality }) {
  return (
    <ResponsiveContainer width="100%" height={44}>
      <LineChart data={data.slice(-8)} margin={{ top: 4, right: 2, left: 2, bottom: 4 }}>
        <Line type="monotone" dataKey={modality} stroke={MODALITY_COLORS[modality]} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
