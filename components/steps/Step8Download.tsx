import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Button } from '../ui';
import { toast } from '../Toast';

export const Step8Download: React.FC = () => {
    const { state, dispatch } = useApp();
    const [isLoading, setIsLoading] = useState(false);

    const handleDownload = async () => {
        if (!(window as any).JSZip) {
            toast("Lỗi: Thư viện nén file (JSZip) chưa tải xong. Vui lòng kiểm tra kết nối mạng và thử lại.", "error");
            return;
        }
        setIsLoading(true);
        toast("Đang chuẩn bị tệp .zip, vui lòng đợi...", "info");

        try {
            const zip = new (window as any).JSZip();
            const safeTitle = (state.step1.selectedTitle || 'project').replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const rootFolder = zip.folder(safeTitle);
            
            if (!rootFolder) {
                throw new Error("Could not create zip folder.");
            }

            // 1. Add individual text files
            if (state.step1.selectedTitle) {
                rootFolder.file("title.txt", state.step1.selectedTitle);
            }
            if (state.step2.script) {
                rootFolder.file("script.txt", state.step2.script);
            }
            const imagePromptsText = state.step5.prompts.filter(p => p.status === 'done').map(p => p.prompt).join('\n\n---\n\n');
            if (imagePromptsText) {
                rootFolder.file("image_prompts.txt", imagePromptsText);
            }
            const videoPromptsText = state.step6.prompts.filter(p => p.status === 'done').map(p => p.prompt).join('\n\n---\n\n');
            if (videoPromptsText) {
                rootFolder.file("video_prompts.txt", videoPromptsText);
            }

            // 2. Add thumbnail image
            if (state.step7.imageUrl) {
                const base64Data = state.step7.imageUrl.split(',')[1];
                const topic = state.step1.topic.replace(/[^a-z0-9]/gi, '_').toLowerCase();
                const title = (state.step1.selectedTitle || 'thumbnail').replace(/[^a-z0-9]/gi, '_').toLowerCase();
                const filename = `${topic}-${title}-thumb.jpg`;
                rootFolder.file(filename, base64Data, { base64: true });
            }

            // 3. Add audio files
            const audioFolder = rootFolder.folder("audio");
            if (audioFolder) {
                 state.step4.segments.forEach(segment => {
                    if (segment.status === 'done' && segment.audioWavBase64) {
                        const base64Data = segment.audioWavBase64.split(',')[1];
                        const fileName = `segment_${String(segment.id + 1).padStart(2, '0')}.wav`;
                        audioFolder.file(fileName, base64Data, { base64: true });
                    }
                });
            }

            // 4. Generate and trigger download
            const content = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(content);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${safeTitle}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
            
            toast("Đã tải xuống thành công!", 'success');

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Download failed";
            toast(`Lỗi khi tạo tệp .zip: ${errorMessage}`, 'error');
            dispatch({type: 'ADD_ERROR', payload: `Download failed: ${errorMessage}`});
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="text-center p-4">
            <h3 className="text-2xl font-bold text-white mb-2">Hoàn tất!</h3>
            <p className="text-gray-400 mb-8">Tất cả các bước đã hoàn thành. Nhấp vào nút bên dưới để tải xuống toàn bộ các tệp đã tạo thành công.</p>
            
            <Button onClick={handleDownload} isLoading={isLoading} className="max-w-xs mx-auto">
                TẢI TẤT CẢ (.zip)
            </Button>
        </div>
    );
};
