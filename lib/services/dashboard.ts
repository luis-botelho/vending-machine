import { listActivityEvents } from './activity';
import { listLeads } from './leads';
import { listMeetings } from './meetings';
import { listTenantMessages } from './messages';
import type { ActivityEvent, DashboardMetrics } from '../types';

export type DashboardData = {
  metrics: DashboardMetrics;
  activity: ActivityEvent[];
};

export async function getDashboardData(): Promise<DashboardData> {
  const [leads, meetings, messages, activity] = await Promise.all([
    listLeads(),
    listMeetings(),
    listTenantMessages(),
    listActivityEvents(),
  ]);

  const sent = messages.filter((message) => message.direction === 'out');
  const received = messages.filter((message) => message.direction === 'in');
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  return {
    metrics: {
      leadsFound: leads.length,
      messagesSent: sent.length,
      answersReceived: received.length,
      meetingsBooked: meetings.length,
      approachesToday: sent.filter((message) => new Date(message.created_at) >= todayStart).length,
    },
    activity,
  };
}
