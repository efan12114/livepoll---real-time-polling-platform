import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, BarChart3, Vote } from 'lucide-react';
import { Poll } from '../store/slices/pollsSlice';
import { PollResults } from './PollResults';

interface PollCardProps {
  poll: Poll;
  onVote: (pollId: string, optionId: string) => Promise<void>;
}

export const PollCard: React.FC<PollCardProps> = ({ poll, onVote }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isVoting, setIsVoting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const handleVote = async () => {
    if (!selectedOption || isVoting) return;

    setIsVoting(true);
    try {
      await onVote(poll.id, selectedOption);
      setHasVoted(true);
      setShowResults(true);
    } catch (err) {
      console.error('Failed to vote', err);
    } finally {
      setIsVoting(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-bold text-zinc-900 leading-tight">
            {poll.question}
          </h3>
          <button
            onClick={() => setShowResults(!showResults)}
            className="p-2 text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
            title={showResults ? "Show Voting" : "Show Results"}
          >
            {showResults ? <Vote className="w-5 h-5" /> : <BarChart3 className="w-5 h-5" />}
          </button>
        </div>

        {showResults ? (
          <PollResults poll={poll} />
        ) : (
          <div className="space-y-3">
            {poll.options.map((option) => (
              <button
                key={option.id}
                onClick={() => !hasVoted && setSelectedOption(option.id)}
                disabled={hasVoted}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group ${
                  selectedOption === option.id
                    ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/10'
                    : 'border-zinc-100 hover:border-zinc-300 bg-white'
                } ${hasVoted ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span className={`font-medium ${selectedOption === option.id ? 'text-emerald-700' : 'text-zinc-700'}`}>
                  {option.text}
                </span>
                {selectedOption === option.id && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                )}
              </button>
            ))}

            <div className="pt-4">
              {hasVoted ? (
                <div className="flex items-center justify-center gap-2 text-emerald-600 font-medium py-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Thanks for voting!
                </div>
              ) : (
                <button
                  onClick={handleVote}
                  disabled={!selectedOption || isVoting}
                  className="w-full bg-zinc-900 text-white py-3 rounded-xl font-medium hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {isVoting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
                  ) : (
                    'Submit Vote'
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      
      <div className="px-6 py-3 bg-zinc-50 border-t border-zinc-100 flex justify-between items-center">
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          {new Date(poll.createdAt).toLocaleDateString()}
        </span>
        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
          {poll.options.reduce((a, b) => a + b.votes, 0)} Total Votes
        </span>
      </div>
    </motion.div>
  );
};
