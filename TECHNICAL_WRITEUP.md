# Technical Implementation Write-up

## Text Parsing and Slide Mapping

The application employs a sophisticated multi-step approach to transform unstructured text into presentation slides. When users input bulk text or markdown content, the system first sends the content along with optional guidance to the selected LLM provider (OpenAI GPT-4, Anthropic Claude, or Google Gemini) through a carefully crafted prompt template.

The prompt instructs the AI to analyze the content structure, identify logical topic boundaries, and break down the information into 5-12 slides depending on content complexity. Each slide receives a clear title, concise bullet points, suggested layout type (title slide, content slide, comparison, etc.), and speaker notes. The LLM returns a structured JSON response containing an array of slide objects, which the application parses to extract the content hierarchy and determine the optimal number of slides for the given material.

The intelligent parsing considers content density, topic transitions, and presentation flow to ensure each slide focuses on a single main concept while maintaining logical progression throughout the presentation.

## Template Style and Asset Application

The visual styling process leverages PowerPoint's underlying OpenXML format structure. When users upload a template file (.pptx/.potx), the application treats it as a ZIP archive using JSZip library to extract critical styling components.

The system parses the `theme/theme1.xml` file to extract the template's color scheme, font definitions, and design elements. It analyzes slide layouts from the `slideLayouts/` directory to understand the template's structural patterns and applies these layouts appropriately to generated content. The application also extracts embedded images from the `media/` folder, cataloging them for contextual reuse in the new presentation.

Using PptxGenJS library, the application then creates a new presentation that inherits the extracted theme colors, typography settings, and layout structures. Template images are strategically reused where contextually appropriate, and the original design aesthetic is preserved through consistent application of color schemes, font choices, and spatial arrangements, ensuring the generated presentation maintains the professional appearance of the uploaded template.
