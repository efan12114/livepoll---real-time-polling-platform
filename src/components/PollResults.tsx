import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Poll } from '../store/slices/pollsSlice';

interface PollResultsProps {
  poll: Poll;
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const PollResults: React.FC<PollResultsProps> = ({ poll }) => {
  const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

  const data = poll.options.map((opt) => ({
    name: opt.text,
    votes: opt.votes,
    percentage: totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0,
  }));

  return (
    <div className="space-y-6">
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
            <XAxis type="number" hide />
            <YAxis 
              dataKey="name" 
              type="category" 
              width={100} 
              tick={{ fontSize: 12, fill: '#71717a' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-zinc-900 text-white px-3 py-2 rounded-lg text-xs shadow-xl">
                      <p className="font-medium">{payload[0].payload.name}</p>
                      <p className="opacity-80">{payload[0].value} votes ({payload[0].payload.percentage}%)</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="votes" radius={[0, 4, 4, 0]} barSize={24}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {data.map((item, index) => (
          <div 
            key={index}
            className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-100"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div 
                className="w-3 h-3 rounded-full flex-shrink-0" 
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="text-sm font-medium text-zinc-700 truncate">{item.name}</span>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <span className="text-xs text-zinc-400">{item.votes} votes</span>
              <span className="text-sm font-bold text-zinc-900">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
      
      <p className="text-center text-xs text-zinc-400 font-medium">
        Total Votes: {totalVotes}
      </p>
    </div>
  );
};
