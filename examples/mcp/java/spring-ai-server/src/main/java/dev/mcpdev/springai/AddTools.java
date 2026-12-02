package dev.mcpdev.springai;

import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpToolParam;
import org.springframework.stereotype.Component;

// Any Spring bean with @McpTool methods is picked up by the annotation scanner.
@Component
public class AddTools {

    /** The result type becomes the tool's output schema and structuredContent. */
    public record Sum(double sum) {}

    // Without annotations, Spring AI 2.0.2 advertises destructiveHint=true and openWorldHint=true,
    // which can make clients ask for approval on every call. This tool only does arithmetic.
    @McpTool(name = "add", description = "Add two numbers and return the sum.", generateOutputSchema = true,
            annotations = @McpTool.McpAnnotations(title = "Add", readOnlyHint = true, destructiveHint = false,
                    idempotentHint = true, openWorldHint = false))
    public Sum add(
            @McpToolParam(description = "First number", required = true) double a,
            @McpToolParam(description = "Second number", required = true) double b) {
        return new Sum(a + b);
    }
}
