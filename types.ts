import type React from 'react';
import { TOPICS } from './constants';

export type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Language = 'vietnamese' | 'english';
export type Topic = keyof typeof TOPICS;
export type GenerationStatus = 'idle' | 'loading' | 'completed' | 'error' | 'paused';

export interface Title {
    text: string;
    trendScore: number;
}

export interface Step1State {
    language: Language;
    topic: Topic;
    titleCount: number;
    sourceText: string;
    titles: Title[];
    selectedTitle: string | null;
    status: GenerationStatus;
}

export interface Step2State {
    partCount: number;
    wordsPerPart: number;
    mode: 'expand' | 'deep';
    script: string;
    status: GenerationStatus;
}

export interface Step3State {
    title: string;
    description: string;
    hashtags: string[];
    tags: string[];
    status: GenerationStatus;
}

export interface VoiceSegment {
    id: number;
    text: string;
    audioUrl: string | null;
    audioWavBase64: string | null; // For storing base64 encoded WAV data for zip download
    status: 'pending' | 'generating' | 'done' | 'error';
}

export interface Step4State {
    voice: string;
    status: GenerationStatus;
    segments: VoiceSegment[];
}

export interface ImagePrompt {
    id: number;
    segmentText: string;
    prompt: string;
    status: 'pending' | 'generating' | 'done' | 'error';
}

export interface Step5State {
    style: string;
    status: GenerationStatus;
    prompts: ImagePrompt[];
}

export interface VideoPrompt {
    id: number;
    segmentText: string;
    prompt: string;
    status: 'pending' | 'generating' | 'done' | 'error';
}

export interface Step6State {
    style: string;
    size: '16:9' | '9:16';
    presets: string[];
    status: GenerationStatus;
    prompts: VideoPrompt[];
}

export interface Step7State {
    style: string;
    size: '16:9' | '1:1' | '9:16';
    watermark: string;
    autoEnhanceCTR: boolean;
    autoColorPop: boolean;
    sourceImage: string | null; // base64
    imageUrl: string | null;
    ctrScore: number | null;
    status: GenerationStatus;
    generatedPrompt: string | null;
    refinementSuggestions: string[] | null;
}

export interface AppState {
    step1: Step1State;
    step2: Step2State;
    step3: Step3State;
    step4: Step4State;
    step5: Step5State;
    step6: Step6State;
    step7: Step7State;
    errorLog: string[];
    processingTime: number; // in seconds
    darkMode: boolean;
    // FIX: Add property to track API key selection requirement
    keySelectionRequired: boolean;
}

export type Action =
    | { type: 'SET_STATE'; payload: Partial<AppState> }
    | { type: 'RESET_ALL' }
    | { type: 'UPDATE_STEP_1'; payload: Partial<Step1State> }
    | { type: 'UPDATE_STEP_2'; payload: Partial<Step2State> }
    | { type: 'UPDATE_STEP_3'; payload: Partial<Step3State> }
    | { type: 'UPDATE_STEP_4'; payload: Partial<Step4State> }
    | { type: 'UPDATE_STEP_5'; payload: Partial<Step5State> }
    | { type: 'UPDATE_STEP_6'; payload: Partial<Step6State> }
    | { type: 'UPDATE_STEP_7'; payload: Partial<Step7State> }
    | { type: 'ADD_ERROR'; payload: string }
    | { type: 'SET_PROCESSING_TIME'; payload: number }
    | { type: 'TOGGLE_DARK_MODE' }
    // FIX: Add action type for setting key selection requirement
    | { type: 'SET_KEY_SELECTION_REQUIRED'; payload: boolean };

export const initialState: AppState = {
    step1: {
        language: 'vietnamese',
        topic: 'Triết Lí',
        titleCount: 3,
        sourceText: '',
        titles: [],
        selectedTitle: null,
        status: 'idle',
    },
    step2: {
        partCount: 3,
        wordsPerPart: 300,
        mode: 'expand',
        script: '',
        status: 'idle',
    },
    step3: {
        title: '',
        description: '',
        hashtags: [],
        tags: [],
        status: 'idle',
    },
    step4: {
        voice: 'Kore',
        status: 'idle',
        segments: [],
    },
    step5: {
        style: 'Cinematic',
        status: 'idle',
        prompts: [],
    },
    step6: {
        style: 'Cinematic',
        size: '16:9',
        presets: ['dolly-in', '35mm', 'slow pan'],
        status: 'idle',
        prompts: [],
    },
    step7: {
        style: 'Realistic',
        size: '16:9',
        watermark: '',
        autoEnhanceCTR: true,
        autoColorPop: true,
        sourceImage: null,
        imageUrl: null,
        ctrScore: null,
        status: 'idle',
        generatedPrompt: null,
        refinementSuggestions: null,
    },
    errorLog: [],
    processingTime: 0,
    darkMode: true,
    // FIX: Initialize keySelectionRequired state
    keySelectionRequired: true,
};

export interface AppContextType {
    state: AppState;
    dispatch: React.Dispatch<Action>;
}