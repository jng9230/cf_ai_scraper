import { Ai } from '@cloudflare/ai';
import { systemPrompt } from './prompt';

interface ChatRequestPayload {
    message: string;
    // Add any other properties your frontend sends, e.g.,
    // userId?: string;
}

interface ScrapeInstructions {
    action: "scrape_page";
    url: string;
    targets: Array<{
        name: string;
        selector: string;
        type: "text" | "attribute" | "html";
        attribute?: string;
    }>;
    storageKey?: string;
}

interface Env {
    AI: Ai; // This binding is automatically available for Pages Functions that use Workers AI
    // LLAMA_API_TOKEN: string; // ONLY if you prefer to use an API token directly instead of env.AI binding
    SCRAPER_SERVICE: Fetcher; // Your service binding to the scraper worker
}

interface ScraperWorkerResponse {
    status: string;
    data: { [key: string]: string | string[] };
    message?: string; // Add message in case of error response
}

// Main Pages Function handler for POST requests to /api/agent
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
    if (request.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405 });
    }

    try {
        const payload: ChatRequestPayload = await request.json();
        const { message } = payload;

        if (!message) {
            return new Response('Missing message', { status: 400 });
        }

        // Initialize the AI client
        const ai = new Ai(env.AI);

        // Llama 3 prompt engineering logic
        const userPrompt = `User's request: "${message}"`;
        const aiPrompt = systemPrompt;
        const chatResponse = await ai.run(
            "@cf/meta/llama-3-8b-instruct",
            {
                messages: [
                    { role: "system", content: aiPrompt },
                    { role: "user", content: userPrompt }
                ]
            }
        );

        let llamaOutput;
        if (!(chatResponse && typeof chatResponse === 'object' && 'response' in chatResponse)) {
            console.error("Unexpected AI response type: Expected TextGenerationOutput object but got a stream or malformed object.");
            llamaOutput = "Error: AI returned an unexpected response format.";
            return new Response('Llama output error.', { status: 500 });
        };

        llamaOutput = chatResponse.response?.trim();
        if (llamaOutput === undefined){
            return new Response('Llama output error.', { status: 500 });

        }

        let finalResponseToUser: string;
        try {
            const scrapePlan: ScrapeInstructions = JSON.parse(llamaOutput);

            // do sth if valid response
            if (scrapePlan.action === "scrape_page" && scrapePlan.url && scrapePlan.targets) {
                // service binding!!
                const scraperRequest = new Request('http://worker/scrape', { // 'http://worker' is the convention
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(scrapePlan),
                });

                const scraperResponse = await env.SCRAPER_SERVICE.fetch(scraperRequest);
                if (!(scraperResponse && typeof scraperResponse === 'object')) {
                    console.error("Unexpected AI response type: Expected TextGenerationOutput object but got a stream or malformed object.");
                    llamaOutput = "Error: AI returned an unexpected response format.";
                    return new Response('Llama output error.', { status: 500 });
                };

                const scraperResult:ScraperWorkerResponse = await scraperResponse.json();

                if (scraperResponse.ok) {
                    finalResponseToUser = `Scraping for ${scrapePlan.url} completed. Data: ${JSON.stringify(scraperResult.data)}`;
                } else {
                    finalResponseToUser = `Scraping failed: ${scraperResult.message || 'Unknown error'}`;
                }

            // err otherwise
            } else {
                finalResponseToUser = `AI response malformed or not a scrape plan: ${llamaOutput}`;
            }

        // err
        } catch (jsonParseError) {
            finalResponseToUser = llamaOutput; // Llama gave a conversational response
        }

        return new Response(JSON.stringify({ reply: finalResponseToUser }), {
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error: unknown) {
        console.error('Pages Function Error:', error);

        let errorMessage = 'An unexpected error occurred.';

        if (error instanceof Error) {
            errorMessage = error.message;
        } else if (typeof error === 'string') {
            errorMessage = error;
        
        // custom err msgs from random libraries
        } else if (typeof error === 'object' && 
            error !== null && 'message' in error && 
            typeof (error as any).message === 'string') {
            errorMessage = (error as any).message;
        }

        return new Response(`Internal Server Error: ${errorMessage}`, { status: 500 });
    }
};