// Application state
class AppState {
    constructor() {
        this.templateData = null;
        this.currentStep = 0;
        this.generatedPresentation = null;
    }

    reset() {
        this.templateData = null;
        this.currentStep = 0;
        this.generatedPresentation = null;
    }
}

const appState = new AppState();

// Sample data
const SAMPLE_DATA = {
    text: `Our company achieved remarkable growth this quarter with revenue increasing 45% year-over-year to $2.3M. Key drivers included successful launch of our new product line, expansion into three new markets, and 60% improvement in customer retention rates.

Market Analysis:
The market opportunity remains substantial with total addressable market estimated at $50B globally. Our competitive position has strengthened significantly with our proprietary technology providing 3x performance improvement over nearest competitor.

Team Updates:
We expanded our team by 25% this quarter, hiring key talent in engineering, sales, and operations. Employee satisfaction scores increased to 4.7/5.0, reflecting our strong company culture.

Financial Highlights:
- Revenue: $2.3M (+45% YoY)
- Gross Margin: 78% (+5% QoQ)
- Customer Acquisition Cost: $150 (-25% YoY)
- Monthly Recurring Revenue: $850K (+55% YoY)

Looking Forward:
Next quarter we plan to launch in two additional markets, introduce premium tier pricing, and release major product updates based on customer feedback.`,
    
    guidanceExamples: [
        "turn into investor pitch deck",
        "make it educational presentation", 
        "create executive summary format",
        "focus on data and metrics",
        "structure as quarterly business review"
    ]
};

// LLM Provider configurations
const LLM_PROVIDERS = {
    openai: {
        name: 'OpenAI GPT-4',
        apiUrl: 'https://api.openai.com/v1/chat/completions',
        requiresCors: false
    },
    anthropic: {
        name: 'Anthropic Claude',
        apiUrl: 'https://api.anthropic.com/v1/messages',
        requiresCors: true
    },
    gemini: {
        name: 'Google Gemini',
        apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
        requiresCors: false
    }
};

// DOM Elements
let elements = {};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeElements();
    setupEventListeners();
    setupFileUpload();
});

function initializeElements() {
    elements = {
        // Form elements
        presentationForm: document.getElementById('presentationForm'),
        inputText: document.getElementById('inputText'),
        guidance: document.getElementById('guidance'),
        llmProvider: document.getElementById('llmProvider'),
        apiKey: document.getElementById('apiKey'),
        templateFile: document.getElementById('templateFile'),
        
        // Buttons
        loadSampleBtn: document.getElementById('loadSampleBtn'),
        toggleApiKey: document.getElementById('toggleApiKey'),
        generateBtn: document.getElementById('generateBtn'),
        downloadBtn: document.getElementById('downloadBtn'),
        generateAnotherBtn: document.getElementById('generateAnotherBtn'),
        retryBtn: document.getElementById('retryBtn'),
        
        // Sections
        progressSection: document.getElementById('progressSection'),
        resultsSection: document.getElementById('resultsSection'),
        errorSection: document.getElementById('errorSection'),
        
        // Progress elements
        progressFill: document.getElementById('progressFill'),
        step1: document.getElementById('step1'),
        step2: document.getElementById('step2'),
        step3: document.getElementById('step3'),
        
        // Results elements
        slideCount: document.getElementById('slideCount'),
        fileSize: document.getElementById('fileSize'),
        errorMessage: document.getElementById('errorMessage'),
        
        // File upload elements
        fileUploadArea: document.getElementById('fileUploadArea'),
        fileInfo: document.getElementById('fileInfo')
    };
}

function setupEventListeners() {
    // Form submission
    elements.presentationForm.addEventListener('submit', handleFormSubmit);
    
    // Sample content button
    elements.loadSampleBtn.addEventListener('click', loadSampleContent);
    
    // API key toggle
    elements.toggleApiKey.addEventListener('click', toggleApiKeyVisibility);
    
    // Action buttons
    elements.downloadBtn.addEventListener('click', downloadPresentation);
    elements.generateAnotherBtn.addEventListener('click', resetForm);
    elements.retryBtn.addEventListener('click', hideError);
    
    // File input change
    elements.templateFile.addEventListener('change', handleFileSelect);
}

function setupFileUpload() {
    const fileUploadArea = elements.fileUploadArea;
    
    // Drag and drop events
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, preventDefaults, false);
    });
    
    ['dragenter', 'dragover'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        fileUploadArea.addEventListener(eventName, unhighlight, false);
    });
    
    fileUploadArea.addEventListener('drop', handleDrop, false);
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight() {
        fileUploadArea.classList.add('dragover');
    }
    
    function unhighlight() {
        fileUploadArea.classList.remove('dragover');
    }
    
    function handleDrop(e) {
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            elements.templateFile.files = files;
            handleFileSelect();
        }
    }
}

function loadSampleContent() {
    elements.inputText.value = SAMPLE_DATA.text;
    
    // Randomly select a guidance example
    const randomGuidance = SAMPLE_DATA.guidanceExamples[
        Math.floor(Math.random() * SAMPLE_DATA.guidanceExamples.length)
    ];
    elements.guidance.value = randomGuidance;
}

function toggleApiKeyVisibility() {
    const apiKeyInput = elements.apiKey;
    const toggleIcon = elements.toggleApiKey.querySelector('.toggle-icon');
    
    if (apiKeyInput.type === 'password') {
        apiKeyInput.type = 'text';
        toggleIcon.textContent = '🙈';
    } else {
        apiKeyInput.type = 'password';
        toggleIcon.textContent = '👁️';
    }
}

function handleFileSelect() {
    const file = elements.templateFile.files[0];
    const fileInfo = elements.fileInfo;
    
    if (file) {
        const fileSize = formatFileSize(file.size);
        fileInfo.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <span style="color: var(--color-success);">✅</span>
                <span><strong>${file.name}</strong> (${fileSize})</span>
            </div>
        `;
        fileInfo.classList.remove('hidden');
    } else {
        fileInfo.classList.add('hidden');
    }
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Reset state
    appState.reset();
    
    // Show progress
    showProgress();
    
    try {
        // Step 1: Analyze template
        updateProgress(1, 'Analyzing template...');
        await analyzeTemplate();
        
        // Step 2: Process content with AI
        updateProgress(2, 'Processing content with AI...');
        const slideData = await processContentWithAI();
        
        // Step 3: Generate presentation
        updateProgress(3, 'Generating presentation...');
        await generatePresentation(slideData);
        
        // Show results
        showResults();
        
    } catch (error) {
        console.error('Generation error:', error);
        showError(error.message || 'An unexpected error occurred. Please try again.');
    }
}

function validateForm() {
    const requiredFields = [
        { element: elements.inputText, message: 'Please enter some text content.' },
        { element: elements.llmProvider, message: 'Please select an AI provider.' },
        { element: elements.apiKey, message: 'Please enter your API key.' },
        { element: elements.templateFile, message: 'Please upload a PowerPoint template.' }
    ];
    
    for (const field of requiredFields) {
        if (!field.element.value.trim()) {
            showError(field.message);
            return false;
        }
    }
    
    // Validate file type
    const file = elements.templateFile.files[0];
    if (file && !file.name.toLowerCase().match(/\.(pptx|potx)$/)) {
        showError('Please upload a valid PowerPoint file (.pptx or .potx).');
        return false;
    }
    
    // Validate file size (10MB limit)
    if (file && file.size > 10 * 1024 * 1024) {
        showError('File size must be less than 10MB.');
        return false;
    }
    
    return true;
}

function showProgress() {
    elements.progressSection.classList.remove('hidden');
    elements.resultsSection.classList.add('hidden');
    elements.errorSection.classList.add('hidden');
    elements.generateBtn.disabled = true;
    elements.generateBtn.classList.add('loading');
    elements.generateBtn.querySelector('.btn-spinner').classList.remove('hidden');
}

function updateProgress(step, message) {
    appState.currentStep = step;
    
    // Update progress bar
    const progress = (step / 3) * 100;
    elements.progressFill.style.width = `${progress}%`;
    
    // Update step states
    [elements.step1, elements.step2, elements.step3].forEach((stepEl, index) => {
        stepEl.classList.remove('active', 'completed');
        if (index + 1 < step) {
            stepEl.classList.add('completed');
        } else if (index + 1 === step) {
            stepEl.classList.add('active');
        }
    });
    
    // Update current step message
    const currentStepEl = document.getElementById(`step${step}`);
    if (currentStepEl) {
        currentStepEl.querySelector('span').textContent = message;
    }
}

async function analyzeTemplate() {
    const file = elements.templateFile.files[0];
    
    try {
        const arrayBuffer = await file.arrayBuffer();
        const zip = await JSZip.loadAsync(arrayBuffer);
        
        // Extract template data
        const templateData = {
            colors: await extractColors(zip),
            layouts: await extractLayouts(zip),
            images: await extractImages(zip),
            fonts: await extractFonts(zip)
        };
        
        appState.templateData = templateData;
        
    } catch (error) {
        throw new Error('Failed to analyze PowerPoint template. Please ensure the file is not corrupted.');
    }
}

async function extractColors(zip) {
    try {
        // Try to extract theme colors
        const themeFile = zip.file('ppt/theme/theme1.xml');
        if (themeFile) {
            const themeXml = await themeFile.async('string');
            // Basic color extraction - in a full implementation, you'd parse the XML properly
            return {
                primary: '#1F4E79',
                secondary: '#70AD47',
                accent: '#FFC000',
                text: '#000000',
                background: '#FFFFFF'
            };
        }
    } catch (error) {
        console.warn('Could not extract theme colors:', error);
    }
    
    // Default colors
    return {
        primary: '#1F4E79',
        secondary: '#70AD47', 
        accent: '#FFC000',
        text: '#000000',
        background: '#FFFFFF'
    };
}

async function extractLayouts(zip) {
    try {
        const layouts = [];
        // Extract layout information from slideLayouts
        const layoutFiles = Object.keys(zip.files).filter(name => 
            name.startsWith('ppt/slideLayouts/') && name.endsWith('.xml')
        );
        
        for (const layoutFile of layoutFiles.slice(0, 3)) { // Limit to 3 layouts
            layouts.push({
                name: layoutFile.split('/').pop(),
                type: 'content' // Simplified - would parse actual layout type
            });
        }
        
        return layouts.length > 0 ? layouts : [
            { name: 'title', type: 'title' },
            { name: 'content', type: 'content' },
            { name: 'section', type: 'section' }
        ];
    } catch (error) {
        console.warn('Could not extract layouts:', error);
        return [
            { name: 'title', type: 'title' },
            { name: 'content', type: 'content' },
            { name: 'section', type: 'section' }
        ];
    }
}

async function extractImages(zip) {
    try {
        const images = [];
        const imageFiles = Object.keys(zip.files).filter(name => 
            name.startsWith('ppt/media/') && 
            /\.(jpg|jpeg|png|gif)$/i.test(name)
        );
        
        for (const imagePath of imageFiles.slice(0, 5)) { // Limit to 5 images
            const imageFile = zip.file(imagePath);
            if (imageFile) {
                const blob = await imageFile.async('blob');
                const dataUrl = await blobToDataUrl(blob);
                images.push({
                    name: imagePath.split('/').pop(),
                    dataUrl: dataUrl
                });
            }
        }
        
        return images;
    } catch (error) {
        console.warn('Could not extract images:', error);
        return [];
    }
}

function blobToDataUrl(blob) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
    });
}

async function extractFonts(zip) {
    // Simplified font extraction - would parse theme fonts in full implementation
    return {
        heading: 'Calibri',
        body: 'Calibri'
    };
}

async function processContentWithAI() {
    const provider = elements.llmProvider.value;
    const apiKey = elements.apiKey.value;
    const content = elements.inputText.value;
    const guidance = elements.guidance.value;
    
    const prompt = createPrompt(content, guidance);
    
    switch (provider) {
        case 'openai':
            return await callOpenAI(apiKey, prompt);
        case 'anthropic':
            return await callAnthropic(apiKey, prompt);
        case 'gemini':
            return await callGemini(apiKey, prompt);
        default:
            throw new Error('Invalid AI provider selected.');
    }
}

function createPrompt(content, guidance) {
    const guidanceText = guidance ? `Guidance: ${guidance}` : '';
    
    return `Please analyze the following content and structure it into a professional PowerPoint presentation. Break it down into logical slides with clear titles and concise bullet points. Each slide should focus on one main topic or concept.

${guidanceText}

Content to structure:
${content}

Please respond with a JSON structure containing an array of slides, where each slide has:
- title: Clear, engaging slide title
- content: Array of bullet points or key information
- layout: Suggested layout type (title, content, comparison, etc.)
- notes: Speaker notes or additional context

Aim for 5-12 slides depending on content length and complexity. Respond with valid JSON only.`;
}

async function callOpenAI(apiKey, prompt) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'gpt-4',
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.7,
            max_tokens: 2000
        })
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || 'OpenAI API request failed');
    }
    
    const data = await response.json();
    const content = data.choices[0].message.content;
    
    return parseAIResponse(content);
}

async function callAnthropic(apiKey, prompt) {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
            'x-api-key': apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01',
            'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
            model: 'claude-3-sonnet-20240229',
            max_tokens: 2000,
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ]
        })
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || 'Anthropic API request failed');
    }
    
    const data = await response.json();
    const content = data.content[0].text;
    
    return parseAIResponse(content);
}

async function callGemini(apiKey, prompt) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }
            ]
        })
    });
    
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error?.message || 'Gemini API request failed');
    }
    
    const data = await response.json();
    const content = data.candidates[0].content.parts[0].text;
    
    return parseAIResponse(content);
}

function parseAIResponse(content) {
    try {
        // Try to extract JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (parsed.slides && Array.isArray(parsed.slides)) {
                return parsed.slides;
            }
        }
        
        // If no valid JSON found, create a fallback structure
        throw new Error('Invalid JSON response');
        
    } catch (error) {
        // Fallback: create slides from the raw content
        console.warn('Failed to parse AI response as JSON, using fallback:', error);
        
        const lines = content.split('\n').filter(line => line.trim());
        const slides = [];
        let currentSlide = null;
        
        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.length === 0) continue;
            
            // Detect potential slide titles (lines that don't start with bullet points)
            if (!trimmed.startsWith('-') && !trimmed.startsWith('•') && !trimmed.startsWith('*')) {
                if (currentSlide) {
                    slides.push(currentSlide);
                }
                currentSlide = {
                    title: trimmed,
                    content: [],
                    layout: 'content',
                    notes: ''
                };
            } else if (currentSlide) {
                // Add as content to current slide
                currentSlide.content.push(trimmed.replace(/^[-•*]\s*/, ''));
            }
        }
        
        if (currentSlide) {
            slides.push(currentSlide);
        }
        
        // Ensure we have at least one slide
        if (slides.length === 0) {
            slides.push({
                title: 'Generated Content',
                content: [content.substring(0, 500) + '...'],
                layout: 'content',
                notes: 'Generated from AI response'
            });
        }
        
        return slides.slice(0, 12); // Limit to 12 slides
    }
}

async function generatePresentation(slideData) {
    try {
        const pres = new PptxGenJS();
        const colors = appState.templateData.colors;
        
        // Set presentation properties
        pres.author = 'AI PowerPoint Generator';
        pres.company = 'AI PowerPoint Generator';
        pres.title = slideData[0]?.title || 'Generated Presentation';
        
        // Generate slides
        for (let i = 0; i < slideData.length; i++) {
            const slideInfo = slideData[i];
            const slide = pres.addSlide();
            
            // Add title
            slide.addText(slideInfo.title, {
                x: 0.5,
                y: 0.5,
                w: 9,
                h: 1,
                fontSize: 28,
                bold: true,
                color: colors.primary,
                fontFace: appState.templateData.fonts.heading
            });
            
            // Add content
            if (slideInfo.content && slideInfo.content.length > 0) {
                const bulletText = slideInfo.content.map(item => ({
                    text: item,
                    options: { 
                        bullet: true,
                        fontSize: 18,
                        color: colors.text,
                        fontFace: appState.templateData.fonts.body
                    }
                }));
                
                slide.addText(bulletText, {
                    x: 0.5,
                    y: 2,
                    w: 9,
                    h: 5
                });
            }
            
            // Add template image if available
            if (appState.templateData.images.length > 0 && i % 3 === 0) {
                const image = appState.templateData.images[0];
                try {
                    slide.addImage({
                        data: image.dataUrl,
                        x: 7,
                        y: 3,
                        w: 2,
                        h: 2
                    });
                } catch (error) {
                    console.warn('Failed to add image to slide:', error);
                }
            }
            
            // Add notes
            if (slideInfo.notes) {
                slide.addNotes(slideInfo.notes);
            }
        }
        
        // Generate the presentation
        appState.generatedPresentation = await pres.writeFile({ fileName: 'Generated-Presentation.pptx' });
        
        return {
            slideCount: slideData.length,
            fileSize: 'Generated successfully'
        };
        
    } catch (error) {
        console.error('Presentation generation error:', error);
        throw new Error('Failed to generate presentation. Please try again.');
    }
}

function showResults() {
    elements.progressSection.classList.add('hidden');
    elements.resultsSection.classList.remove('hidden');
    elements.errorSection.classList.add('hidden');
    elements.generateBtn.disabled = false;
    elements.generateBtn.classList.remove('loading');
    elements.generateBtn.querySelector('.btn-spinner').classList.add('hidden');
    
    // Update results info
    elements.slideCount.textContent = appState.generatedPresentation?.slideCount || 'Unknown';
    elements.fileSize.textContent = 'Ready for download';
}

function showError(message) {
    elements.progressSection.classList.add('hidden');
    elements.resultsSection.classList.add('hidden');
    elements.errorSection.classList.remove('hidden');
    elements.generateBtn.disabled = false;
    elements.generateBtn.classList.remove('loading');
    elements.generateBtn.querySelector('.btn-spinner').classList.add('hidden');
    
    elements.errorMessage.textContent = message;
}

function hideError() {
    elements.errorSection.classList.add('hidden');
}

function downloadPresentation() {
    // The PptxGenJS writeFile method already handles the download
    // This function serves as a backup if needed
    console.log('Download initiated by PptxGenJS');
}

function resetForm() {
    elements.presentationForm.reset();
    elements.fileInfo.classList.add('hidden');
    elements.progressSection.classList.add('hidden');
    elements.resultsSection.classList.add('hidden');
    elements.errorSection.classList.add('hidden');
    appState.reset();
}