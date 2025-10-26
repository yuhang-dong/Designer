import { createAgent } from "langchain";
import { ChatDeepSeek } from "@langchain/deepseek";
import * as z from "zod";
import fs from 'fs';
import path from 'path';

const model = new ChatDeepSeek({
  model: "deepseek-chat",
  temperature: 0.7,
  apiKey: ``,
});

// Simple in-memory storage for the PoC
let conversationHistory: Array<{question: string; answer: string; timestamp: number}> = [];
let currentPageIndex: number = 0;
let approvedDesigns: string[] = [];
let currentDesign: string = '';
let iterationCount: number = 0;

// Define the pages from the architecture
const pages = [
  "Landing Page - Introduction & Template Selection",
  "Questionnaire Setup - Law Selection & Scope Definition", 
  "Questionnaire Interface - Main Assessment Page",
  "Results Dashboard - Analysis & Recommendations",
  "User Dashboard - Assessment History & Management",
  "Resources & Learning - Educational Content"
];

// Read the prompt from the separate file
const promptPath = './prompt.md';
let ideationSystemPrompt = fs.readFileSync(promptPath, 'utf-8');

// Load the full architecture and add it to the system prompt
try {
  const architecturePath = '../clarification-agent/output.md';
  const pageArchitecture = fs.readFileSync(architecturePath, 'utf-8');
  ideationSystemPrompt = `## FULL PAGE ARCHITECTURE PROPOSAL\n\n${pageArchitecture}\n\n${ideationSystemPrompt}`;
} catch (error) {
  console.log("❌ Could not load page architecture for system prompt");
}

// Create the agent
const ideationAgent = createAgent({
  model,
  tools: [], // Ideation agent doesn't need tools initially
  systemPrompt: ideationSystemPrompt
});

async function processIdeation(userInput: string): Promise<{ response: string; approved: boolean; moveToNext: boolean }> {
  const userLower = userInput.toLowerCase().trim();
  
  // Check for approval to move to next page
  const approvalIndicators = [
    'approve', 'approved', 'yes', 'ok', 'proceed', 'good', 'looks good',
    'ready', 'continue', 'move on', 'that\'s it', 'complete', 'perfect',
    'accept', 'accepted', 'satisfactory', 'sufficient', 'enough'
  ];
  
  const isApproved = approvalIndicators.some(indicator => 
    userLower.includes(indicator)
  );

  if (isApproved && currentDesign) {
    // Save the approved design and move to next page
    approvedDesigns[currentPageIndex] = currentDesign;
    currentPageIndex++;
    
    return {
      response: `✅ Page "${pages[currentPageIndex - 1]}" approved!`,
      approved: true,
      moveToNext: true
    };
  }

  iterationCount++;
  
  // Build context for generation/regeneration
  let context = `## CURRENT PAGE: ${pages[currentPageIndex]}\n\n`;
  
  if (currentDesign) {
    context += "## Current Functional Design\n\n";
    context += currentDesign + "\n\n";
  }
  
  if (conversationHistory.length > 0) {
    context += "## Previous Context\n\n";
    const recentHistory = conversationHistory.slice(-3);
    recentHistory.forEach((item, index) => {
      context += `${index + 1}. Q: ${item.question}\n   A: ${item.answer}\n\n`;
    });
  }
  
  context += `## Task\n\nDesign the functional components and wireframe layout for the "${pages[currentPageIndex]}" page. Focus on component functionality, interactions, and layout structure. Follow the response format exactly.`;

  try {
    const response = await ideationAgent.invoke({
      messages: [{ role: "user", content: context }],
    });

    // Extract response content
    let responseContent = extractResponseContent(response);
    
    // Store current design
    currentDesign = responseContent;
    
    // Add to conversation history
    conversationHistory.push({
      question: userInput,
      answer: responseContent,
      timestamp: Date.now()
    });

    return {
      response: responseContent,
      approved: false,
      moveToNext: false
    };
  } catch (error: any) {
    console.error('Error processing ideation:', error);
    return {
      response: `I encountered an error: ${error.message || error}. Let's continue with the ideation process.`,
      approved: false,
      moveToNext: false
    };
  }
}

// Helper function to extract response content from different formats
function extractResponseContent(response: any): string {
  let responseContent = "I'm here to help design the functional components for your application. Please provide the page architecture proposal.";
  
  if (response && typeof response === 'object') {
    if (response.messages && Array.isArray(response.messages) && response.messages.length > 0) {
      const lastMessage = response.messages[response.messages.length - 1];
      if (lastMessage && typeof lastMessage === 'object' && 'content' in lastMessage) {
        responseContent = lastMessage.content as string || JSON.stringify(lastMessage);
      } else {
        responseContent = JSON.stringify(lastMessage);
      }
    } else if ('content' in response) {
      responseContent = response.content as string || JSON.stringify(response);
    } else {
      responseContent = JSON.stringify(response);
    }
  } else if (typeof response === 'string') {
    responseContent = response;
  }
  
  return responseContent;
}

async function getDesignSummary(): Promise<string> {
 if (conversationHistory.length === 0) {
    return "No functional design created yet. Starting ideation process...";
  }
  
  let summary = "# Functional Design Summary\n\n";
  
  if (currentDesign) {
    summary += "## Current Design\n\n";
    summary += currentDesign + "\n\n";
  }
  
  summary += "## Ideation History:\n";
  conversationHistory.forEach((item, index) => {
    summary += `${index + 1}. **Q:** ${item.question}\n`;
    summary += `   **A:** ${item.answer}\n\n`;
  });
  
  summary += `## Current Page: ${pages[currentPageIndex]} (${currentPageIndex + 1}/${pages.length})\n`;
  summary += `## Approved Pages: ${approvedDesigns.length}/${pages.length}\n`;
  summary += `## Iterations: ${iterationCount}\n`;
  
  return summary;
}

async function resetConversation(): Promise<void> {
  conversationHistory = [];
  currentPageIndex = 0;
  approvedDesigns = [];
  currentDesign = '';
  iterationCount = 0;
}

async function startIdeationLoop(): Promise<void> {
  console.log("=== Functional Design Ideation System ===\n");
  console.log("I'm here to help you design the functional components and layout for your web application.");
  console.log("I'll create detailed functional designs with wireframe layouts based on your page architecture.\n");
  console.log(`✅ Loaded Page Architecture Proposal with ${pages.length} pages\n`);
  
  const readline = (await import('readline')).createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const startPageDesign = async () => {
    // Check if we've completed all pages
    if (currentPageIndex >= pages.length) {
      console.log('\n🎉 All pages have been approved! You can now proceed to the design phase.');
      console.log('Type "reset" to start a new ideation session or "quit" to exit.\n');
      return;
    }

    console.log(`\nNow designing: Page ${currentPageIndex + 1}/${pages.length} - ${pages[currentPageIndex]}`);
    
    // Generate initial design for current page
    const result = await processIdeation(`Design the ${pages[currentPageIndex]}`);
    
    console.log('\nAgent Response:');
    console.log(result.response);
    
    console.log(`\nYour feedback? (or "approve" to finalize this page and move to next)`);
  };

  const askQuestion = () => {
    readline.question('Your input (or "quit" to exit, "summary" to see progress): ', async (userInput) => {
      if (userInput.toLowerCase() === 'quit') {
        console.log('\nThank you for using the ideation system!');
        readline.close();
        return;
      }
      
      if (userInput.toLowerCase() === 'summary') {
        const summary = await getDesignSummary();
        console.log('\n' + summary);
        askQuestion();
        return;
      }
      
      if (userInput.toLowerCase() === 'reset') {
        await resetConversation();
        console.log('Conversation reset. Starting new ideation session.\n');
        startPageDesign();
        return;
      }

      const result = await processIdeation(userInput);
      
      console.log('\nAgent Response:');
      console.log(result.response);
      
      if (result.moveToNext) {
        console.log(`\n${result.response}`);
        startPageDesign();
      } else {
        console.log(`\nYour feedback? (or "approve" to finalize this page and move to next)`);
        askQuestion();
      }
    });
  };

  // Start with the first page
  startPageDesign();
}

// Export for potential use as module
export { processIdeation, getDesignSummary, resetConversation, startIdeationLoop };

// If this file is run directly, start the interactive loop
if (import.meta.url === `file://${process.argv[1]}`) {
  startIdeationLoop().catch(console.error);
}
