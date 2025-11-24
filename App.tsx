import React, { useState, useMemo, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Step1Topic } from './components/steps/Step1Topic';
import { Step2Script } from './components/steps/Step2Script';
import { Step3SEO } from './components/steps/Step3SEO';
import { Step4Voice } from './components/steps/Step4Voice';
import { Step5ImagePrompt } from './components/steps/Step5ImagePrompt';
import { Step6VideoPrompt } from './components/steps/Step6VideoPrompt';
import { Step7Thumbnail } from './components/steps/Step7Thumbnail';
import { Step8Download } from './components/steps/Step8Download';
import { ToastContainer } from './components/Toast';
import type { Step } from './types';
import { AccordionItem } from './components/AccordionItem';

const MainLayout: React.FC = () => {
    const { state } = useApp();
    const [openStep, setOpenStep] = useState<Step | null>(() => {
        const savedStep = localStorage.getItem('nd-vboss-open-step');
        return savedStep ? (parseInt(savedStep, 10) as Step) : 1;
    });

    const toggleStep = useCallback((step: Step) => {
        setOpenStep(prev => {
            const newStep = prev === step ? null : step;
            if (newStep) {
                localStorage.setItem('nd-vboss-open-step', String(newStep));
            } else {
                localStorage.removeItem('nd-vboss-open-step');
            }
            return newStep;
        });
    }, []);

    const handleTitleSelected = useCallback(() => {
        const stepToOpen: Step = 2;
        setOpenStep(stepToOpen);
        localStorage.setItem('nd-vboss-open-step', String(stepToOpen));
    }, []);

    const isStepComplete = useCallback((step: Step): boolean => {
        switch (step) {
            case 1: return !!state.step1.selectedTitle;
            case 2: return !!state.step2.script;
            case 3: return !!state.step3.title && !!state.step3.description;
            case 4: return state.step4.segments.length > 0 && state.step4.status === 'completed';
            case 5: return state.step5.prompts.length > 0 && state.step5.status === 'completed';
            case 6: return state.step6.prompts.length > 0 && state.step6.status === 'completed';
            case 7: return !!state.step7.imageUrl;
            case 8: return false; 
            default: return false;
        }
    }, [state]);
    
    const isStepUnlocked = useCallback((step: Step): boolean => {
        return true;
    }, []);

    const stepComponents = useMemo(() => [
        { id: 1, title: "CHỦ ĐỀ & TIÊU ĐỀ", component: <Step1Topic onTitleSelect={handleTitleSelected} /> },
        { id: 2, title: "NỘI DUNG KỊCH BẢN", component: <Step2Script /> },
        { id: 3, title: "SEO", component: <Step3SEO /> },
        { id: 4, title: "VOICE", component: <Step4Voice /> },
        { id: 5, title: "PROMPT ẢNH", component: <Step5ImagePrompt /> },
        { id: 6, title: "PROMPT VIDEO", component: <Step6VideoPrompt /> },
        { id: 7, title: "THUMBNAIL", component: <Step7Thumbnail /> },
        { id: 8, title: "TẢI VỀ", component: <Step8Download /> },
    ], [handleTitleSelected]);

    const completedStepsCount = useMemo(() => stepComponents.filter(s => isStepComplete(s.id as Step)).length, [stepComponents, isStepComplete]);

    return (
        <div className="min-h-screen bg-[#0D0D0D] text-gray-200 antialiased selection:bg-[#FF6B00] selection:text-white">
            <Header progress={`${completedStepsCount}/${stepComponents.length}`} />
            <main className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="space-y-4">
                        {stepComponents.map(({ id, title, component }) => (
                            <AccordionItem
                                key={id}
                                step={id as Step}
                                title={title}
                                isOpen={openStep === id}
                                onToggle={() => toggleStep(id as Step)}
                                isComplete={isStepComplete(id as Step)}
                                isUnlocked={isStepUnlocked(id as Step)}
                            >
                                {component}
                            </AccordionItem>
                        ))}
                    </div>
                </div>
                <div className="lg:col-span-1">
                    <Dashboard />
                </div>
            </main>
            <ToastContainer />
        </div>
    );
};


const App: React.FC = () => {
    return (
        <AppProvider>
            <MainLayout />
        </AppProvider>
    );
};

export default App;