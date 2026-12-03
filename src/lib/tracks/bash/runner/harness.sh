#!/usr/bin/env bash
# Runs a drill's examples against a candidate solution.
#
# The same file is used twice: the browser sandbox copies it into the guest at
# /tmp/drills/harness.sh and runs it there, and a local run does exactly the
# same, so a drill behaves identically in both places.
#
# Protocol, one JSON object on stdin, one JSON line on stdout:
#
#   in : {"solution": "<source>", "examples": [[command, expected], ...]}
#   out: {"stage": "ok", "output": "<what sourcing the solution printed>",
#         "results": [{"status": "pass" | "fail" | "manual",
#                      "got": "...", "expected": "..."}]}
#        {"stage": "exec_error", "error": "<bash diagnostic>", "output": "..."}
#
# The solution is sourced once; each example is a command line evaluated in a
# subshell, and its stdout is compared to the expected text (trailing newlines
# stripped). `manual` means the expected value is a note rather than a value
# (`~fichier écrit`): the actual output is shown and left to the reader.
set -u

if [ "${1:-}" = "--prelude" ]; then
	cat <<'PRELUDE'
# These drills assume bash and the BusyBox applets only (printf, wc, sort, …).
# The solution is sourced once; an example is a command line whose stdout is
# compared to the expected text.
PRELUDE
	exit 0
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

payload=$(cat)
printf '%s' "$payload" | jq -r '.solution' >"$work/solution.sh"
printf '%s' "$payload" | jq -r '.examples | length' >"$work/count"

# Sourcing the solution defines the function the examples call. It runs in
# this shell, not in a subshell, or the definitions would be lost; its output
# is redirected to a file instead. A syntax error lands here, before any
# example runs: that is the `exec_error` stage.
# shellcheck disable=SC1091 # the path is a runtime temp file, by design
. "$work/solution.sh" >"$work/source.out" 2>"$work/source.err"
status=$?
output=$(cat "$work/source.out")
if [ "$status" -ne 0 ]; then
	jq -nc --arg error "$(cat "$work/source.err")" --arg output "$output" \
		'{stage: "exec_error", error: $error, output: $output}'
	exit 0
fi

: >"$work/results.jsonl"
count=$(cat "$work/count")
index=0
while [ "$index" -lt "$count" ]; do
	command=$(printf '%s' "$payload" | jq -r --argjson i "$index" '.examples[$i][0]')
	expected=$(printf '%s' "$payload" | jq -r --argjson i "$index" '.examples[$i][1]')
	got=$(eval "$command" 2>"$work/example.err")
	# An empty result with a diagnostic on stderr teaches more than an empty one.
	[ -n "$got" ] || got=$(cat "$work/example.err")
	case "$expected" in
	'~'*) verdict=manual ;;
	*) if [ "$got" = "$expected" ]; then verdict=pass; else verdict=fail; fi ;;
	esac
	jq -nc --arg status "$verdict" --arg got "$got" --arg expected "$expected" \
		'{status: $status, got: $got, expected: $expected}' >>"$work/results.jsonl"
	index=$((index + 1))
done

jq -nc --arg output "$output" --argjson results "$(jq -s '.' "$work/results.jsonl")" \
	'{stage: "ok", output: $output, results: $results}'
