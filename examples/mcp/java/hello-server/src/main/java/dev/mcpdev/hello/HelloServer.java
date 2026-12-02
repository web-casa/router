package dev.mcpdev.hello;

import java.util.List;
import java.util.Map;

import io.modelcontextprotocol.json.McpJsonDefaults;
import io.modelcontextprotocol.json.McpJsonMapper;
import io.modelcontextprotocol.server.McpServer;
import io.modelcontextprotocol.server.McpServerFeatures.SyncToolSpecification;
import io.modelcontextprotocol.server.McpSyncServer;
import io.modelcontextprotocol.server.transport.StdioServerTransportProvider;
import io.modelcontextprotocol.spec.McpSchema.CallToolResult;
import io.modelcontextprotocol.spec.McpSchema.ServerCapabilities;
import io.modelcontextprotocol.spec.McpSchema.Tool;

/**
 * The smallest useful MCP server: one tool with typed input and structured output.
 * Every example in examples/mcp/ exposes the same {@code add} tool so the harness can
 * compare SDKs with the same calls.
 */
public final class HelloServer {

    private static final String INPUT_SCHEMA = """
            {"type":"object","properties":{"a":{"type":"number"},"b":{"type":"number"}},"required":["a","b"]}
            """;

    private static final String OUTPUT_SCHEMA = """
            {"type":"object","properties":{"sum":{"type":"number"}},"required":["sum"]}
            """;

    public static void main(String[] args) {
        McpJsonMapper json = McpJsonDefaults.getMapper();

        SyncToolSpecification add = SyncToolSpecification.builder()
                .tool(Tool.builder()
                        .name("add")
                        .description("Add two numbers and return the sum.")
                        .inputSchema(json, INPUT_SCHEMA)
                        .outputSchema(json, OUTPUT_SCHEMA)
                        .build())
                .callHandler((exchange, request) -> {
                    double a = ((Number) request.arguments().get("a")).doubleValue();
                    double b = ((Number) request.arguments().get("b")).doubleValue();
                    Map<String, Object> output = Map.of("sum", a + b);
                    return CallToolResult.builder()
                            .addTextContent("{\"sum\":" + (a + b) + "}")
                            .structuredContent(output)
                            .build();
                })
                .build();

        McpSyncServer server = McpServer.sync(new StdioServerTransportProvider(json))
                .serverInfo("hello-java", "1.0.0")
                .capabilities(ServerCapabilities.builder().tools(false).build())
                .tools(List.of(add))
                .build();

        // stdout carries JSON-RPC; anything meant for humans goes to stderr.
        System.err.println("hello-java: ready on stdio (" + server.getServerInfo().name() + ")");
    }
}
