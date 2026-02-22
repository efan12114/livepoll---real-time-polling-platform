import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  question: string;
  options: PollOption[];
  createdAt: string;
}

interface PollsState {
  items: Poll[];
  loading: boolean;
  error: string | null;
}

const initialState: PollsState = {
  items: [],
  loading: false,
  error: null,
};

const pollsSlice = createSlice({
  name: 'polls',
  initialState,
  reducers: {
    setPolls: (state, action: PayloadAction<Poll[]>) => {
      state.items = action.payload;
      state.loading = false;
    },
    addPoll: (state, action: PayloadAction<Poll>) => {
      state.items.unshift(action.payload);
    },
    updatePollVotes: (state, action: PayloadAction<{ pollId: string; optionId: string; votes: number }>) => {
      const poll = state.items.find(p => p.id === action.payload.pollId);
      if (poll) {
        const option = poll.options.find(o => o.id === action.payload.optionId);
        if (option) {
          option.votes = action.payload.votes;
        }
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setPolls, addPoll, updatePollVotes, setLoading, setError } = pollsSlice.actions;
export default pollsSlice.reducer;
