import { ViewType } from '../types/calendar';

interface ViewToggleProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function ViewToggle({ currentView, onViewChange }: ViewToggleProps) {
  return (
    <div className="inline-flex rounded-[20px] border border-black overflow-hidden">
      <button
        onClick={() => onViewChange('today')}
        className={`px-[15px] py-[10px] transition-colors ${
          currentView === 'today' ? 'bg-black text-white' : 'bg-transparent text-black'
        }`}
      >
        <p className="font-['Inter:Regular',sans-serif] font-normal text-[18px]">Today</p>
      </button>

      <button
        onClick={() => onViewChange('week')}
        className={`px-[10px] py-[10px] border-l border-black transition-colors ${
          currentView === 'week' ? 'bg-black text-white' : 'bg-transparent text-black'
        }`}
      >
        <p className="font-['Inter:Regular',sans-serif] font-normal text-[18px]">Week</p>
      </button>

      <button
        onClick={() => onViewChange('month')}
        className={`px-[10px] py-[10px] border-l border-black transition-colors ${
          currentView === 'month' ? 'bg-black text-white' : 'bg-transparent text-black'
        }`}
      >
        <p className="font-['Inter:Regular',sans-serif] font-normal text-[18px]">Month</p>
      </button>

      <button
        onClick={() => onViewChange('year')}
        className={`px-[15px] py-[10px] border-l border-black transition-colors ${
          currentView === 'year' ? 'bg-black text-white' : 'bg-transparent text-black'
        }`}
      >
        <p className="font-['Inter:Regular',sans-serif] font-normal text-[18px]">Year</p>
      </button>
    </div>
  );
}
