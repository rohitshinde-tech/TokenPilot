import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  DollarSign,
} from 'lucide-react'

/**
 * Static demonstration data for TokenPilot Dashboard (Phase 2, Task 2).
 * None of these values represent live API usage or database records.
 */

export const statsData = [
  {
    id: 'total-spending',
    title: 'Total AI Spending',
    value: '$1,240.50',
    change: '+12.5%',
    description: 'vs. previous sample month',
    icon: DollarSign,
    iconTone: 'blue',
  },
  {
    id: 'total-requests',
    title: 'Total Requests',
    value: '48,250',
    change: '+8.2%',
    description: 'monthly API calls',
    icon: Activity,
    iconTone: 'emerald',
  },
  {
    id: 'input-tokens',
    title: 'Input Tokens',
    value: '2.4M',
    description: 'total prompt token volume',
    icon: ArrowDownToLine,
    iconTone: 'sky',
  },
  {
    id: 'output-tokens',
    title: 'Output Tokens',
    value: '1.8M',
    description: 'total completion token volume',
    icon: ArrowUpFromLine,
    iconTone: 'slate',
  },
]

export const spendingData = [
  { month: 'Jan', cost: 120 },
  { month: 'Feb', cost: 180 },
  { month: 'Mar', cost: 150 },
  { month: 'Apr', cost: 240 },
  { month: 'May', cost: 210 },
  { month: 'Jun', cost: 320 },
]

export const modelUsageData = [
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o mini',
    provider: 'OpenAI',
    share: 52,
    requests: '25,090',
    cost: '$412.80',
    barColor: 'bg-blue-600',
    dotColor: 'bg-blue-600',
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    share: 31,
    requests: '14,960',
    cost: '$584.20',
    barColor: 'bg-slate-800',
    dotColor: 'bg-slate-800',
  },
  {
    id: 'gemini-2-0-flash',
    name: 'Gemini 2.0 Flash',
    provider: 'Google',
    share: 17,
    requests: '8,200',
    cost: '$243.50',
    barColor: 'bg-sky-500',
    dotColor: 'bg-sky-500',
  },
]

export const recentActivityData = [
  {
    id: 'REQ-1048',
    model: 'GPT-4o mini',
    inputTokens: '1,240',
    outputTokens: '680',
    cost: '$0.0006',
    status: 'Completed',
  },
  {
    id: 'REQ-1047',
    model: 'Claude 3.5 Sonnet',
    inputTokens: '4,800',
    outputTokens: '1,920',
    cost: '$0.0432',
    status: 'Completed',
  },
  {
    id: 'REQ-1046',
    model: 'Gemini 2.0 Flash',
    inputTokens: '2,150',
    outputTokens: '840',
    cost: '$0.0005',
    status: 'Completed',
  },
  {
    id: 'REQ-1045',
    model: 'GPT-4o mini',
    inputTokens: '3,600',
    outputTokens: '1,120',
    cost: '$0.0012',
    status: 'Pending',
  },
  {
    id: 'REQ-1044',
    model: 'Claude 3.5 Sonnet',
    inputTokens: '5,420',
    outputTokens: '0',
    cost: '$0.0163',
    status: 'Rate Limited',
  },
]
