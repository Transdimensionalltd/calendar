import { CalendarEvent } from '../types/calendar';

export const mockEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'Hands On - First meeting',
    description: 'Introductory meeting to discuss project scope, team roles, and initial timelines. We will cover the key objectives and expectations for the upcoming sprint.',
    startTime: '09:00',
    endTime: '09:15',
    organizer: 'Alin Buda',
    location: 'Blue Room',
    status: 'pending',
    date: '2024-01-04',
    duration: '10min',
    participants: [
      { name: 'Alin Buda', color: '#0052cc' },
      { name: 'Sarah Johnson', color: '#00871E' },
    ]
  },
  {
    id: '2',
    title: 'Workshop - Product Discovery',
    description: 'Collaborative workshop to identify user needs, pain points, and opportunities for product improvement. We will use Miro boards for brainstorming and mapping the customer journey.',
    startTime: '10:45',
    endTime: '12:00',
    organizer: 'James Green',
    location: 'Online - Miro',
    status: 'pending',
    date: '2024-01-04',
    duration: '1hr 30min',
    organizerColor: '#0085ff',
    participants: [
      { name: 'James Green', color: '#9747FF' },
      { name: 'Emma Wilson', color: '#FF7979' },
      { name: 'Michael Chen', color: '#0085ff' },
      { name: 'Lisa Martinez', color: '#FFD02F' },
    ]
  },
  {
    id: '3',
    title: 'Lunch with Amelia',
    description: 'Casual lunch meeting to discuss the Q1 marketing strategy and upcoming campaign ideas. Great opportunity for team bonding.',
    startTime: '12:10',
    endTime: '12:45',
    organizer: 'Alin Buda',
    location: "Marco's Italian TN13 8HJ",
    status: 'accepted',
    date: '2024-01-04',
    duration: '1hr 15min',
    participants: [
      { name: 'Alin Buda', color: '#0052cc' },
      { name: 'Amelia Grey', color: '#00C22B' },
      { name: 'Robert Davis', color: '#FF6B35' },
    ]
  },
  {
    id: '4',
    title: 'Quick Look @ A/B Test',
    description: 'Review current A/B testing results for the homepage redesign. We need to analyze conversion rates and determine which variant to implement for production.',
    startTime: '14:00',
    endTime: '14:20',
    organizer: 'James Green',
    location: 'Zoom Call',
    status: 'maybe',
    date: '2024-01-04',
    duration: '40min',
    organizerColor: '#0085ff',
    participants: [
      { name: 'James Green', color: '#9747FF' },
      { name: 'Sarah Johnson', color: '#00871E' },
    ]
  },
  {
    id: '5',
    title: 'Release Report',
    description: 'Weekly release status update covering deployment progress, bug fixes, and feature rollouts. All stakeholders should attend to stay informed about production changes.',
    startTime: '15:00',
    endTime: '15:30',
    organizer: 'Amelia Grey',
    location: 'Zoom Call',
    status: 'accepted',
    date: '2024-01-04',
    duration: '1hr 30min',
    organizerColor: '#0085ff',
    participants: [
      { name: 'Amelia Grey', color: '#00C22B' },
      { name: 'Michael Chen', color: '#0085ff' },
      { name: 'Emma Wilson', color: '#FF7979' },
      { name: 'Robert Davis', color: '#FF6B35' },
      { name: 'Lisa Martinez', color: '#FFD02F' },
    ]
  },
  {
    id: '6',
    title: 'Team Meeting',
    description: 'Regular team sync to discuss progress, blockers, and upcoming priorities. Please come prepared with your weekly updates.',
    startTime: '10:00',
    endTime: '11:00',
    organizer: 'Sarah Johnson',
    location: 'Conference Room A',
    status: 'accepted',
    date: '2024-01-05',
    duration: '1hr',
    participants: [
      { name: 'Sarah Johnson', color: '#00871E' },
    ]
  },
  {
    id: '7',
    title: 'Client Presentation',
    description: 'Final presentation of project deliverables to the client. We will showcase completed features, demonstrate functionality, and discuss next steps for phase 2.',
    startTime: '14:30',
    endTime: '15:30',
    organizer: 'Mike Davis',
    location: 'Client Office',
    status: 'pending',
    date: '2024-01-08',
    duration: '1hr',
    participants: [
      { name: 'Mike Davis', color: '#5BB0FF' },
      { name: 'Amelia Grey', color: '#00C22B' },
      { name: 'James Green', color: '#9747FF' },
    ]
  },
  {
    id: '8',
    title: 'Code Review',
    description: 'Peer review session for the new authentication module. Please review the pull request beforehand and come prepared with questions and feedback.',
    startTime: '09:30',
    endTime: '10:30',
    organizer: 'Emma Wilson',
    location: 'Online - Zoom',
    status: 'accepted',
    date: '2024-01-09',
    duration: '1hr',
    organizerColor: '#0085ff',
    participants: [
      { name: 'Emma Wilson', color: '#FF7979' },
      { name: 'Michael Chen', color: '#0085ff' },
    ]
  },
];
