import { type ReactNode, useState } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { FileText } from 'lucide-react';
import { EngineeringReportPanel } from '../features/report/EngineeringReportPanel';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-background">
      <header className="border-b bg-card px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img 
            src="/assets/generated/cad-chassis-logo.dim_512x512.png" 
            alt="CAD Chassis Generator" 
            className="h-10 w-10"
          />
          <div>
            <h1 className="text-lg font-semibold text-foreground">CAD Chassis Generator</h1>
            <p className="text-xs text-muted-foreground">Parametric Solid Modeling System</p>
          </div>
        </div>
        
        <Sheet open={reportOpen} onOpenChange={setReportOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Engineering Notes
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Engineering Report</SheetTitle>
              <SheetDescription>
                Technical documentation and implementation details
              </SheetDescription>
            </SheetHeader>
            <EngineeringReportPanel />
          </SheetContent>
        </Sheet>
      </header>

      <main className="flex-1 overflow-hidden">
        {children}
      </main>

      <footer className="border-t bg-card px-6 py-2 text-center text-xs text-muted-foreground">
        © 2026. Built with love using <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">caffeine.ai</a>
      </footer>
    </div>
  );
}
