"""An MCP server over Streamable HTTP at http://127.0.0.1:8000/mcp."""

import os
from typing import TypedDict

from mcp.server import MCPServer


class Sum(TypedDict):
    sum: float


mcp = MCPServer("hello-python-http", version="1.0.0")


@mcp.tool()
def add(a: float, b: float) -> Sum:
    """Add two numbers and return the sum."""
    return {"sum": a + b}


if __name__ == "__main__":
    # host, port and the HTTP options are arguments of run(), not of MCPServer().
    mcp.run(
        transport="streamable-http",
        host="127.0.0.1",
        port=int(os.environ.get("PORT", "8000")),
        stateless_http=True,
    )
