import React, { useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { Button, Select } from '../ui';
import { LANGUAGES, TOPICS } from '../../constants';
import * as geminiService from '../../services/geminiService';
import { toast } from '../Toast';
import type { Title } from '../../types';

interface Step1TopicProps {
    onTitleSelect: () => void;
}

export const Step1Topic: React.FC<Step1TopicProps> = ({ onTitleSelect }) => {
    const { state, dispatch } = useApp();
    const { step1 } = state;

    const handleGenerateTitles = useCallback(async () => {
        if (!step1.sourceText) {
            toast("Vui lòng nhập nội dung hoặc ý tưởng.", 'error');
            return;
        }
        dispatch({ type: 'UPDATE_STEP_1', payload: { status: 'loading' } });
        toast("Đang phân tích xu hướng và tạo tiêu đề...", 'info');
        try {
            const titles: Title[] = await geminiService.generateTitles(step1);
            dispatch({ type: 'UPDATE_STEP_1', payload: { titles, status: 'completed' } });
            toast("Tạo tiêu đề thành công!", 'success');
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Lỗi không xác định";
            dispatch({ type: 'UPDATE_STEP_1', payload: { status: 'error' } });
            dispatch({ type: 'ADD_ERROR', payload: `Step 1: ${errorMessage}` });
            toast(`Lỗi khi tạo tiêu đề: ${errorMessage}`, 'error');
        }
    }, [step1, dispatch]);

    const handleSelectTitle = (titleText: string) => {
        dispatch({ type: 'UPDATE_STEP_1', payload: { selectedTitle: titleText } });
        toast("Tiêu đề đã được đồng bộ.", 'success');
        onTitleSelect();
    };
    
    return (
        <div className="space-y-6">
            <textarea
                className="w-full h-32 bg-[#1A1A1A] border border-gray-700 rounded-md p-3 text-white focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] transition"
                placeholder="Nhập ý tưởng, chủ đề, hoặc dán một đoạn văn bản vào đây..."
                value={step1.sourceText}
                onChange={(e) => dispatch({ type: 'UPDATE_STEP_1', payload: { sourceText: e.target.value } })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Select label="Ngôn ngữ" value={step1.language} onChange={(e) => dispatch({ type: 'UPDATE_STEP_1', payload: { language: e.target.value as any } })}>
                    {LANGUAGES.map(lang => <option key={lang.value} value={lang.value}>{lang.label}</option>)}
                </Select>
                <Select label="Chủ đề" value={step1.topic} onChange={(e) => dispatch({ type: 'UPDATE_STEP_1', payload: { topic: e.target.value as any } })}>
                    {Object.keys(TOPICS).map(topic => <option key={topic} value={topic}>{topic}</option>)}
                </Select>
                <Select label="Số lượng tiêu đề" value={step1.titleCount} onChange={(e) => dispatch({ type: 'UPDATE_STEP_1', payload: { titleCount: parseInt(e.target.value) } })}>
                    {[3, 5, 7, 10].map(num => <option key={num} value={num}>{num}</option>)}
                </Select>
            </div>
            <Button onClick={handleGenerateTitles} isLoading={step1.status === 'loading'}>
                TẠO TIÊU ĐỀ
            </Button>
            {step1.titles.length > 0 && (
                <div className="space-y-3">
                    <h3 className="font-bold text-lg">Kết quả:</h3>
                    {step1.titles.map((title, index) => (
                        <div
                            key={index}
                            onClick={() => handleSelectTitle(title.text)}
                            className={`p-4 rounded-lg cursor-pointer transition-all duration-300 border-2 ${step1.selectedTitle === title.text ? 'bg-[#FF6B00]/20 border-[#FF6B00]' : 'bg-gray-800/50 border-gray-700 hover:border-orange-500'}`}
                        >
                            <div className="flex justify-between items-center">
                                <p className="font-semibold">{title.text}</p>
                                <span className="text-sm font-bold text-[#FF6B00] bg-[#FF6B00]/10 px-2 py-1 rounded-full">
                                    {title.trendScore}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};