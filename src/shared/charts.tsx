import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const COLORS = { Present: '#0f9d6b', 'Half Day': '#e0a100', Absent: '#d64545', 'Not marked': '#a9b1c4' } as Record<string, string>;
const axis = { fontSize: 12, stroke: '#4b5162', tickLine: false, axisLine: false } as const;

/** Bars stacked by attendance status. */
export function StatusBars({ data }: { data: { name: string; Present: number; 'Half Day'?: number; Absent: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#dde1ec" />
        <XAxis dataKey="name" {...axis} />
        <YAxis allowDecimals={false} {...axis} />
        <Tooltip cursor={{ fill: '#eff4ff' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13 }} />
        {['Present', 'Half Day', 'Absent'].map((status) => <Bar isAnimationActive={false} key={status} dataKey={status} stackId="status" fill={COLORS[status]} maxBarSize={44} />)}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function PercentLine({ data }: { data: { name: string; Attendance: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: -14, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#dde1ec" />
        <XAxis dataKey="name" {...axis} />
        <YAxis domain={[0, 100]} unit="%" {...axis} />
        <Tooltip formatter={(value) => `${value}%`} />
        <Line isAnimationActive={false} type="monotone" dataKey="Attendance" stroke="#004ac6" strokeWidth={2.5} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function StatusDonut({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie isAnimationActive={false} data={data.filter((item) => item.value > 0)} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={2}>
          {data.filter((item) => item.value > 0).map((item) => <Cell key={item.name} fill={COLORS[item.name]} />)}
        </Pie>
        <Tooltip />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
