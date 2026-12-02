// A Streamable HTTP MCP server that requires an OAuth bearer token.
// It shows the resource-server half of MCP authorization: the 401 challenge and the
// protected resource metadata document. It does not issue tokens; an authorization
// server does that. The verifier below is a stand-in for local testing only.
package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/modelcontextprotocol/go-sdk/auth"
	"github.com/modelcontextprotocol/go-sdk/mcp"
	"github.com/modelcontextprotocol/go-sdk/oauthex"
)

const (
	// The canonical URI of this MCP server. Tokens must be issued for exactly this audience.
	resourceURL = "http://127.0.0.1:8333/mcp"
	metadataURL = "http://127.0.0.1:8333/.well-known/oauth-protected-resource/mcp"
)

type AddInput struct {
	A float64 `json:"a" jsonschema:"first number"`
	B float64 `json:"b" jsonschema:"second number"`
}

type AddOutput struct {
	Sum float64 `json:"sum"`
}

func add(ctx context.Context, req *mcp.CallToolRequest, in AddInput) (*mcp.CallToolResult, AddOutput, error) {
	return nil, AddOutput{Sum: in.A + in.B}, nil
}

// verifyToken stands in for real validation. A real server verifies the token's signature
// (or asks the authorization server to introspect it) and checks issuer, expiry and that
// the audience is resourceURL. It must never accept a token issued for another service.
func verifyToken(ctx context.Context, token string, req *http.Request) (*auth.TokenInfo, error) {
	if want := os.Getenv("DEMO_TOKEN"); want == "" || token != want {
		return nil, auth.ErrInvalidToken
	}
	return &auth.TokenInfo{Scopes: []string{"mcp:tools"}, Expiration: time.Now().Add(time.Hour)}, nil
}

func main() {
	server := mcp.NewServer(&mcp.Implementation{Name: "hello-go-auth", Version: "1.0.0"}, nil)
	mcp.AddTool(server, &mcp.Tool{Name: "add", Description: "Add two numbers and return the sum."}, add)
	handler := mcp.NewStreamableHTTPHandler(func(*http.Request) *mcp.Server { return server },
		&mcp.StreamableHTTPOptions{Stateless: true})

	// 401 responses carry WWW-Authenticate: Bearer resource_metadata="…", scope="…".
	requireToken := auth.RequireBearerToken(verifyToken, &auth.RequireBearerTokenOptions{
		ResourceMetadataURL: metadataURL,
		Scopes:              []string{"mcp:tools"},
	})

	mux := http.NewServeMux()
	mux.Handle("/mcp", requireToken(handler))
	// Protected resource metadata (RFC 9728): tells clients which authorization server to use.
	mux.Handle("/.well-known/oauth-protected-resource/mcp", auth.ProtectedResourceMetadataHandler(
		&oauthex.ProtectedResourceMetadata{
			Resource:               resourceURL,
			AuthorizationServers:   []string{"https://auth.example.com"},
			ScopesSupported:        []string{"mcp:tools"},
			BearerMethodsSupported: []string{"header"},
		}))

	log.Printf("hello-go-auth: listening on %s", resourceURL)
	log.Fatal(http.ListenAndServe("127.0.0.1:8333", mux))
}
