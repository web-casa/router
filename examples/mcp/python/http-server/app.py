"""The same server mounted inside a larger Starlette app. Run: uvicorn app:app --port 8000"""

import contextlib

from starlette.applications import Starlette
from starlette.responses import PlainTextResponse
from starlette.routing import Mount, Route

from server import mcp

# Build the MCP app first: mcp.session_manager only exists after this call.
mcp_app = mcp.streamable_http_app(stateless_http=True)


@contextlib.asynccontextmanager
async def lifespan(app: Starlette):
    # A mounted app's own lifespan never runs, so the host app starts the session manager.
    async with mcp.session_manager.run():
        yield


async def health(request):
    return PlainTextResponse("ok")


app = Starlette(
    routes=[Route("/health", health), Mount("/", app=mcp_app)],
    lifespan=lifespan,
)
