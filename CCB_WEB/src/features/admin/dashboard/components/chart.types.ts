export type ChartItem = {
  label: string;
  value: number | null;
  colorClass?: string;
  href?: string;
};

export type ChartCardProps = {
  title: string;
  description?: string;
  formatValue: (value: number) => string;
  data: ChartItem[];
};
