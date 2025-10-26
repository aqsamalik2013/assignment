import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

interface RequestAnalysis {
  category: string;
  urgency: 'low' | 'medium' | 'high';
  summary: string;
  suggestedReply: string;
}

export async function analyzeRequest(requestDetails: string): Promise<RequestAnalysis> {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });

  const prompt = `Analyze this university support request. Provide a JSON response with:
  - category: Classify as one of [IT Issue, Hostel Complaint, Event Approval, Other]
  - urgency: Rate as [low, medium, high]
  - summary: Brief 1-2 sentence summary
  - suggestedReply: Professional response addressing the request

Request: "${requestDetails}"

Format response as valid JSON.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  
  try {
    return JSON.parse(text) as RequestAnalysis;
  } catch (error) {
    console.error('Error parsing Gemini response:', error);
    return {
      category: 'Other',
      urgency: 'medium',
      summary: 'Failed to analyze request automatically.',
      suggestedReply: 'We have received your request and will review it shortly.'
    };
  }
}