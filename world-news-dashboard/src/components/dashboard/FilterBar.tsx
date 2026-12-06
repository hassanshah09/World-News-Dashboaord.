import React from 'react';
import { Search, Calendar } from 'lucide-react';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import type { NewsFilters } from '../../types';

interface FilterBarProps {
  filters: NewsFilters;
  onFiltersChange: (filters: NewsFilters) => void;
}

export function FilterBar({ filters, onFiltersChange }: FilterBarProps) {
  const update = (key: keyof NewsFilters, value: string) => onFiltersChange({ ...filters, [key]: value } as NewsFilters);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center mb-6">
      <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input value={filters.searchQuery} onChange={e => update('searchQuery', e.target.value)} placeholder="Search headlines..." className="pl-9" /></div>
      <Select value={filters.category} onValueChange={value => update('category', value)}><SelectTrigger className="sm:w-48"><SelectValue placeholder="Category" /></SelectTrigger><SelectContent>{['All','World','Politics','Technology','Sports','Science','Health','Business'].map(category => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent></Select>
      <Select value={filters.dateFilter} onValueChange={value => update('dateFilter', value)}><SelectTrigger className="sm:w-44"><Calendar className="mr-2 h-4 w-4" /><SelectValue placeholder="Date" /></SelectTrigger><SelectContent><SelectItem value="all">Any time</SelectItem><SelectItem value="today">Today</SelectItem><SelectItem value="24h">Last 24 hours</SelectItem><SelectItem value="week">This week</SelectItem></SelectContent></Select>
    </div>
  );
}
