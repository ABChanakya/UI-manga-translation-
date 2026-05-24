import { GoogleGenAI } from "@google/genai";

interface GlossaryEntry {
  term: string;
  translation: string;
  notes?: string;
  voice?: string; // Character voice/personality description
}

interface PageContext {
  pageNumber: number;
  summary: string;
  detectedCharacters: string[];
}

export class MangaProfile {
  private glossary: Map<string, GlossaryEntry> = new Map();
  private characterVoices: Map<string, string> = new Map();
  private memory: PageContext[] = [];
  private rollingContext: string = "";

  constructor(initialGlossary: GlossaryEntry[] = []) {
    initialGlossary.forEach(entry => {
      this.glossary.set(entry.term, entry);
      if (entry.voice) this.characterVoices.set(entry.term, entry.voice);
    });
  }

  addGlossaryEntry(entry: GlossaryEntry) {
    this.glossary.set(entry.term, entry);
    if (entry.voice) this.characterVoices.set(entry.term, entry.voice);
  }

  setCharacterVoice(character: string, voice: string) {
    this.characterVoices.set(character, voice);
  }

  getGlossary() {
    return Array.from(this.glossary.values());
  }

  addPageContext(context: PageContext) {
    this.memory.push(context);
    // Update rolling context (keep last 3 pages)
    const recent = this.memory.slice(-3);
    this.rollingContext = recent.map(p => `Page ${p.pageNumber}: ${p.summary}`).join("\n");
  }

  getRollingContext() {
    return this.rollingContext;
  }

  getPromptInjection() {
    let injection = "GLOSSARY:\n";
    this.glossary.forEach(entry => {
      injection += `- ${entry.term}: ${entry.translation}${entry.notes ? ` (${entry.notes})` : ""}\n`;
    });
    
    if (this.characterVoices.size > 0) {
      injection += "\nCHARACTER VOICES:\n";
      this.characterVoices.forEach((voice, char) => {
        injection += `- ${char}: ${voice}\n`;
      });
    }

    injection += "\nRECENT CONTEXT:\n" + this.rollingContext;
    return injection;
  }
}
