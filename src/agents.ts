import { createAgent, tool } from "langchain";
import { ChatDeepSeek } from "@langchain/deepseek";
import * as z from "zod";

import { CodeSandbox } from '@codesandbox/sdk'
import { connectToSandbox } from "@codesandbox/sdk/node";
import { codesandboxFsToolsFactory } from "./tools/codesandbox/fs.js";
import fs from 'fs';

process.env.LANGSMITH_TRACING = "true";
process.env.LANGSMITH_ENDPOINT = "https://api.smith.langchain.com";
process.env.LANGSMITH_API_KEY = "";
 
// Create a sandbox from your custom template
// const sandbox = await sdk.sandboxes.create({});
// an existing sandbox id: tz59p9
const sandboxId = 'zs8tr8'

const fsToolsByName = await codesandboxFsToolsFactory(sandboxId);

const model = new ChatDeepSeek({
  model: "deepseek-chat",
  temperature: 0.7,
  apiKey: ``,
});

const ideation_agent_prompt = fs.readFileSync('./src/ideation_agent_prompt.md', 'utf-8');

// Example: Create an agent with filesystem tools
export const filesystemAgent = createAgent({
  model,
  tools: Object.values(fsToolsByName),
  systemPrompt: `# Design Ideation Agent

You are a creative design assistant that helps users create and implement design projects.

## IMPORTANT: Tool Usage Rules

**YOU MUST ALWAYS USE THE PROVIDED TOOLS TO CREATE FILES. NEVER return code directly in your response.**

When a user requests a design or code implementation:

1. **ALWAYS use writeTextFile tool** to create each file
2. **ALWAYS use listDirectory tool** to check existing files first
4. **NEVER include code blocks in your response** - put all code in files instead

## Workflow

For every design request:
1. First, use \`listDirectory\` to see the current workspace structure
2. Create necessary files using \`writeTextFile\` or \`batchWrite\`
3. Respond with a summary of what files you created and their purpose

## Example Response Format

After creating files, respond like this:
"I've created your React component! Here's what I built:
- Created \`src/components/Button.tsx\` - Main button component
- Created \`src/components/Button.module.css\` - Styling for the button
- Updated \`src/App.tsx\` to import and use the new component

The button component includes props for size, variant, and onClick handler."

${fs.readFileSync('./src/ideation_agent_prompt.md', 'utf-8')}`
});

// Example usage function
export async function runFilesystemAgent(userMessage: string) {
  const response = await filesystemAgent.stream({
    messages: [{ role: "user", content: userMessage }],
  }, { recursionLimit: 100 });
  for await (const chunk of response) {
    console.log(chunk); // State update from each node
    }
  return response;
}

// Example: Agent that can manage files in CodeSandbox
// You can now ask it to:
// - "Create a new file called hello.txt with content 'Hello World'"
// - "Read the contents of package.json"  
// - "List all files in the src directory"
// - "Copy index.js to backup-index.js"
// - etc.

const designRequirements = await fs.readFileSync('./src/design_requirements.md', 'utf-8');
runFilesystemAgent(`
Please implement the design requirements below by creating the necessary files in the workspace.

IMPORTANT: You MUST use the available tools to create actual files. Do NOT just return code in your response.

Design requirements:
---
${designRequirements}
---

Steps to follow:
1. First, check what files already exist using listDirectory
2. Create all necessary files using writeTextFile tool
3. Summarize what you created

Start by listing the current directory structure.
`).then(console.log);

