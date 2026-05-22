import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: number | null;
  formatValue: (value: number) => string;
};

export function StatCard({ label, value, formatValue }: StatCardProps) {
  const displayValue = value === null ? "--" : formatValue(value);
  return (
    <Card className="gap-0">
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{displayValue}</div>
      </CardContent>
    </Card>
  );
}
