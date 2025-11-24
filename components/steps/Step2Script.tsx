import React, { useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { Button, Select } from '../ui';
import * as geminiService from '../../services/geminiService';
import { toast } from '../Toast';
import { TOPICS } from '../../constants';

export const Step2Script: React.FC = () => {
    const { state, dispatch } = useApp();
    const { step1, step2 } = state;

    const handleGenerateScript = useCallback(async () => {
        dispatch({ type: 'UPDATE_STEP_2', payload: { status: 'loading' } });
        toast("Đang tạo nội dung kịch bản...", 'info');

        try {
            const script = await geminiService.generateScript(state);
            dispatch({ type: 'UPDATE_STEP_2', payload: { script, status: 'completed' } });
            toast("Tạo kịch bản thành công!", 'success');

            // Auto-trigger SEO generation
            toast("Đang tạo SEO...", 'info');
            dispatch({ type: 'UPDATE_STEP_3', payload: { status: 'loading' } });
            const seoData = await geminiService.generateSEO(script, step1.selectedTitle || '', step1.topic, step1.language);
            dispatch({ type: 'UPDATE_STEP_3', payload: { ...seoData, status: 'completed' } });
            toast("SEO hoàn tất!", 'success');

        } catch (error) {
             const errorMessage = error instanceof Error ? error.message : "Lỗi không xác định";
            dispatch({ type: 'UPDATE_STEP_2', payload: { status: 'error' } });
            dispatch({ type: 'UPDATE_STEP_3', payload: { status: 'error' } });
            dispatch({ type: 'ADD_ERROR', payload: `Step 2: ${errorMessage}` });
            toast(`Lỗi khi tạo kịch bản: ${errorMessage}`, 'error');
        }
    }, [state, dispatch, step1.selectedTitle, step1.topic, step1.language]);
    
    return (
        <div className="space-y-6">
            <div className="bg-[#1A1A1A] border border-gray-700 rounded-md p-3">
                <p className="text-sm text-gray-400">Tiêu đề đã chọn:</p>
                <p className="font-bold text-white">{step1.selectedTitle || 'Chưa có tiêu đề nào được chọn.'}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select label="Tổng số phần" value={step2.partCount} onChange={e => dispatch({type: 'UPDATE_STEP_2', payload: {partCount: +e.target.value}})}>
                    {[3, 4, 5, 6, 7, 8, 9, 10].map(n => <option key={n} value={n}>{n}</option>)}
                </Select>
                <Select label="Số từ mỗi phần" value={step2.wordsPerPart} onChange={e => dispatch({type: 'UPDATE_STEP_2', payload: {wordsPerPart: +e.target.value}})}>
                    {[300, 400, 500, 600, 700, 800, 900, 1000].map(n => <option key={n} value={n}>{n}</option>)}
                </Select>
                 <Select label="Chế độ" value={step2.mode} onChange={e => dispatch({type: 'UPDATE_STEP_2', payload: {mode: e.target.value as any}})}>
                    <option value="expand">Mở rộng</option>
                    <option value="deep">Chuyên sâu</option>
                </Select>
            </div>
            <Button onClick={handleGenerateScript} isLoading={step2.status === 'loading'} disabled={!step1.selectedTitle}>
                TẠO NỘI DUNG
            </Button>

            {step2.script && (
                <div>
                    <h3 className="font-bold text-lg mb-2">Kết quả kịch bản:</h3>
                    <textarea
                        readOnly
                        value={step2.script}
                        className="w-full h-96 bg-gray-900/50 border border-gray-700 rounded-md p-4 whitespace-pre-wrap text-gray-300"
                    />
                </div>
            )}
        </div>
    );
};