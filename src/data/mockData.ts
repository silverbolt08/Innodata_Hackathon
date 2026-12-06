import type { ChartConfig } from '../types';

/** Default sample data shown on first load */
export const defaultDashboardData: ChartConfig[] = [
  {
    type: 'bar',
    title: 'Monthly Revenue',
    data: [
      { label: 'Jan', value: 42000 },
      { label: 'Feb', value: 58000 },
      { label: 'Mar', value: 51000 },
      { label: 'Apr', value: 73000 },
      { label: 'May', value: 67000 },
      { label: 'Jun', value: 89000 },
    ],
  },
  {
    type: 'pie',
    title: 'Category Split',
    data: [
      { label: 'Electronics', value: 38 },
      { label: 'Apparel', value: 24 },
      { label: 'Food & Bev', value: 20 },
      { label: 'Books', value: 10 },
      { label: 'Other', value: 8 },
    ],
  },
  {
    type: 'line',
    title: 'User Growth',
    data: [
      { label: 'Q1', value: 1200 },
      { label: 'Q2', value: 2100 },
      { label: 'Q3', value: 2800 },
      { label: 'Q4', value: 4300 },
    ],
  },
  {
    type: 'bar',
    title: 'Top Products',
    data: [
      { label: 'Mouse', value: 97 },
      { label: 'Keyboard', value: 82 },
      { label: 'Monitor', value: 74 },
      { label: 'Webcam', value: 61 },
    ],
  },
];

/** Minimal 1-chart scenario */
export const singleChartData: ChartConfig[] = [
  {
    type: 'bar',
    title: 'Sales Data',
    data: [
      { label: 'Food', value: 80 },
      { label: 'Bottle', value: 45 },
      { label: 'Mouse', value: 50 },
      { label: 'Keyboard', value: 97 },
    ],
  },
];

/** 2-chart scenario */
export const twoChartData: ChartConfig[] = [
  {
    type: 'bar',
    title: 'Sales Data',
    data: [
      { label: 'Food', value: 80 },
      { label: 'Bottle', value: 45 },
      { label: 'Mouse', value: 50 },
      { label: 'Keyboard', value: 97 },
    ],
  },
  {
    type: 'pie',
    title: 'Category Split',
    data: [
      { label: 'Food', value: 20 },
      { label: 'Bottle', value: 40 },
      { label: 'Mouse', value: 30 },
      { label: 'Keyboard', value: 10 },
    ],
  },
];

/** 5+ chart analytics scenario */
export const analyticsData: ChartConfig[] = [
  ...defaultDashboardData,
  {
    type: 'line',
    title: 'Conversion Rate',
    data: [
      { label: 'Week 1', value: 3.2 },
      { label: 'Week 2', value: 4.1 },
      { label: 'Week 3', value: 3.8 },
      { label: 'Week 4', value: 5.0 },
      { label: 'Week 5', value: 6.2 },
    ],
  },
  {
    type: 'bar',
    title: 'Regional Sales',
    data: [
      { label: 'North', value: 340 },
      { label: 'South', value: 280 },
      { label: 'East', value: 410 },
      { label: 'West', value: 370 },
    ],
  },
];

/** All presets exposed for the scenario switcher */
export const DATA_PRESETS = [
  { label: '1 Chart – Single Column', data: singleChartData },
  { label: '2 Charts – Two Column', data: twoChartData },
  { label: '4 Charts – Two Column Grid', data: defaultDashboardData },
  { label: '6 Charts – Analytics', data: analyticsData },
] as const;
