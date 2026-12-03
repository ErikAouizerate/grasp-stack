// Runs a drill's examples against a candidate solution.
//
// The same file is used twice: the browser sandbox copies it into the guest at
// /tmp/drills/harness.go and compiles it there, and a local run builds the same
// source, so a drill behaves identically in both places.
//
// Protocol, one JSON object on stdin, one JSON line on stdout:
//
//	in : {"solution": "<source>", "examples": [[statement, expected], ...]}
//	out: {"stage": "ok", "output": "",
//	      "results": [{"status": "pass" | "fail", "got": "...", "expected": "..."}]}
//	     {"stage": "exec_error", "error": "<compiler diagnostic>", "output": ""}
//
// The solution is the function the drill's `signature` opens; the examples are
// statements, printed by the solution or by an `fmt.Println` the author writes.
// Each example runs in its own process, so its stdout is exactly what it
// printed and two examples cannot leak into each other.
//
// Go has no eval: the harness writes one program, <solution> followed by a
// `main` that switches on the example index, compiles it once, then runs it
// once per example.
package main

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

// prelude is what every drill can use without declaring it: the imports and the
// references that keep them alive, since Go rejects an unused import. The page
// shows this block above the editor, and `--prelude` prints it.
const prelude = `import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"os"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
	"unicode"
	"unicode/utf8"
)

// Go refuses an unused import: these references keep the block above valid
// whatever the answer uses.
var (
	_ = json.Valid
	_ = errors.New
	_ = fmt.Sprint
	_ = io.EOF
	_ = math.Pi
	_ = os.Args
	_ = sort.Ints
	_ = strconv.Itoa
	_ = strings.TrimSpace
	_ = sync.Mutex{}
	_ = time.Second
	_ = unicode.IsUpper
	_ = utf8.RuneCountInString
)`

// buildTimeout bounds one `go build`: warm, a drill compiles in about three
// seconds; cold, the cache is missing and the run is lost anyway. It stays
// below the page's 40 s drill timeout, so a slow build reports this diagnostic
// instead of being killed as a timeout.
const buildTimeout = 25 * time.Second

type payload struct {
	Solution string      `json:"solution"`
	Examples [][2]string `json:"examples"`
}

type verdict struct {
	Status   string `json:"status"`
	Got      string `json:"got"`
	Expected string `json:"expected"`
}

type report struct {
	Stage   string    `json:"stage"`
	Output  string    `json:"output"`
	Results []verdict `json:"results"`
	Error   string    `json:"error,omitempty"`
}

func main() {
	if len(os.Args) > 1 && os.Args[1] == "--prelude" {
		fmt.Println(prelude)
		return
	}

	input, err := io.ReadAll(os.Stdin)
	if err != nil {
		emit(report{Stage: "exec_error", Error: err.Error()})
		return
	}
	var drill payload
	if err := json.Unmarshal(input, &drill); err != nil {
		emit(report{Stage: "exec_error", Error: err.Error()})
		return
	}

	work, err := os.MkdirTemp("", "drill")
	if err != nil {
		emit(report{Stage: "exec_error", Error: err.Error()})
		return
	}
	defer os.RemoveAll(work)

	source := filepath.Join(work, "main.go")
	if err := os.WriteFile(source, []byte(program(drill)), 0o644); err != nil {
		emit(report{Stage: "exec_error", Error: err.Error()})
		return
	}

	binary := filepath.Join(work, "program")
	ctx, cancel := context.WithTimeout(context.Background(), buildTimeout)
	defer cancel()
	build := exec.CommandContext(ctx, "go", "build", "-o", binary, source)
	build.Dir = work
	build.Env = append(os.Environ(), "GOCACHE=/tmp/gocache", "CGO_ENABLED=0", "HOME=/tmp")
	if output, err := build.CombinedOutput(); err != nil {
		detail := strings.TrimSpace(string(output))
		if ctx.Err() != nil {
			detail = "go build: no result after 25 s, the build cache is missing: " + detail
		}
		emit(report{Stage: "exec_error", Error: detail})
		return
	}

	results := make([]verdict, 0, len(drill.Examples))
	for index, example := range drill.Examples {
		expected := example[1]
		got, err := run(binary, index)
		if err != nil {
			results = append(results, verdict{Status: "fail", Got: err.Error(), Expected: expected})
			continue
		}
		status := "fail"
		if strings.TrimRight(got, "\n") == strings.TrimRight(expected, "\n") {
			status = "pass"
		}
		results = append(results, verdict{Status: status, Got: got, Expected: expected})
	}
	emit(report{Stage: "ok", Output: "", Results: results})
}

// run executes the compiled program for one example and returns its stdout.
// stderr is the fallback: an empty result with a diagnostic teaches more than
// an empty result.
func run(binary string, index int) (string, error) {
	command := exec.Command(binary, strconv.Itoa(index))
	var stdout, stderr strings.Builder
	command.Stdout = &stdout
	command.Stderr = &stderr
	command.Env = append(os.Environ(), "HOME=/tmp")
	if err := command.Run(); err != nil {
		detail := strings.TrimSpace(stderr.String())
		if detail == "" {
			detail = err.Error()
		}
		return detail, nil
	}
	out := stdout.String()
	if strings.TrimSpace(out) == "" && strings.TrimSpace(stderr.String()) != "" {
		return stderr.String(), nil
	}
	return out, nil
}

// program is the file the compiler sees: the prelude, the solution (which the
// drill wrote inside its signature), then a `main` that runs one example per
// index.
func program(drill payload) string {
	body := []string{"package main", "", prelude, drill.Solution, "", "func main() {", "\tindex := 0",
		"\tif len(os.Args) > 1 {", "\t\tindex, _ = strconv.Atoi(os.Args[1])", "\t}",
		"\tswitch index {"}
	for index, example := range drill.Examples {
		body = append(body, fmt.Sprintf("\tcase %d:", index))
		for _, line := range strings.Split(strings.TrimRight(example[0], "\n"), "\n") {
			body = append(body, "\t\t"+line)
		}
	}
	body = append(body, "\t}", "}", "")
	return strings.Join(body, "\n")
}

func emit(result report) {
	line, err := json.Marshal(result)
	if err != nil {
		fmt.Println(`{"stage":"exec_error","error":"report not encodable","output":""}`)
		return
	}
	fmt.Println(string(line))
}
