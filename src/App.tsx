import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from './store';
import { setPolls, addPoll, updatePollVotes, setLoading, setError } from './store/slices/pollsSlice';
import { PollForm } from './components/PollForm';
import { PollCard } from './components/PollCard';
import socket from './services/socket';
import { Info, Loader2, RefreshCw, Vote } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const dispatch = useDispatch();
  const { items: polls, loading, error } = useSelector((state: RootState) => state.polls);

  const fetchPolls = async () => {
    dispatch(setLoading(true));
    try {
      const response = await fetch('/api/polls');
      const data = await response.json();
      dispatch(setPolls(data));
    } catch (err) {
      dispatch(setError('Failed to fetch polls'));
    } finally {
      dispatch(setLoading(false));
    }
  };

  useEffect(() => {
    fetchPolls();

    socket.on('poll_created', (newPoll) => {
      dispatch(addPoll(newPoll));
    });

    socket.on('vote_cast', (data) => {
      dispatch(updatePollVotes(data));
    });

    return () => {
      socket.off('poll_created');
      socket.off('vote_cast');
    };
  }, [dispatch]);

  const handleCreatePoll = async (question: string, options: string[]) => {
    const response = await fetch('/api/polls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, options }),
    });

    if (!response.ok) {
      throw new Error('Failed to create poll');
    }
  };

  const handleVote = async (pollId: string, optionId: string) => {
    const response = await fetch(`/api/polls/${pollId}/vote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ optionId }),
    });

    if (!response.ok) {
      throw new Error('Failed to submit vote');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-bottom border-zinc-200">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <Vote className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">LivePoll</h1>
          </div>
          
          <button 
            onClick={fetchPolls}
            className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-all"
            title="Refresh Polls"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-5">
            <div className="sticky top-24">
              <PollForm onSubmit={handleCreatePoll} />
              
              <div className="hidden lg:block p-6 rounded-2xl bg-emerald-50 border border-emerald-100">
                <h4 className="text-emerald-900 font-bold mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  How it works
                </h4>
                <ul className="text-sm text-emerald-800/80 space-y-2">
                  <li>• Create a poll with multiple options</li>
                  <li>• Share the link with your friends</li>
                  <li>• Watch results update in real-time</li>
                  <li>• Analyze data with dynamic charts</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Poll List */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-zinc-900">Active Polls</h2>
              <span className="px-3 py-1 bg-zinc-100 text-zinc-600 text-xs font-bold rounded-full uppercase tracking-wider">
                {polls.length} Polls
              </span>
            </div>

            {loading && polls.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-zinc-400">
                <Loader2 className="w-10 h-10 animate-spin mb-4" />
                <p className="font-medium">Loading polls...</p>
              </div>
            ) : error ? (
              <div className="p-8 rounded-2xl bg-red-50 border border-red-100 text-center">
                <p className="text-red-600 font-medium mb-4">{error}</p>
                <button 
                  onClick={fetchPolls}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : polls.length === 0 ? (
              <div className="p-12 rounded-2xl border-2 border-dashed border-zinc-200 text-center">
                <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Vote className="w-8 h-8 text-zinc-400" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 mb-1">No polls yet</h3>
                <p className="text-zinc-500 text-sm">Be the first to create a poll and start the conversation!</p>
              </div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {polls.map((poll) => (
                    <PollCard 
                      key={poll.id} 
                      poll={poll} 
                      onVote={handleVote} 
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-zinc-200 py-10 bg-white">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center">
              <Vote className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold text-zinc-900">LivePoll</span>
          </div>
          <p className="text-sm text-zinc-500">
            Built with React, Redux, and Socket.io for real-time engagement.
          </p>
        </div>
      </footer>
    </div>
  );
}
