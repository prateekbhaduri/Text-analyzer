/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We use Flash for fast text analysis
const MODEL_NAME = 'gemini-2.5-flash';

export type AnalysisType = 'sentiment' | 'emotion' | 'ner';

export interface AnalysisResult {
  type: AnalysisType;
  data: any;
  summary: string;
}

const SENTIMENT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    positive: { type: Type.NUMBER, description: "Score from 0 to 100" },
    negative: { type: Type.NUMBER, description: "Score from 0 to 100" },
    neutral: { type: Type.NUMBER, description: "Score from 0 to 100" },
    summary: { type: Type.STRING, description: "A concise paragraph explaining the sentiment found." }
  },
  required: ["positive", "negative", "neutral", "summary"]
};

const EMOTION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    joy: { type: Type.NUMBER, description: "Score from 0 to 10" },
    sadness: { type: Type.NUMBER, description: "Score from 0 to 10" },
    anger: { type: Type.NUMBER, description: "Score from 0 to 10" },
    fear: { type: Type.NUMBER, description: "Score from 0 to 10" },
    surprise: { type: Type.NUMBER, description: "Score from 0 to 10" },
    disgust: { type: Type.NUMBER, description: "Score from 0 to 10" },
    summary: { type: Type.STRING, description: "A concise paragraph explaining the dominant emotions." }
  },
  required: ["joy", "sadness", "anger", "fear", "surprise", "disgust", "summary"]
};

const NER_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    entities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING, description: "e.g., PERSON, ORGANIZATION, LOCATION, DATE" },
          count: { type: Type.NUMBER }
        }
      }
    },
    typeCounts: {
      type: Type.OBJECT,
      description: "Count of entities by category for graphing",
      properties: {
        person: { type: Type.NUMBER },
        organization: { type: Type.NUMBER },
        location: { type: Type.NUMBER },
        other: { type: Type.NUMBER }
      }
    },
    summary: { type: Type.STRING, description: "A concise paragraph describing the key entities mentioned." }
  },
  required: ["entities", "typeCounts", "summary"]
};

export async function analyzeText(text: string, type: AnalysisType): Promise<AnalysisResult> {
  let schema: Schema;
  let prompt: string;

  switch (type) {
    case 'sentiment':
      schema = SENTIMENT_SCHEMA;
      prompt = "Analyze the sentiment of the following text. Provide percentage scores for positive, negative, and neutral.";
      break;
    case 'emotion':
      schema = EMOTION_SCHEMA;
      prompt = "Analyze the emotional content of the following text. Rate Joy, Sadness, Anger, Fear, Surprise, and Disgust on a scale of 0-10.";
      break;
    case 'ner':
      schema = NER_SCHEMA;
      prompt = "Extract Named Entities (Person, Organization, Location, etc.) from the text. Count the occurrences of each unique entity and aggregate counts by type.";
      break;
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        { role: 'user', parts: [{ text: prompt + "\n\nTEXT TO ANALYZE:\n" + text }] }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.3, // Lower temperature for consistent analytical results
      },
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText);

    return {
      type,
      data,
      summary: data.summary
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}