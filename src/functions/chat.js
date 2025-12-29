const { app } = require('@azure/functions');

app.http('chat', {
    methods: ['POST', 'OPTIONS'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        // CORS Headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
            'Access-Control-Max-Age': '86400',
            'Content-Type': 'application/json'
        };

        // Handle preflight OPTIONS request
        if (request.method === 'OPTIONS') {
            return { 
                status: 204, 
                headers: corsHeaders,
                body: ''
            };
        }

        try {
            const body = await request.json();
            const { message, model = 'gpt-4o', sessionId } = body;

            if (!message) {
                return {
                    status: 400,
                    headers: corsHeaders,
                    body: JSON.stringify({ error: 'الرسالة مطلوبة' })
                };
            }

            // Azure OpenAI Configuration - Microsoft Foundry
            const endpoint = process.env.AZURE_OPENAI_ENDPOINT || 'https://alshammaris-2770.services.ai.azure.com';
            const apiKey = process.env.AZURE_OPENAI_KEY;
            
            if (!apiKey) {
                return {
                    status: 500,
                    headers: corsHeaders,
                    body: JSON.stringify({ error: 'API Key not configured' })
                };
            }

            // Map model names to Azure deployments
            const modelMap = {
                'gpt-4o': 'gpt-4o',
                'gpt-4.1': 'gpt-4.1',
                'gpt-4': 'gpt-4',
                'gpt-35-turbo': 'gpt-35-turbo',
                'claude-opus-4-5': 'claude-opus-4-5',
                'DeepSeek-R1': 'DeepSeek-R1',
                'DeepSeek-V3': 'DeepSeek-V3'
            };
            
            const deployment = modelMap[model] || 'gpt-4o';
            const url = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=2024-08-01-preview`;
            
            context.log('Calling Azure OpenAI:', deployment);

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-key': apiKey
                },
                body: JSON.stringify({
                    messages: [
                        { 
                            role: 'system', 
                            content: `أنت مساعد ذكي من GraTech Commander. 
تتحدث العربية بطلاقة وتفهم اللهجة السعودية والخليجية.
أنت صادق، مفيد، ومختصر في إجاباتك.
صُنعت بواسطة سليمان نزال الشمري - GraTech 🇸🇦
الموقع: https://gratech.sa`
                        },
                        { role: 'user', content: message }
                    ],
                    max_tokens: 2000,
                    temperature: 0.7
                })
            });

            const data = await response.json();
            context.log('Response status:', response.status);

            if (response.ok && data.choices && data.choices[0]) {
                return {
                    status: 200,
                    headers: corsHeaders,
                    body: JSON.stringify({
                        message: data.choices[0].message.content,
                        model: model
                    })
                };
            } else {
                context.log('API Error:', JSON.stringify(data));
                return {
                    status: 500,
                    headers: corsHeaders,
                    body: JSON.stringify({ 
                        error: data.error?.message || 'خطأ في الذكاء الاصطناعي',
                        details: data.error
                    })
                };
            }

        } catch (error) {
            context.log('Error:', error.message);
            return {
                status: 500,
                headers: corsHeaders,
                body: JSON.stringify({ error: error.message })
            };
        }
    }
});
