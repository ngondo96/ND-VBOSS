import React, { useCallback, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Button, Select, ProgressBar } from '../ui';
import { THUMBNAIL_STYLES } from '../../constants';
import * as geminiService from '../../services/geminiService';
import { toast } from '../Toast';

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
};

export const Step7Thumbnail: React.FC = () => {
    const { state, dispatch } = useApp();
    const { step1, step7 } = state;
    const [previewMobile, setPreviewMobile] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const base64 = await fileToBase64(file);
            dispatch({ type: 'UPDATE_STEP_7', payload: { sourceImage: base64 } });
        }
    };
    
    const handleGenerate = useCallback(async () => {
        dispatch({ type: 'UPDATE_STEP_7', payload: { status: 'loading', imageUrl: null, ctrScore: null, refinementSuggestions: null, generatedPrompt: null } });
        toast("Đang tối ưu CTR và tạo ảnh...", 'info');
        try {
            const result = await geminiService.generateThumbnail(state);
            dispatch({ type: 'UPDATE_STEP_7', payload: { ...result, status: 'completed' } });
            toast(`Thumbnail đã tạo xong! CTR tối ưu: ${result.ctrScore}%`, 'success');
        } catch(error) {
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            dispatch({ type: 'UPDATE_STEP_7', payload: { status: 'error' } });
            dispatch({ type: 'ADD_ERROR', payload: `Step 7: ${errorMessage}`});
            toast(`Lỗi khi tạo thumbnail: ${errorMessage}`, 'error');
        }
    }, [state, dispatch]);
    
    const progress = step7.status === 'loading' ? 50 : (step7.imageUrl ? 100 : 0);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                    <label className="block w-full cursor-pointer bg-[#1A1A1A] border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-[#FF6B00]">
                        <span className="text-gray-400">{step7.sourceImage ? 'Ảnh đã được tải lên' : 'Upload ảnh mẫu (tuỳ chọn)'}</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                    </label>
                    {step7.sourceImage && <img src={step7.sourceImage} alt="Preview" className="w-full rounded-lg" />}
                </div>
                <div className="space-y-4">
                    <Select label="Phong cách" value={step7.style} onChange={e => dispatch({type: 'UPDATE_STEP_7', payload: { style: e.target.value }})}>
                        {THUMBNAIL_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                    </Select>
                    <Select label="Kích thước" value={step7.size} onChange={e => dispatch({type: 'UPDATE_STEP_7', payload: { size: e.target.value as any }})}>
                         <option value="16:9">16:9 (YouTube)</option>
                         <option value="1:1">1:1 (Square)</option>
                         <option value="9:16">9:16 (Story)</option>
                    </Select>
                    <div>
                         <label className="block text-sm font-medium text-gray-400 mb-1">Watermark</label>
                         <input type="text" value={step7.watermark} onChange={e => dispatch({type: 'UPDATE_STEP_7', payload: { watermark: e.target.value }})} className="w-full bg-[#1A1A1A] border border-gray-700 rounded-md p-2 text-white focus:ring-2 focus:ring-[#FF6B00]"/>
                    </div>
                    <div className="flex items-center space-x-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" checked={step7.autoEnhanceCTR} onChange={e => dispatch({type: 'UPDATE_STEP_7', payload: { autoEnhanceCTR: e.target.checked }})} className="form-checkbox h-5 w-5 text-[#FF6B00] bg-gray-800 border-gray-600 rounded focus:ring-[#FF6B00]"/>
                            <span className="text-gray-300">Auto-Enhance CTR</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" checked={step7.autoColorPop} onChange={e => dispatch({type: 'UPDATE_STEP_7', payload: { autoColorPop: e.target.checked }})} className="form-checkbox h-5 w-5 text-[#FF6B00] bg-gray-800 border-gray-600 rounded focus:ring-[#FF6B00]"/>
                            <span className="text-gray-300">Auto Color Pop</span>
                        </label>
                    </div>
                </div>
            </div>

            <Button onClick={handleGenerate} isLoading={step7.status === 'loading'} disabled={!step1.selectedTitle}>
                 {step7.imageUrl ? 'TẠO LẠI ẢNH' : 'TẠO ẢNH'}
            </Button>

            {step7.status === 'loading' && (
                <div>
                    <p className="text-center text-[#FF6B00] mb-2">Đang tối ưu CTR...</p>
                    <ProgressBar progress={progress} />
                </div>
            )}

            {step7.imageUrl && (
                 <div className="mt-6 space-y-6">
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-lg">Kết quả Thumbnail:</h3>
                             <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" checked={previewMobile} onChange={() => setPreviewMobile(!previewMobile)} className="form-checkbox h-5 w-5 text-[#FF6B00] bg-gray-800 border-gray-600 rounded focus:ring-[#FF6B00]"/>
                                <span className="text-gray-300">Preview Mobile</span>
                            </label>
                        </div>
                        <div className={`mx-auto transition-all duration-300 ${previewMobile ? 'w-[180px] sm:w-[240px]' : 'w-full'}`}>
                            <img src={step7.imageUrl} alt="Generated Thumbnail" className="w-full rounded-lg shadow-lg border-2 border-gray-700" />
                        </div>
                    </div>
                    
                    {step7.ctrScore && (
                        <div className="text-center bg-gray-800/50 p-4 rounded-lg border border-gray-700">
                            <p className="text-sm text-gray-400">DỰ ĐOÁN CTR SCORE</p>
                            <p className="font-bold text-4xl text-[#FF6B00]">{step7.ctrScore}<span className="text-2xl">%</span></p>
                            {step7.ctrScore < 90 && step7.refinementSuggestions && step7.refinementSuggestions.length > 0 && (
                                <div className="mt-4 text-left space-y-2">
                                    <p className="font-semibold text-white">Gợi ý cải thiện:</p>
                                    <ul className="list-disc list-inside text-gray-300 text-sm">
                                        {step7.refinementSuggestions.map((suggestion, index) => (
                                            <li key={index}>{suggestion}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};