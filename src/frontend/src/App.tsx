import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppShell } from './components/AppShell';
import { DimensionModeTab } from './components/tabs/DimensionModeTab';
import { Final3DModelModeTab } from './components/tabs/Final3DModelModeTab';
import { FinalCadChassisModeTab } from './components/tabs/FinalCadChassisModeTab';
import { TabContentTransition } from './components/TabContentTransition';
import { useChassisParams } from './features/params/useChassisParams';
import { useParametricChassisModel } from './features/model/useParametricChassisModel';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';

export default function App() {
  const chassisParams = useChassisParams();
  const modelState = useParametricChassisModel(chassisParams.validParams);
  const [activeTab, setActiveTab] = useState('dimension');

  const handleNavigateTo3DPreview = () => {
    setActiveTab('3d-model');
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <AppShell>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="w-full justify-start border-b rounded-none bg-card h-12 px-4">
            <TabsTrigger value="dimension" className="data-[state=active]:bg-accent">
              Dimension Mode
            </TabsTrigger>
            <TabsTrigger value="3d-model" className="data-[state=active]:bg-accent">
              Final 3D Model Mode
            </TabsTrigger>
            <TabsTrigger value="cad-chassis" className="data-[state=active]:bg-accent">
              Final CAD Chassis Mode
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dimension" className="flex-1 mt-0">
            <TabContentTransition transitionKey="dimension">
              <DimensionModeTab 
                chassisParams={chassisParams} 
                modelState={modelState}
                onNavigateTo3DPreview={handleNavigateTo3DPreview}
              />
            </TabContentTransition>
          </TabsContent>

          <TabsContent value="3d-model" className="flex-1 mt-0">
            <TabContentTransition transitionKey="3d-model">
              <Final3DModelModeTab modelState={modelState} />
            </TabContentTransition>
          </TabsContent>

          <TabsContent value="cad-chassis" className="flex-1 mt-0">
            <TabContentTransition transitionKey="cad-chassis">
              <FinalCadChassisModeTab modelState={modelState} />
            </TabContentTransition>
          </TabsContent>
        </Tabs>
      </AppShell>
      <Toaster />
    </ThemeProvider>
  );
}
