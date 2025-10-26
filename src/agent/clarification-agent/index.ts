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
let requirementsApproved = false;
let currentArchitecture: string = '';
let iterationCount: number = 0;

// Read the prompt from the separate file
const promptPath = './prompt.md';
const clarificationSystemPrompt = fs.readFileSync(promptPath, 'utf-8');

// Create the agent
const clarificationAgent = createAgent({
  model,
  tools: [], // Clarification agent doesn't need CodeSandbox tools initially
  systemPrompt: clarificationSystemPrompt
});

async function processClarification(userInput: string): Promise<{ response: string; approved: boolean }> {
  const userLower = userInput.toLowerCase().trim();
  
  // Check for approval
  const approvalIndicators = [
    'approve', 'approved', 'yes', 'ok', 'proceed', 'good', 'looks good',
    'ready', 'continue', 'move on', 'that\'s it', 'complete', 'perfect',
    'accept', 'accepted', 'satisfactory', 'sufficient', 'enough'
  ];
  
  const isApproved = approvalIndicators.some(indicator => 
    userLower.includes(indicator)
  );

  if (isApproved && currentArchitecture) {
    requirementsApproved = true;
    return {
      response: `🎉 Page architecture approved! You can now proceed to the ideation phase.\n\n${currentArchitecture}`,
      approved: true
    };
  }

  iterationCount++;
  
  // Build context for generation/regeneration
  let context = "## User Input\n\n";
  context += userInput + "\n\n";
  
  if (currentArchitecture) {
    context += "## Current Architecture\n\n";
    context += currentArchitecture + "\n\n";
  }
  
  if (conversationHistory.length > 0) {
    context += "## Previous Context\n\n";
    const recentHistory = conversationHistory.slice(-3);
    recentHistory.forEach((item, index) => {
      context += `${index + 1}. Q: ${item.question}\n   A: ${item.answer}\n\n`;
    });
  }
  
  context += "## Task\n\nGenerate a complete page architecture proposal based on the user input and any previous context. Make reasonable assumptions about common UI patterns and mark them clearly. Follow the response format exactly.";

  try {
    const response = await clarificationAgent.invoke({
      messages: [{ role: "user", content: context }],
    });

    // Extract response content
    let responseContent = extractResponseContent(response);
    
    // Store current architecture
    currentArchitecture = responseContent;
    
    // Add to conversation history
    conversationHistory.push({
      question: userInput,
      answer: responseContent,
      timestamp: Date.now()
    });

    return {
      response: responseContent,
      approved: false
    };
  } catch (error: any) {
    console.error('Error processing clarification:', error);
    return {
      response: `I encountered an error: ${error.message || error}. Let's continue with the clarification process.`,
      approved: false
    };
  }
}

// Helper function to extract response content from different formats
function extractResponseContent(response: any): string {
  let responseContent = "I'm here to help define your page architecture. What would you like to build?";
  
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

async function getRequirementsSummary(): Promise<string> {
 if (conversationHistory.length === 0) {
    return "No requirements gathered yet. Starting clarification process...";
  }
  
  let summary = "# Page Architecture Summary\n\n";
  
  if (currentArchitecture) {
    summary += "## Current Architecture\n\n";
    summary += currentArchitecture + "\n\n";
  }
  
  summary += "## Clarification History:\n";
  conversationHistory.forEach((item, index) => {
    summary += `${index + 1}. **Q:** ${item.question}\n`;
    summary += `   **A:** ${item.answer}\n\n`;
  });
  
  summary += `## Current Status: ${requirementsApproved ? 'APPROVED' : 'IN PROGRESS'}\n`;
  summary += `## Iterations: ${iterationCount}\n`;
  
  return summary;
}

async function resetConversation(): Promise<void> {
  conversationHistory = [];
  requirementsApproved = false;
  currentArchitecture = '';
  iterationCount = 0;
}

async function startClarificationLoop(): Promise<void> {
  console.log("=== Page Architecture Clarification System ===\n");
  console.log("I'm here to help you define the page structure and user workflow for your web application.");
  console.log("I'll generate a complete page architecture proposal based on minimal input, then refine it through your feedback.\n");
  console.log("Just describe what you want to build, and I'll create a page architecture with assumptions marked.");
  console.log("You can then provide feedback to refine it, and say 'approve' when ready.\n");
  console.log("Commands: 'summary' - show progress, 'reset' - start over, 'quit' - exit\n");
  
  const readline = (await import('readline')).createInterface({
    input: process.stdin,
    output: process.stdout
  });

  const askQuestion = () => {
    readline.question('Your input (or "quit" to exit, "summary" to see progress): ', async (userInput) => {
      if (userInput.toLowerCase() === 'quit') {
        console.log('\nThank you for using the clarification system!');
        readline.close();
        return;
      }
      
      if (userInput.toLowerCase() === 'summary') {
        const summary = await getRequirementsSummary();
        console.log('\n' + summary);
        if (requirementsApproved) {
          console.log("Requirements approved! You can now proceed to ideation phase.");
          console.log("Type 'reset' to start a new clarification session.\n");
        }
        askQuestion();
        return;
      }
      
      if (userInput.toLowerCase() === 'reset') {
        await resetConversation();
        console.log('Conversation reset. Starting new clarification session.\n');
        askQuestion();
        return;
      }

      const result = await processClarification(userInput);
      
      console.log('\nAgent Response:');
      console.log(result.response);
      
      if (result.approved) {
        console.log('\n🎉 Requirements approved! You can now proceed to the ideation phase.');
        console.log('You can continue to refine requirements or start building your design.');
      }
      
      console.log('\n---\n');
      askQuestion();
    });
  };

  askQuestion();
}

// Export for potential use as module
export { processClarification, getRequirementsSummary, resetConversation, startClarificationLoop };

// If this file is run directly, start the interactive loop
if (import.meta.url === `file://${process.argv[1]}`) {
  startClarificationLoop().catch(console.error);
}
