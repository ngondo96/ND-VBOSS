import React, { useCallback, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Button, Select, ProgressBar } from '../ui';
import { VIDEO_STYLES, CAMERA_POVS, LENSES, MOTIONS } from '../../constants';
import * as geminiService from '../../services/geminiService';
import type { VideoPrompt } from '../../types';
import { toast } from '../Toast';

const segmentScriptForPrompts = (script: string): string[] => {
    if (!script) return [];
    // More granular segmentation for prompts
    const sentences = script.match(/[^.!?]+[.!?]+/g) || [];
    if (sentences.length < 5) return sentences;

    const segments = [];
    for (let i = 0; i < sentences.length; i += 2) {
        segments.push(sentences.slice(i, i + 2).join(' ').trim());
    }
    return segments.filter(s => s.length > 10);
};

export const Step6VideoPrompt: React.FC = () => {
    const { state, dispatch } = useApp();
    const { step1, step2, step6 } = state;
    const generationInterval = useRef<number | null>(null);

    const stopGeneration = useCallback(() => {
        if (generationInterval.current) {
            clearInterval(generationInterval.current);
            generationInterval.current = null;
        }
    }, []);

    const handleStartGeneration = useCallback(async () => {
        const scriptSegments = segmentScriptForPrompts(step2.script);
        if (scriptSegments.length === 0) {
            toast("Không có kịch bản để tạo prompt video.", 'error');
            return;
        }
        
        const initialPrompts: VideoPrompt[] = scriptSegments.map((segmentText, i) => ({
            id: i, segmentText, prompt: '', status: 'pending'
        }));
        
        dispatch({ type: 'UPDATE_STEP_6', payload: { status: 'loading', prompts: initialPrompts } });
        toast("Bắt đầu tạo video prompt...", 'info');

        let currentIndex = 0;

        generationInterval.current = window.setInterval(async () => {
            if (currentIndex >= scriptSegments.length) {
                stopGeneration();
                dispatch({ type: 'UPDATE_STEP_6', payload: { status: 'completed' } });
                toast("Tạo video prompt hoàn tất!", 'success');
                return;
            }

            dispatch({ type: 'UPDATE_STEP_6', payload: {
                prompts: initialPrompts.map((p, i) => i === currentIndex ? {...p, status: 'generating'} : p)
            }});

            try {
                const [generatedPrompt] = await geminiService.generateVideoPromptsForSegments([scriptSegments[currentIndex]], step6, step1.language);
                
                initialPrompts[currentIndex] = { ...initialPrompts[currentIndex], status: 'done', prompt: generatedPrompt };
                 dispatch({ type: 'UPDATE_STEP_6', payload: {
                    prompts: [...initialPrompts]
                }});

            } catch(error) {
                const errorMessage = error instanceof Error ? error.message : "Unknown error";
                initialPrompts[currentIndex] = { ...initialPrompts[currentIndex], status: 'error' };
                dispatch({ type: 'UPDATE_STEP_6', payload: { prompts: [...initialPrompts] } });
                dispatch({ type: 'ADD_ERROR', payload: `Step 6 Prompt ${currentIndex}: ${errorMessage}`});
            } finally {
                currentIndex++;
            }

        }, 7000);

    }, [step1.language, step2.script, step6, dispatch, stopGeneration]);

    const handlePauseResume = () => {
        if (step6.status === 'loading') {
            stopGeneration();
            dispatch({ type: 'UPDATE_STEP_6', payload: { status: 'paused' } });
        } else if (step6.status === 'paused') {
            handleStartGeneration();
        }
    };
    
    const handleStop = () => {
        stopGeneration();
        dispatch({ type: 'UPDATE_STEP_6', payload: { status: 'idle' } });
    };

    useEffect(() => {
        return () => stopGeneration();
    }, [stopGeneration]);

    const progress = step6.prompts.length > 0 ? (step6.prompts.filter(p => p.status === 'done').length / step6.prompts.length) * 100 : 0;
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
                <Select label="Phong cách video" value={step6.style} onChange={e => dispatch({type: 'UPDATE_STEP_6', payload: { style: e.target.value }})}>
                    {VIDEO_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
                 <Select label="Kích thước" value={step6.size} onChange={e => dispatch({type: 'UPDATE_STEP_6', payload: { size: e.target.value as any }})}>
                    <option value="16:9">16:9</option>
                    <option value="9:16">9:16</option>
                </Select>
                {/* Simplified presets selection */}
                 <Select label="Lens" value={step6.presets[1] || '35mm'} onChange={e => dispatch({type: 'UPDATE_STEP_6', payload: { presets: [step6.presets[0], e.target.value, step6.presets[2]] }})}>
                    {LENSES.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
                 <Select label="Motion" value={step6.presets[2] || 'slow pan'} onChange={e => dispatch({type: 'UPDATE_STEP_6', payload: { presets: [step6.presets[0], step6.presets[1], e.target.value] }})}>
                    {MOTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
            </div>
            <div className="flex space-x-2">
                {step6.status === 'idle' || step6.status === 'completed' || step6.status === 'error' ? (
                     <Button onClick={handleStartGeneration} disabled={!step2.script}>Tạo Prompt</Button>
                ) : (
                   <>
                     <Button onClick={handlePauseResume} variant="secondary">
                        {step6.status === 'loading' ? 'Tạm dừng' : 'Tiếp tục'}
                    </Button>
                    <Button onClick={handleStop} variant="danger">Kết thúc</Button>
                   </>
                )}
            </div>
             {(step6.status !== 'idle') && step6.prompts.length > 0 && (
                 <div>
                     <ProgressBar progress={progress} />
                     <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-2">
                        {step6.prompts.map(p => (
                             <div key={p.id} className="bg-gray-800/50 p-3 rounded-md flex justify-between items-center text-sm">
                                <p className="text-gray-300 flex-grow">{p.status === 'done' ? p.prompt : p.segmentText}</p>
                                {p.status === 'done' && <span className="text-green-500 text-xs font-bold ml-4">DONE</span>}
                                {p.status === 'generating' && <div className="w-5 h-5 border-2 border-t-orange-500 rounded-full animate-spin"></div>}
                            </div>
                        ))}
                     </div>
                </div>
            )}
        </div>
    );
};