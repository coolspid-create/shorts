import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type StepStatus = 'IDLE' | 'RUNNING' | 'SUCCESS' | 'ERROR' | 'WAITING_USER';

export interface WorkflowState {
  stepStatuses: Record<string, StepStatus>;
  workflowData: Record<string, any>;
  activeStepId: string | null;
  setStepStatus: (stepId: string, status: StepStatus) => void;
  setStepData: (stepId: string, data: any) => void;
  setActiveStepId: (stepId: string | null) => void;
}

export interface ApiKeysState {
  geminiApiKey: string;
  googleDriveClientId: string;
  flowApiKey: string;
  setApiKey: (keyName: keyof Omit<ApiKeysState, 'setApiKey'>, value: string) => void;
}

export const useStore = create<WorkflowState & ApiKeysState>()(
  persist(
    (set) => ({
      // API Keys
      geminiApiKey: 'AIzaSyCRYK5QOjRb6v-GaUDuvXGufTQvdl34-LY',
      googleDriveClientId: '',
      flowApiKey: '',
      setApiKey: (keyName, value) => set({ [keyName]: value }),

      // Workflow State
      stepStatuses: {
        '01_planning': 'IDLE',
        '02_script': 'IDLE',
        '03_character': 'IDLE',
        '04_images': 'IDLE',
        '05_motion': 'IDLE',
        '06_audio': 'IDLE',
        '07_video': 'IDLE',
        '08_vids': 'IDLE',
      },
      workflowData: {},
      activeStepId: null,
      setStepStatus: (stepId, status) => set((state) => ({
        stepStatuses: { ...state.stepStatuses, [stepId]: status }
      })),
      setStepData: (stepId, data) => set((state) => ({
        workflowData: { ...state.workflowData, [stepId]: data }
      })),
      setActiveStepId: (stepId) => set({ activeStepId: stepId }),
    }),
    {
      name: 'autoshorts-storage', // name of the item in the storage (must be unique)
      partialize: (state) => ({ 
        geminiApiKey: state.geminiApiKey,
        googleDriveClientId: state.googleDriveClientId,
        flowApiKey: state.flowApiKey,
      }), // only persist API keys
    }
  )
);
