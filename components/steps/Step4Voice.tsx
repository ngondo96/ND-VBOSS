import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { VoiceSegment } from '../../types';
import { Button, Select, ProgressBar } from '../ui';
import { VOICES } from '../../constants';
import * as geminiService from '../../services/geminiService';
import { decode, audioBufferToWavBlob } from '../../utils/audio';
import { toast } from '../Toast';

// --- Helper Components ---

const PulseLoader: React.FC = () => (
    <div className="flex items-center justify-center space-x-1 h-6 w-12">
        <div className="w-1 h-3/5 bg-[#FF6B00] animate-pulse-bar" style={{ animationDelay: '0s' }}></div>
        <div className="w-1 h-3/5 bg-[#FF6B00] animate-pulse-bar" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-1 h-3/5 bg-[#FF6B00] animate-pulse-bar" style={{ animationDelay: '0.2s' }}></div>
    </div>
);

const StaticWaveform: React.FC = () => (
    <div className="flex items-center h-6 w-12 space-x-px overflow-hidden">
        {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="w-0.5 bg-gray-500 rounded-full" style={{ height: `${10 + Math.random() * 80}%` }}></div>
        ))}
    </div>
);

const segmentScript = (script: string): string[] => {
    if (!script) return [];
    // Average speaking rate: ~2.5 words/sec. 8 seconds ~ 20 words.
    const wordsPerSegment = 20; 
    const sentences = script.match(/[^.!?\n]+[.!?\n]*/g) || [];
    const segments: string[] = [];
    let currentSegment = '';

    for (const sentence of sentences) {
        const trimmedSentence = sentence.trim();
        if (!trimmedSentence) continue;

        const wordsInSentence = trimmedSentence.split(/\s+/).length;
        const wordsInCurrentSegment = currentSegment.split(/\s+/).length;

        if (wordsInCurrentSegment + wordsInSentence > wordsPerSegment && currentSegment) {
            segments.push(currentSegment.trim());
            currentSegment = trimmedSentence;
        } else {
            currentSegment += ` ${trimmedSentence}`;
        }
    }
    if (currentSegment) {
        segments.push(currentSegment.trim());
    }
    return segments.filter(Boolean);
};

const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

// --- Main Component ---

export const Step4Voice: React.FC = () => {
    const { state, dispatch } = useApp();
    const { step2, step4 } = state;
    
    const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
    useEffect(() => {
        setAudioContext(new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 }));
        return () => { audioContext?.close(); };
    }, []);

    const generationTimeout = useRef<number | null>(null);
    const currentIndex = useRef<number>(0);
    const segmentsRef = useRef<VoiceSegment[]>([]);
    useEffect(() => { segmentsRef.current = step4.segments }, [step4.segments]);

    const [playingSegment, setPlayingSegment] = useState<{ id: number; audio: HTMLAudioElement } | null>(null);

    const stopCurrentPlayback = useCallback(() => {
        if (playingSegment) {
            playingSegment.audio.pause();
            playingSegment.audio.currentTime = 0;
            setPlayingSegment(null);
        }
    }, [playingSegment]);
    
    const cleanup = useCallback(() => {
        if (generationTimeout.current) {
            clearTimeout(generationTimeout.current);
            generationTimeout.current = null;
        }
        stopCurrentPlayback();
    }, [stopCurrentPlayback]);

    const runGenerationLoop = useCallback(async () => {
        if (currentIndex.current >= segmentsRef.current.length) {
            dispatch({ type: 'UPDATE_STEP_4', payload: { status: 'completed' } });
            toast("Tạo voice hoàn tất!", 'success');
            cleanup();
            return;
        }

        const segmentIndex = currentIndex.current;
        
        try {
            // Set status to generating
            dispatch({ type: 'UPDATE_STEP_4', payload: {
                segments: segmentsRef.current.map((s, i) => i === segmentIndex ? { ...s, status: 'generating' } : s)
            }});

            const base64Audio = await geminiService.generateVoiceSegment(segmentsRef.current[segmentIndex].text, step4.voice);
            
            if (audioContext) {
                 const rawAudio = decode(base64Audio);
                const audioBuffer = await audioContext.decodeAudioData(rawAudio.buffer);
                const wavBlob = audioBufferToWavBlob(audioBuffer);
                const audioUrl = URL.createObjectURL(wavBlob);
                const audioWavBase64 = await blobToBase64(wavBlob);

                segmentsRef.current[segmentIndex] = { ...segmentsRef.current[segmentIndex], status: 'done', audioUrl, audioWavBase64 };
            } else {
                 throw new Error("AudioContext not available.");
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Lỗi không xác định";
            dispatch({ type: 'ADD_ERROR', payload: `Step 4 (Seg ${segmentIndex}): ${errorMessage}` });
            segmentsRef.current[segmentIndex] = { ...segmentsRef.current[segmentIndex], status: 'error' };
        } finally {
             dispatch({ type: 'UPDATE_STEP_4', payload: { segments: [...segmentsRef.current] } });
            currentIndex.current++;
            generationTimeout.current = window.setTimeout(runGenerationLoop, 7000);
        }
    }, [step4.voice, audioContext, dispatch, cleanup]);

    const handleStartGeneration = () => {
        const scriptSegments = segmentScript(step2.script);
        if (scriptSegments.length === 0) {
            toast("Không có kịch bản để tạo voice.", 'error'); return;
        }
        stopCurrentPlayback();
        currentIndex.current = 0;
        const initialSegments: VoiceSegment[] = scriptSegments.map((text, i) => ({
            id: i, text, audioUrl: null, audioWavBase64: null, status: 'pending'
        }));
        dispatch({ type: 'UPDATE_STEP_4', payload: { status: 'loading', segments: initialSegments } });
        toast("Bắt đầu tạo voice...", 'info');
        // A short delay to allow state to update before starting the loop
        setTimeout(runGenerationLoop, 100);
    };

    const handlePause = () => {
        if (generationTimeout.current) clearTimeout(generationTimeout.current);
        dispatch({ type: 'UPDATE_STEP_4', payload: { status: 'paused' } });
        toast("Tạm dừng tạo voice.", 'info');
    };

    const handleResume = () => {
        dispatch({ type: 'UPDATE_STEP_4', payload: { status: 'loading' } });
        toast("Tiếp tục tạo voice...", 'info');
        runGenerationLoop();
    };

    const handleStop = () => {
        cleanup();
        dispatch({ type: 'UPDATE_STEP_4', payload: { status: 'idle' } });
        toast("Đã dừng tạo voice.", 'error');
    };
    
    useEffect(() => { return () => cleanup() }, [cleanup]);

    const progress = step4.segments.length > 0 ? (step4.segments.filter(s => s.status === 'done' || s.status === 'error').length / step4.segments.length) * 100 : 0;

    const playPauseAudio = (segment: VoiceSegment) => {
        if (playingSegment?.id === segment.id) {
            stopCurrentPlayback();
        } else if (segment.audioUrl) {
            stopCurrentPlayback();
            const audio = new Audio(segment.audioUrl);
            audio.onended = () => setPlayingSegment(null);
            audio.play();
            setPlayingSegment({ id: segment.id, audio });
        }
    };

    const toggleLoop = () => {
        if (playingSegment) {
            const audio = playingSegment.audio;
            audio.loop = !audio.loop;
            setPlayingSegment({ ...playingSegment, audio }); // Trigger re-render to update UI
            toast(audio.loop ? "Lặp lại: Bật" : "Lặp lại: Tắt", 'info');
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-4 items-end">
                <div className="flex items-center gap-2 flex-grow">
                    <Select label="Chọn giọng" value={step4.voice} onChange={e => dispatch({type: 'UPDATE_STEP_4', payload: { voice: e.target.value }})}>
                        {VOICES.map(v => <option key={v} value={v}>{v}</option>)}
                    </Select>
                    <button onClick={() => toast(`Playing demo for ${step4.voice}`)} className="mt-6 p-2 rounded-full bg-gray-700 hover:bg-[#FF6B00] transition-colors"><SpeakerIcon/></button>
                </div>
                <div className="flex space-x-2 w-full sm:w-auto">
                    {step4.status === 'loading' && <Button onClick={handlePause} variant="secondary">Tạm dừng</Button>}
                    {step4.status === 'paused' && <Button onClick={handleResume}>Tiếp tục</Button>}
                    {(step4.status === 'idle' || step4.status === 'completed' || step4.status === 'error') && <Button onClick={handleStartGeneration} disabled={!step2.script}>Tạo</Button>}
                    {(step4.status === 'loading' || step4.status === 'paused') && <Button onClick={handleStop} variant="danger">Kết thúc</Button>}
                </div>
            </div>

            {(step4.status !== 'idle' && step4.segments.length > 0) && (
                <div>
                     <ProgressBar progress={progress} />
                     <div className="mt-4 space-y-2 max-h-[22rem] overflow-y-auto pr-2">
                        {step4.segments.map(seg => (
                            <div key={seg.id} className="bg-gray-800/50 p-2 rounded-md flex justify-between items-center gap-3">
                                <div className="flex-shrink-0">
                                    {seg.status === 'done' && <StaticWaveform />}
                                    {seg.status === 'generating' && <PulseLoader />}
                                    {seg.status === 'pending' && <div className="w-12 text-center text-xs text-gray-500"> chờ </div>}
                                    {seg.status === 'error' && <div className="w-12 text-center"><ErrorIcon/></div>}
                                </div>
                                <p className="flex-grow text-sm text-gray-300">{seg.text}</p>
                                {seg.status === 'done' && seg.audioUrl && (
                                    <div className="flex items-center space-x-1 flex-shrink-0">
                                        <button onClick={() => playPauseAudio(seg)} className="p-2 rounded-full hover:bg-white/10 text-gray-400"><PlayPauseIcon isPlaying={playingSegment?.id === seg.id} /></button>
                                        <button onClick={toggleLoop} className={`p-2 rounded-full hover:bg-white/10 ${playingSegment?.id === seg.id && playingSegment?.audio.loop ? 'text-[#FF6B00]' : 'text-gray-400'}`}><LoopIcon/></button>
                                        <a href={seg.audioUrl} download={`segment_${seg.id + 1}.wav`} className="p-2 rounded-full hover:bg-white/10 text-gray-400"><DownloadIcon/></a>
                                    </div>
                                )}
                            </div>
                        ))}
                     </div>
                </div>
            )}
        </div>
    );
};

// --- Icons ---
const SpeakerIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M7 4a1 1 0 000 2h1v4a1 1 0 102 0V6h1a1 1 0 100-2H7zM3 15a2 2 0 104 0 2 2 0 00-4 0zM11 5a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1zM4 9a1 1 0 100 2h2a1 1 0 100-2H4zM13 9a1 1 0 100 2h2a1 1 0 100-2h-2z" /><path fillRule="evenodd" d="M5.05 3.636a1 1 0 011.414 0 8 8 0 0110.082 11.45l-1.415-1.414A6 6 0 006.464 5.05a1 1 0 010-1.414zM13.536 6.464a1 1 0 011.414 0 4 4 0 010 5.657l-1.414-1.414a2 2 0 000-2.828a1 1 0 010-1.415z" clipRule="evenodd" /></svg>;
const PlayPauseIcon: React.FC<{isPlaying: boolean}> = ({isPlaying}) => isPlaying 
    ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1zm6 0a1 1 0 00-1 1v2a1 1 0 102 0V9a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
    : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>;
const LoopIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;
const ErrorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;