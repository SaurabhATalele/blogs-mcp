import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { generateBlog } from "./CreateBlogsTool.js";
import { getCollectionSchemas } from "./collectionTools.js";


// Create server instance
const server = new McpServer({
    name: "Create Blog",
    version: "1.0.0",
});

server.registerTool(
    "Create_blog",
    {
        description: "Create a blog from given topic",
        inputSchema: {
            topic: z
                .string()
        }
    },
    async ({ topic }: any) => {

        const response = await generateBlog(topic);

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(response),

                },
            ],
        }

    }

);


async function main() {
    const transport = new StdioServerTransport();

    await server.connect(transport);

    console.error(
        "Next.js + Payload Blog MCP Server running...",
    );
}

main().catch(console.error);
