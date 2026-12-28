"""Create a streaming JSONL distribution and missing-field report."""
import argparse
import json
from pathlib import Path
from ..analytics.dataset_report import profile_jsonl


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input", help="Input JSONL file")
    parser.add_argument("--output", help="Write JSON report to this path (default: stdout)")
    args = parser.parse_args()
    report = profile_jsonl(args.input)
    rendered = json.dumps(report, indent=2, ensure_ascii=False)
    if args.output:
        Path(args.output).write_text(rendered, encoding="utf-8")
    else:
        print(rendered)


if __name__ == "__main__":
    main()
