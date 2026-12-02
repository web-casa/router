"""The smallest useful MCP server: one tool with typed input and structured output.

Every example in examples/mcp/ exposes the same `add` tool so the harness can
compare SDKs with the same calls.
"""

import sys
from typing import TypedDict

from mcp.server import MCPServer


class Sum(TypedDict):
    sum: float


mcp = MCPServer("hello-python", version="1.0.0")


@mcp.tool()
def add(a: float, b: float) -> Sum:
    """Add two numbers and return the sum."""
    return {"sum": a + b}


if __name__ == "__main__":
    # stdout carries JSON-RPC; anything meant for humans goes to stderr.
    print("hello-python: ready on stdio", file=sys.stderr)
    mcp.run()
