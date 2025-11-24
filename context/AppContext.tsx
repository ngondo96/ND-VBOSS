import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { AppState, Action, AppContextType } from '../types';
import { initialState } from '../types';

const AppContext = createContext<AppContextType | undefined>(undefined);

const appReducer = (state: AppState, action: Action): AppState => {
    switch (action.type) {
        case 'SET_STATE':
            return { ...state, ...action.payload };
        case 'RESET_ALL':
            return initialState;
        case 'UPDATE_STEP_1':
            return { ...state, step1: { ...state.step1, ...action.payload } };
        case 'UPDATE_STEP_2':
            return { ...state, step2: { ...state.step2, ...action.payload } };
        case 'UPDATE_STEP_3':
            return { ...state, step3: { ...state.step3, ...action.payload } };
        case 'UPDATE_STEP_4':
            return { ...state, step4: { ...state.step4, ...action.payload } };
        case 'UPDATE_STEP_5':
            return { ...state, step5: { ...state.step5, ...action.payload } };
        case 'UPDATE_STEP_6':
            return { ...state, step6: { ...state.step6, ...action.payload } };
        case 'UPDATE_STEP_7':
            return { ...state, step7: { ...state.step7, ...action.payload } };
        case 'ADD_ERROR':
            return { ...state, errorLog: [...state.errorLog, action.payload] };
        case 'SET_PROCESSING_TIME':
            return { ...state, processingTime: action.payload };
        case 'TOGGLE_DARK_MODE':
            return { ...state, darkMode: !state.darkMode };
        // FIX: Add reducer case to handle setting the API key selection requirement.
        case 'SET_KEY_SELECTION_REQUIRED':
            return { ...state, keySelectionRequired: action.payload };
        default:
            return state;
    }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialState, (init) => {
        try {
            const storedState = localStorage.getItem('nd-vboss-autosave');
            if (storedState) {
                const parsed = JSON.parse(storedState);
                // Merge stored state with initial state to avoid breaking changes
                return {
                  ...initialState,
                  ...parsed,
                  step1: {...initialState.step1, ...parsed.step1},
                  step2: {...initialState.step2, ...parsed.step2},
                  step3: {...initialState.step3, ...parsed.step3},
                  step4: {...initialState.step4, ...parsed.step4, status: 'idle'},
                  step5: {...initialState.step5, ...parsed.step5, status: 'idle'},
                  step6: {...initialState.step6, ...parsed.step6, status: 'idle'},
                  step7: {...initialState.step7, ...parsed.step7, status: 'idle'},
                };
            }
        } catch (error) {
            console.error("Could not parse saved state:", error);
        }
        return init;
    });

    useEffect(() => {
        const timer = setInterval(() => {
            try {
                // Deep copy the state to avoid mutating the live state
                const stateToSave = JSON.parse(JSON.stringify(state));

                // FIX: Exclude large base64 data to prevent localStorage quota errors.
                // These are transient and can be regenerated.
                if (stateToSave.step7) {
                    stateToSave.step7.imageUrl = null;
                    stateToSave.step7.sourceImage = null;
                    stateToSave.step7.generatedPrompt = null;
                    stateToSave.step7.refinementSuggestions = null;
                }
                if (stateToSave.step4 && stateToSave.step4.segments) {
                    stateToSave.step4.segments = stateToSave.step4.segments.map((segment: any) => ({
                        ...segment,
                        audioUrl: null,
                        audioWavBase64: null,
                    }));
                }

                localStorage.setItem('nd-vboss-autosave', JSON.stringify(stateToSave));
            } catch (error) {
                console.error("Could not auto-save state:", error);
            }
        }, 20000); // Auto-save every 20s

        return () => clearInterval(timer);
    }, [state]);

    useEffect(() => {
        const processingTimer = setInterval(() => {
            const isLoading = 
                state.step1.status === 'loading' ||
                state.step2.status === 'loading' ||
                state.step3.status === 'loading' ||
                state.step4.status === 'loading' ||
                state.step5.status === 'loading' ||
                state.step6.status === 'loading' ||
                state.step7.status === 'loading';

            if (isLoading) {
                dispatch({ type: 'SET_PROCESSING_TIME', payload: state.processingTime + 1 });
            }
        }, 1000);

        return () => clearInterval(processingTimer);
    }, [
        state.step1.status, state.step2.status, state.step3.status, 
        state.step4.status, state.step5.status, state.step6.status, 
        state.step7.status, state.processingTime, dispatch
    ]);

    useEffect(() => {
        if (state.darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [state.darkMode]);

    return (
        <AppContext.Provider value={{ state, dispatch }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
