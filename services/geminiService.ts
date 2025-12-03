import { GoogleGenAI } from "@google/genai";
import { Transaction, Product } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const GeminiService = {
  analyzeBusiness: async (transactions: Transaction[], products: Product[]) => {
    try {
      // Summarize data to avoid token limits
      const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
      const lowStockItems = products.filter(p => p.stock <= p.minStockLevel).map(p => p.name);
      const recentTransactions = transactions.slice(-10);

      const prompt = `
        You are an expert retail business analyst. Analyze the following POS data and provide a concise, 3-bullet point executive summary.
        Focus on: 1. Sales Trends, 2. Inventory warnings, 3. Actionable advice.
        
        Data:
        - Total Revenue All Time: $${totalSales.toFixed(2)}
        - Current Low Stock Items: ${lowStockItems.join(', ')}
        - Number of recent transactions analyzed: ${recentTransactions.length}
        
        Keep it professional and encouraging.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      return response.text;
    } catch (error) {
      console.error("Gemini Analysis Failed", error);
      return "AI Analysis unavailable at the moment. Please check your network connection.";
    }
  }
};
