import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { clients } from '@/lib/data';

const topClientsData = [
  { client: clients[0], revenue: 17500.00 },
  { client: clients[1], revenue: 12300.50 },
  { client: clients[3], revenue: 9800.00 },
  { client: clients[4], revenue: 5400.75 },
  { client: clients[2], revenue: 2100.00 },
];


export function TopClientsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Clients</CardTitle>
        <CardDescription>You have {clients.filter(c => c.status === 'active').length} active clients.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {topClientsData.map(({ client, revenue }) => (
          <div key={client.id} className="flex items-center gap-4">
            <Avatar className="hidden h-9 w-9 sm:flex">
              <AvatarImage src={`https://placehold.co/40x40.png?text=${client.name.charAt(0)}`} alt="Avatar" data-ai-hint="person" />
              <AvatarFallback>{client.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
              <p className="text-sm font-medium leading-none">{client.name}</p>
              <p className="text-sm text-muted-foreground">{client.email}</p>
            </div>
            <div className="ml-auto font-medium">+${revenue.toLocaleString()}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
