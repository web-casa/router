// The add tool from hello-server, served over Streamable HTTP at /mcp.
// Listen address: the ADDR environment variable, 127.0.0.1:8331 by default.
package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/modelcontextprotocol/go-sdk/mcp"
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

type CountInput struct {
	N int `json:"n" jsonschema:"how many seconds to count, 1 to 10"`
}

type CountOutput struct {
	Counted int `json:"counted"`
}

// count takes n seconds and reports progress once a second. Over HTTP each progress
// notification is a separate event in the response stream, which makes proxy buffering visible.
func count(ctx context.Context, req *mcp.CallToolRequest, in CountInput) (*mcp.CallToolResult, CountOutput, error) {
	if in.N < 1 || in.N > 10 {
		return nil, CountOutput{}, fmt.Errorf("n must be between 1 and 10, got %d", in.N)
	}
	token := req.Params.GetProgressToken()
	for i := 1; i <= in.N; i++ {
		select {
		case <-ctx.Done():
			return nil, CountOutput{}, ctx.Err()
		case <-time.After(time.Second):
		}
		if token != nil {
			req.Session.NotifyProgress(ctx, &mcp.ProgressNotificationParams{
				ProgressToken: token, Progress: float64(i), Total: float64(in.N),
			})
		}
	}
	return nil, CountOutput{Counted: in.N}, nil
}

func main() {
	server := mcp.NewServer(&mcp.Implementation{Name: "hello-go-http", Version: "1.0.0"}, nil)
	mcp.AddTool(server, &mcp.Tool{Name: "add", Description: "Add two numbers and return the sum."}, add)
	mcp.AddTool(server, &mcp.Tool{Name: "count", Description: "Count n seconds, reporting progress each second."}, count)

	// Stateless: no Mcp-Session-Id, so any instance behind a load balancer can answer any request.
	handler := mcp.NewStreamableHTTPHandler(func(*http.Request) *mcp.Server { return server },
		&mcp.StreamableHTTPOptions{Stateless: true})

	// The SDK checks the Host header of localhost requests (DNS rebinding) but not Origin.
	// CrossOriginProtection rejects cross-site browser requests; non-browser clients send no Origin.
	mux := http.NewServeMux()
	mux.Handle("/mcp", http.NewCrossOriginProtection().Handler(handler))

	addr := os.Getenv("ADDR")
	if addr == "" {
		addr = "127.0.0.1:8331"
	}
	log.Printf("hello-go-http: listening on http://%s/mcp", addr)
	log.Fatal(http.ListenAndServe(addr, mux))
}
