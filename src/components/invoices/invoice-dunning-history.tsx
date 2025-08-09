
'use client';

import type { DunningEvent } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

interface InvoiceDunningHistoryProps {
  history?: DunningEvent[];
}

export function InvoiceDunningHistory({ history }: InvoiceDunningHistoryProps) {

  const getIcon = (status: DunningEvent['status']) => {
    switch(status) {
      case 'sent': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'skipped': return <Clock className="h-4 w-4 text-gray-500" />;
    }
  }
  
  const getStageText = (stage: DunningEvent['stage']) => {
    const stageMap: Record<DunningEvent['stage'], string> = {
        'before_due': 'Reminder Sent Before Due Date',
        'on_due': 'Due Date Reminder Sent',
        'after_due_7': '7 Days Overdue Reminder Sent',
        'after_due_14': '14 Days Overdue Reminder Sent',
        'after_due_30': '30 Days Overdue Reminder Sent',
    };
    return stageMap[stage];
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="h-5 w-5" />
          Reminder History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {(!history || history.length === 0) ? (
          <p className="text-sm text-muted-foreground text-center py-4">No reminders sent yet.</p>
        ) : (
          <div className="space-y-4">
            {history.map(event => (
              <div key={event.id} className="flex items-start gap-3">
                <div>{getIcon(event.status)}</div>
                <div className="grid gap-0.5">
                    <p className="font-medium text-sm">{getStageText(event.stage)}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(event.date), 'MMM dd, yyyy @ h:mm a')}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
