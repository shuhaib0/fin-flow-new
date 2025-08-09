
'use client';

import * as React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import type { InvoiceFormData } from './invoice-form';
import { catalogItems } from '@/lib/data';

interface InvoiceItemSelectProps {
  form: UseFormReturn<InvoiceFormData>;
  index: number;
}

export function InvoiceItemSelect({ form, index }: InvoiceItemSelectProps) {
  const [open, setOpen] = React.useState(false);
  const descriptionValue = form.watch(`items.${index}.description`);

  const handleSelect = (item: { name: string; unitPrice: number }) => {
    form.setValue(`items.${index}.description`, item.name);
    form.setValue(`items.${index}.unitPrice`, item.unitPrice, { shouldValidate: true });
    setOpen(false);
  };
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      form.setValue(`items.${index}.description`, e.target.value, { shouldValidate: true });
  }

  // Find the selected catalog item based on the current description value
  const selectedItem = catalogItems.find(
    (item) => item.name.toLowerCase() === descriptionValue.toLowerCase()
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          <span className="truncate">
            {descriptionValue ? descriptionValue : 'Select item or describe...'}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput 
             placeholder="Search item or type custom..."
             value={descriptionValue}
             onValueChange={(search) => form.setValue(`items.${index}.description`, search, { shouldValidate: true })}
          />
          <CommandList>
            <CommandEmpty>No item found.</CommandEmpty>
            <CommandGroup>
              {catalogItems.map((item) => (
                <CommandItem
                  key={item.id}
                  value={item.name}
                  onSelect={() => {
                    handleSelect(item);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      selectedItem?.id === item.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex justify-between w-full">
                     <span>{item.name}</span>
                     <span className="text-muted-foreground font-mono text-xs">${item.unitPrice.toFixed(2)}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
