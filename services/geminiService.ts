import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import type { AppState, Title } from '../types';
import { TOPICS } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const getAI = () => new GoogleGenAI({ apiKey: API_KEY });

// Using a single retry mechanism
const withRetry = async <T,>(fn: () => Promise<T>, retries = 5, delay = 1000): Promise<T> => {
    try {
        return await fn();
    } catch (error) {
        if (retries > 0) {
            console.warn(`API call failed. Retrying in ${delay}ms... (${retries} retries left)`);
            await new Promise(res => setTimeout(res, delay));
            return withRetry(fn, retries - 1, delay * 2);
        }
        console.error("API call failed after multiple retries:", error);
        throw error;
    }
};

export const generateTitles = async (step1State: AppState['step1']): Promise<Title[]> => {
    const ai = getAI();
    const { topic, sourceText, titleCount, language } = step1State;
    
    const prompt = `Based on the following text and topic, generate ${titleCount} compelling, trend-worthy YouTube titles in ${language}.
    
    Topic: ${topic}
    Source Text: """${sourceText}"""

    Follow these YouTube title formulas for maximum impact:
    - Curiosity + Problem + Unexpected Result
    - Specific Number + Benefit
    - Strong Warning
    - Thought-Provoking Question
    - Maximum 39 characters
    - Include strong SEO keywords.

    For each title, provide a "Trend Score" from 1 to 100 based on its potential virality.
    `;

    // FIX: Explicitly type the result and handle potentially undefined text property.
    const result: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    titles: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                text: { type: Type.STRING },
                                trendScore: { type: Type.NUMBER }
                            }
                        }
                    }
                }
            },
        },
    }));

    const text = result.text;
    if (!text) {
        throw new Error("API response did not contain text for titles.");
    }
    const jsonResponse = JSON.parse(text.trim());
    return jsonResponse.titles || [];
};


export const generateScript = async (state: AppState): Promise<string> => {
    const ai = getAI();
    const { step1, step2 } = state;
    const { topic, selectedTitle, language } = step1;
    const { partCount, wordsPerPart, mode } = step2;
    const topicDetails = TOPICS[topic];

    const prompt = `As a ${topicDetails.role}, write a YouTube script in ${language}.
    
    Title: "${selectedTitle}"
    Topic: ${topic}
    Total Parts: ${partCount}
    Words Per Part: Approximately ${wordsPerPart}
    Total Words: Approximately ${partCount * wordsPerPart}
    Mode: ${mode}

    Structure the entire script according to these rules:
    ${topicDetails.structure}

    IMPORTANT FORMATTING RULES:
    - Each part must start with a compelling part title.
    - Each part must have at least 3 paragraphs.
    - Ensure clear line breaks between paragraphs.
    - DO NOT use special characters.
    - DO NOT use labels like "Section 1", "Part 1", etc. Just write the content naturally following the structure.
    - The final output must be only the script text, without any preamble or explanation.
    `;

    // FIX: Explicitly type the result and handle potentially undefined text property.
    const result: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    }));
    return result.text || '';
};

export const generateSEO = async (script: string, title: string, topic: AppState['step1']['topic'], language: AppState['step1']['language']): Promise<Partial<AppState['step3']>> => {
    const ai = getAI();
    const prompt = `Based on the following YouTube script, title, and topic, generate SEO content in ${language}.
    
    Topic: ${topic}
    Title: "${title}"
    Script: """${script}"""

    Generate the following:
    1.  A standard SEO title (optimized for search).
    2.  An SEO description including a call-to-action (CTA).
    3.  A list of hashtags (main, secondary, broad).
    4.  A list of tags (main, secondary, broad).
    `;
    
    // FIX: Explicitly type the result and handle potentially undefined text property.
    const result: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    seoTitle: { type: Type.STRING },
                    description: { type: Type.STRING },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
            }
        }
    }));

    const text = result.text;
    if (!text) {
        throw new Error("API response did not contain text for SEO.");
    }
    const jsonResponse = JSON.parse(text.trim());
    return {
        title: jsonResponse.seoTitle,
        description: jsonResponse.description,
        hashtags: jsonResponse.hashtags,
        tags: jsonResponse.tags
    };
};


export const generateVoiceSegment = async (text: string, voice: string): Promise<string> => {
    const ai = getAI();
    // FIX: Add explicit type for the response to resolve property access error.
    const response: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say cheerfully: ${text}` }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voice },
                },
            },
        },
    }));

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("API did not return audio data.");
    }
    return base64Audio;
};


export const generateImagePromptsForSegments = async (segments: string[], style: string, language: string): Promise<string[]> => {
    const ai = getAI();
    // FIX: Explicitly type the result array.
    const prompts: GenerateContentResponse[] = await Promise.all(segments.map(segment => {
        const prompt = `Create a visually stunning image prompt for an AI image generator based on this script segment.
        Style: ${style}
        Language for prompt output: English
        Script Segment (${language}): "${segment}"

        Rules:
        - The prompt should vividly describe a single, coherent scene.
        - If the segment implies text, create a "text overlay" in the prompt with 10 words or less.
        - Avoid forbidden or sensitive words.
        - Output only the final prompt text, without any explanation.
        `;

        return withRetry(() => ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt }));
    }));

    // FIX: Handle potentially undefined text property.
    return prompts.map(p => p.text || '');
};


export const generateVideoPromptsForSegments = async (segments: string[], state: AppState['step6'], language: string): Promise<string[]> => {
    const ai = getAI();
    const { style, size, presets } = state;
    
    // FIX: Explicitly type the result array.
    const prompts: GenerateContentResponse[] = await Promise.all(segments.map(segment => {
        const prompt = `Create a detailed video prompt for Veo3 based on this script segment.
        Video Style: ${style}
        Aspect Ratio: ${size}
        Camera & Motion Presets: ${presets.join(', ')}
        Language for prompt output: English
        Script Segment (${language}): "${segment}"

        Rules:
        - Combine the script's meaning with the style and presets to create a dynamic scene description.
        - Optimize for Veo3 by being descriptive and evocative.
        - Output only the final prompt text.
        `;

        return withRetry(() => ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt }));
    }));

    // FIX: Handle potentially undefined text property.
    return prompts.map(p => p.text || '');
};


export const generateThumbnail = async (state: AppState): Promise<{
    imageUrl: string;
    ctrScore: number;
    refinementSuggestions: string[];
    generatedPrompt: string;
}> => {
    const ai = getAI();
    const { step1, step2, step7 } = state;

    const parts: any[] = [];
    
    if (step7.sourceImage) {
        const mimeType = step7.sourceImage.match(/data:(image\/\w+);base64,/)?.[1] || 'image/png';
        const base64Data = step7.sourceImage.split(',')[1];
        parts.push({
            inlineData: {
                mimeType,
                data: base64Data,
            },
        });
    }

    const model = 'gemini-2.5-flash-image';
    const config: any = {
        imageConfig: {
            aspectRatio: step7.size
        }
    };

    let styleInstruction = `Style: ${step7.style}`;
    if (step7.style === 'WHISK') {
        styleInstruction = 'Art Style: WHISK (vibrant, dynamic, hyper-realistic, high-energy, sharp focus, dramatic lighting).';
    }

    const textPrompt = `Generate a viral YouTube thumbnail image.
    
Title: "${step1.selectedTitle}"
Topic: ${step1.topic}
${styleInstruction}
Key content from script: "${step2.script.substring(0, 500)}..."

Instructions:
1.  ${step7.sourceImage ? 'Analyze the provided image and use its style, color, and composition as inspiration.' : 'Create a new image from scratch based on the title and script content.'}
2.  Create a composition that follows eye-tracking patterns, drawing attention to a central focal point.
3.  Overlay text on the image. The text should be a shortened, high-impact version of the title (max 10 words).
4.  The text must have extreme contrast against the background. Use thick fonts with outlines or shadows.
5.  ${step7.autoColorPop ? 'Automatically enhance colors to make them pop and grab attention.' : ''}
6.  ${step7.autoEnhanceCTR ? 'Apply high-CTR (Click-Through Rate) effects like glows or highlights around the text or main subject.' : ''}
7.  ${step7.watermark ? `Subtly place the watermark "${step7.watermark}" in a corner.` : ''}
8.  Optionally add relevant, non-distracting emojis or icons.

After generating the image, you MUST provide a JSON object in a separate text part with this exact structure, and nothing else: {"ctrScore": number from 1-100, "refinementSuggestions": ["suggestion 1 if score < 90", "suggestion 2"]}.
`;
    parts.push({ text: textPrompt });

    const response: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
        model: model,
        contents: { parts: parts },
        config: config
    }));

    if (!response.candidates || response.candidates.length === 0) {
        const feedback = response.promptFeedback;
        if (feedback?.blockReason) {
            throw new Error(`Image generation blocked. Reason: ${feedback.blockReason.message || 'Safety/Policy'}`);
        }
        throw new Error("Image generation failed, API returned no candidates.");
    }

    let imageUrl: string | null = null;
    let ctrScore: number = 75; // Default score
    let refinementSuggestions: string[] = [];

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
            const base64EncodeString: string = part.inlineData.data;
            imageUrl = `data:image/png;base64,${base64EncodeString}`;
        } else if (part.text) {
             try {
                // Try to find and parse JSON from the text part
                const jsonMatch = part.text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const parsed = JSON.parse(jsonMatch[0]);
                    if (parsed.ctrScore) {
                        ctrScore = parsed.ctrScore;
                    }
                    if (parsed.refinementSuggestions) {
                        refinementSuggestions = parsed.refinementSuggestions;
                    }
                }
            } catch (e) {
                console.warn("Could not parse CTR data from response text part:", part.text, e);
            }
        }
    }
    
    if (!imageUrl) {
        throw new Error("Image generation failed, no image data in response.");
    }

    return { imageUrl, ctrScore, refinementSuggestions, generatedPrompt: textPrompt };
};