import { Participant } from '../types/calendar';

interface ParticipantAvatarsProps {
  participants: Participant[];
  size?: number;
}

export function ParticipantAvatars({ participants, size = 40 }: ParticipantAvatarsProps) {
  if (!participants || participants.length === 0) {
    return null;
  }

  const visibleParticipants = participants.slice(0, 3);
  const remainingCount = participants.length - 3;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="flex items-center">
      {visibleParticipants.map((participant, index) => (
        <div
          key={index}
          className="flex items-center justify-center rounded-full border-2 border-white"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            marginLeft: index > 0 ? `-${size * 0.3}px` : '0',
            zIndex: visibleParticipants.length - index,
            backgroundColor: participant.color,
          }}
        >
          <span className="font-['Inter:Medium',sans-serif] text-white" style={{ fontSize: `${size * 0.35}px` }}>
            {getInitials(participant.name)}
          </span>
        </div>
      ))}
      
      {remainingCount > 0 && (
        <div
          className="flex items-center justify-center rounded-full bg-[#e0e0e0] border-2 border-white"
          style={{
            width: `${size}px`,
            height: `${size}px`,
            marginLeft: `-${size * 0.3}px`,
            zIndex: 0,
          }}
        >
          <span className="font-['Inter:Medium',sans-serif] text-[#666]" style={{ fontSize: `${size * 0.35}px` }}>
            +{remainingCount}
          </span>
        </div>
      )}
    </div>
  );
}
