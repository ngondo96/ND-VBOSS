import React from 'react';
import { useApp } from '../context/AppContext';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-gray-800/50 p-4 rounded-lg flex items-center space-x-4">
        <div className="bg-[#FF6B00]/20 text-[#FF6B00] p-2 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className="text-xl font-bold text-white">{value}</p>
        </div>
    </div>
);

export const Dashboard: React.FC = () => {
    const { state } = useApp();

    const totalWords = state.step2.script.split(/\s+/).filter(Boolean).length;
    const totalVoiceSegments = state.step4.segments.filter(s => s.status === 'done').length;
    const totalImagePrompts = state.step5.prompts.filter(p => p.status === 'done').length;
    const totalVideoPrompts = state.step6.prompts.filter(p => p.status === 'done').length;
    const totalPrompts = totalImagePrompts + totalVideoPrompts;
    
    const syncStatus = state.step3.status === 'completed' ? 'Đã đồng bộ' : 'Đang chờ';
    
    const formatTime = (seconds: number) => {
        if (seconds < 0) seconds = 0;
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        if (minutes > 0) {
            return `${minutes}m ${remainingSeconds}s`;
        }
        return `${remainingSeconds}s`;
    };

    return (
        <div className="sticky top-24 space-y-6 bg-[#1A1A1A]/50 backdrop-blur-md border border-gray-800 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white border-b border-gray-700 pb-3">Dashboard Thống Kê</h3>
            <div className="grid grid-cols-2 gap-4">
                <StatCard title="Thời gian xử lý" value={formatTime(state.processingTime)} icon={<ClockIcon />} />
                <StatCard title="Tổng số từ đã tạo" value={totalWords} icon={<DocumentTextIcon />} />
                <StatCard title="Số Voice đã sinh" value={totalVoiceSegments} icon={<MicrophoneIcon />} />
                <StatCard title="Số Promt Ảnh/Video" value={totalPrompts} icon={<CollectionIcon />} />
                <StatCard title="Trạng thái đồng bộ" value={syncStatus} icon={<SyncIcon />} />
                <StatCard title="CTR Thumbnail" value={state.step7.ctrScore ? `${state.step7.ctrScore}%` : 'N/A'} icon={<ChartBarIcon />} />
            </div>
        </div>
    );
};

// Icons
const CollectionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2H5a2 2 0 00-2 2v2m14 0h-2m-2 0h-4m-2 0H5" /></svg>;
const DocumentTextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const SyncIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" /></svg>;
const ChartBarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const MicrophoneIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>;