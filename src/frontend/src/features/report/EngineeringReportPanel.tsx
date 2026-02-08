import { ScrollArea } from '@/components/ui/scroll-area';
import { ENGINEERING_REPORT } from './EngineeringReportContent';

export function EngineeringReportPanel() {
  return (
    <ScrollArea className="h-[calc(100vh-8rem)] mt-6">
      <div className="prose prose-sm dark:prose-invert max-w-none pr-4">
        <div className="whitespace-pre-wrap font-mono text-xs leading-relaxed">
          {ENGINEERING_REPORT}
        </div>
      </div>
    </ScrollArea>
  );
}
