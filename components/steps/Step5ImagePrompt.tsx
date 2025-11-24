import React, { useCallback, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
// FIX: Import LoadingSpinner component
import { Button, Select, ProgressBar, LoadingSpinner } from '../ui';
import { IMAGE_STYLES } from '../../constants';
import * as geminiService from '../../services/geminiService';
import type { ImagePrompt } from '../../types';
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

export const Step5ImagePrompt: React.FC = () => {
    const { state, dispatch } = useApp();
    const { step1, step2, step5 } = state;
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
            toast("Không có kịch bản để tạo prompt.", 'error');
            return;
        }

        const initialPrompts: ImagePrompt[] = scriptSegments.map((segmentText, i) => ({
            id: i,
            segmentText,
            prompt: '',
            status: 'pending'
        }));
        
        dispatch({ type: 'UPDATE_STEP_5', payload: { status: 'loading', prompts: initialPrompts } });
        toast("Bắt đầu tạo image prompt...", 'info');

        let currentIndex = 0;

        generationInterval.current = window.setInterval(async () => {
            if (currentIndex >= scriptSegments.length) {
                stopGeneration();
                dispatch({ type: 'UPDATE_STEP_5', payload: { status: 'completed' } });
                toast("Tạo image prompt hoàn tất!", 'success');
                return;
            }

            dispatch({ type: 'UPDATE_STEP_5', payload: {
                prompts: initialPrompts.map((p, i) => i === currentIndex ? {...p, status: 'generating'} : p)
            }});

            try {
                const [generatedPrompt] = await geminiService.generateImagePromptsForSegments([scriptSegments[currentIndex]], step5.style, step1.language);
                
                initialPrompts[currentIndex] = { ...initialPrompts[currentIndex], status: 'done', prompt: generatedPrompt };
                 dispatch({ type: 'UPDATE_STEP_5', payload: {
                    prompts: [...initialPrompts]
                }});

            } catch(error) {
                const errorMessage = error instanceof Error ? error.message : "Unknown error";
                initialPrompts[currentIndex] = { ...initialPrompts[currentIndex], status: 'error' };
                dispatch({ type: 'UPDATE_STEP_5', payload: { prompts: [...initialPrompts] } });
                dispatch({ type: 'ADD_ERROR', payload: `Step 5 Prompt ${currentIndex}: ${errorMessage}`});
            } finally {
                currentIndex++;
            }

        }, 7000);

    }, [step1.language, step2.script, step5.style, dispatch, stopGeneration]);

    const handlePauseResume = () => {
        // Simplified implementation as in Step 4
        if (step5.status === 'loading') {
            stopGeneration();
            dispatch({ type: 'UPDATE_STEP_5', payload: { status: 'paused' } });
            toast("Tạm dừng tạo prompt.", 'info');
        } else if (step5.status === 'paused') {
            handleStartGeneration();
        }
    };
    
    const handleStop = () => {
        stopGeneration();
        dispatch({ type: 'UPDATE_STEP_5', payload: { status: 'idle' } });
        toast("Đã dừng tạo prompt.", 'error');
    };

    useEffect(() => {
        return () => stopGeneration();
    }, [stopGeneration]);

    const progress = step5.prompts.length > 0 ? (step5.prompts.filter(p => p.status === 'done').length / step5.prompts.length) * 100 : 0;
    
    return (
         <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <Select label="Chọn phong cách ảnh" value={step5.style} onChange={e => dispatch({type: 'UPDATE_STEP_5', payload: { style: e.target.value }})}>
                    {IMAGE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                </Select>
                 <div className="flex space-x-2">
                    {step5.status === 'idle' || step5.status === 'completed' || step5.status === 'error' ? (
                         <Button onClick={handleStartGeneration} disabled={!step2.script}>Tạo Prompt</Button>
                    ) : (
                       <>
                         <Button onClick={handlePauseResume} variant="secondary">
                            {step5.status === 'loading' ? 'Tạm dừng' : 'Tiếp tục'}
                        </Button>
                        <Button onClick={handleStop} variant="danger">Kết thúc</Button>
                       </>
                    )}
                </div>
            </div>
            {(step5.status !== 'idle') && step5.prompts.length > 0 && (
                 <div>
                     <ProgressBar progress={progress} />
                     <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-2">
                        {step5.prompts.map(p => (
                            <div key={p.id} className="bg-gray-800/50 p-3 rounded-md flex justify-between items-center text-sm">
                                <p className="text-gray-300 flex-grow">{p.status === 'done' ? p.prompt : p.segmentText}</p>
                                {p.status === 'done' && <span className="text-green-500 text-xs font-bold ml-4">DONE</span>}
                                {p.status === 'generating' && <LoadingSpinner />}
                            </div>
                        ))}
                     </div>
                </div>
            )}
        </div>
    );
};