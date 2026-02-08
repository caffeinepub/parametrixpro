import { generateParametricChassis } from '../solid/parametricChassisGenerator';
import { type ChassisParams } from '../../params/chassisParams';

self.addEventListener('message', (e: MessageEvent) => {
  if (e.data.type === 'generate') {
    try {
      const params: ChassisParams = e.data.params;
      const model = generateParametricChassis(params);
      
      self.postMessage({ type: 'success', model });
    } catch (error) {
      self.postMessage({
        type: 'error',
        error: error instanceof Error ? error.message : 'Unknown error during generation',
      });
    }
  }
});
