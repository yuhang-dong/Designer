import { CodeSandbox } from "@codesandbox/sdk";
import * as z from "zod";
import { tool } from "langchain";
const CODE_SANDBOX_API_KEY = `csb_v1_5rdIroxXdjEcA7cocluddNZ9J9BnToehd8Chps-oOM8`;

export const codesandboxFsToolsFactory = async (
  sandboxId: string = "tz59p9"
) => {
  const sdk = new CodeSandbox(CODE_SANDBOX_API_KEY);
  const sandbox = await sdk.sandboxes.resume(sandboxId);
  const client = await sandbox.connect();

  // CodeSandbox Filesystem Tools
  const writeTextFile = tool(
    async ({ path, content }) => {
      try {
        await client.fs.writeTextFile(path, content);
        return `Successfully wrote text file to ${path}`;
      } catch (error) {
        return `Error writing file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "writeTextFile",
      description: "Write a text file to the sandbox filesystem",
      schema: z.object({
        path: z
          .string()
          .describe("Path to write the file (relative to workspace)"),
        content: z.string().describe("Text content to write"),
      }),
    }
  );

  const readTextFile = tool(
    async ({ path }) => {
      try {
        const content = await client.fs.readTextFile(path);
        return content;
      } catch (error) {
        return `Error reading file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "readTextFile",
      description: "Read a text file from the sandbox filesystem",
      schema: z.object({
        path: z
          .string()
          .describe("Path to read the file from (relative to workspace)"),
      }),
    }
  );

  const writeFile = tool(
    async ({ path, content }) => {
      try {
        const uint8Array = new Uint8Array(content);
        await client.fs.writeFile(path, uint8Array);
        return `Successfully wrote binary file to ${path}`;
      } catch (error) {
        return `Error writing binary file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "writeFile",
      description: "Write a binary file to the sandbox filesystem",
      schema: z.object({
        path: z
          .string()
          .describe("Path to write the file (relative to workspace)"),
        content: z
          .array(z.number())
          .describe("Binary content as array of numbers (0-255)"),
      }),
    }
  );

  const readFile = tool(
    async ({ path }) => {
      try {
        const content = await client.fs.readFile(path);
        return Array.from(content);
      } catch (error) {
        return `Error reading binary file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "readFile",
      description: "Read a binary file from the sandbox filesystem",
      schema: z.object({
        path: z
          .string()
          .describe("Path to read the file from (relative to workspace)"),
      }),
    }
  );

  const batchWrite = tool(
    async ({ files }) => {
      try {
        const fileObjects = files.map((file) => ({
          path: file.path,
          content:
            file.isBinary && Array.isArray(file.content)
              ? new Uint8Array(file.content)
              : (file.content as string),
        }));
        await client.fs.batchWrite(fileObjects);
        return `Successfully batch wrote ${files.length} files`;
      } catch (error) {
        return `Error batch writing files: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "batchWrite",
      description: "Write multiple files at once to the sandbox filesystem",
      schema: z.object({
        files: z
          .array(
            z.object({
              path: z
                .string()
                .describe("Path to write the file (relative to workspace)"),
              content: z
                .union([z.string(), z.array(z.number())])
                .describe(
                  "File content - string for text files, array of numbers for binary"
                ),
              isBinary: z
                .boolean()
                .default(false)
                .describe("Whether this is a binary file"),
            })
          )
          .describe("Array of files to write"),
      }),
    }
  );

  const listDirectory = tool(
    async ({ path }) => {
      try {
        const items = await client.fs.readdir(path);
        return JSON.stringify(items);
      } catch (error) {
        return `Error listing directory: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "listDirectory",
      description: "List files and directories in a directory",
      schema: z.object({
        path: z
          .string()
          .describe("Directory path to list (relative to workspace)"),
      }),
    }
  );

  const copyFile = tool(
    async ({ source, destination }) => {
      try {
        await client.fs.copy(source, destination);
        return `Successfully copied ${source} to ${destination}`;
      } catch (error) {
        return `Error copying file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "copyFile",
      description: "Copy a file or directory to another location",
      schema: z.object({
        source: z.string().describe("Source path (relative to workspace)"),
        destination: z
          .string()
          .describe("Destination path (relative to workspace)"),
      }),
    }
  );

  const renameFile = tool(
    async ({ oldPath, newPath }) => {
      try {
        await client.fs.rename(oldPath, newPath);
        return `Successfully renamed ${oldPath} to ${newPath}`;
      } catch (error) {
        return `Error renaming file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "renameFile",
      description: "Rename or move a file or directory",
      schema: z.object({
        oldPath: z.string().describe("Current path (relative to workspace)"),
        newPath: z.string().describe("New path (relative to workspace)"),
      }),
    }
  );

  const removeFile = tool(
    async ({ path }) => {
      try {
        await client.fs.remove(path);
        return `Successfully removed ${path}`;
      } catch (error) {
        return `Error removing file: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "removeFile",
      description: "Delete a file or directory",
      schema: z.object({
        path: z.string().describe("Path to remove (relative to workspace)"),
      }),
    }
  );

  const downloadFiles = tool(
    async ({ path }) => {
      try {
        const { downloadUrl } = await client.fs.download(path);
        return `Download URL (valid for 5 minutes): ${downloadUrl}`;
      } catch (error) {
        return `Error generating download URL: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "downloadFiles",
      description: "Generate a download URL for a file or directory as a zip",
      schema: z.object({
        path: z.string().describe("Path to download (relative to workspace)"),
      }),
    }
  );

  const watchFiles = tool(
    async ({ path, recursive = true, excludes = [".git"] }) => {
      try {
        const watcher = await client.fs.watch(path, { recursive, excludes });

        // Note: In a real implementation, you'd need to handle the watcher events appropriately
        // This is just a basic setup that returns the watcher configuration
        return `File watcher started for ${path} (recursive: ${recursive}, excludes: ${excludes.join(
          ", "
        )})`;
      } catch (error) {
        return `Error starting file watcher: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    },
    {
      name: "watchFiles",
      description: "Start watching files for changes, additions, and deletions",
      schema: z.object({
        path: z.string().describe("Path to watch (relative to workspace)"),
        recursive: z
          .boolean()
          .default(true)
          .describe("Whether to watch recursively"),
        excludes: z
          .array(z.string())
          .default([".git"])
          .describe("Patterns to exclude from watching"),
      }),
    }
  );

  // Collection of all filesystem tools
  const filesystemTools = [
    writeTextFile,
    readTextFile,
    writeFile,
    readFile,
    batchWrite,
    listDirectory,
    copyFile,
    renameFile,
    removeFile,
    downloadFiles,
    watchFiles,
  ];

  // Tools organized by functionality
  return {
    [writeTextFile.name]: writeTextFile,
    [readTextFile.name]: readTextFile,
    [writeFile.name]: writeFile,
    [readFile.name]: readFile,
    //   [batchWrite.name]: batchWrite,
    [listDirectory.name]: listDirectory,
    [copyFile.name]: copyFile,
    [renameFile.name]: renameFile,
    [removeFile.name]: removeFile,
    [downloadFiles.name]: downloadFiles,
    [watchFiles.name]: watchFiles,
  } as const;
};
