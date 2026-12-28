"""Generate the PDF's synthetic candidate, job-description and resume test targets."""
import argparse
import json
from pathlib import Path
from ..synthetic_assets import generate_dataset


def main():
    root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", default=str(root / "datasets" / "synthetic"))
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--profiles", type=int, default=10_000)
    parser.add_argument("--opportunities", type=int, default=100_000)
    parser.add_argument("--job-descriptions", type=int, default=10_000)
    parser.add_argument("--resumes", type=int, default=10_000)
    parser.add_argument("--documents", type=int, default=200)
    parser.add_argument("--chunk-size", type=int, default=500)
    args = parser.parse_args()
    print(json.dumps(generate_dataset(args.output, seed=args.seed, opportunities=args.opportunities, profiles=args.profiles,
        job_descriptions=args.job_descriptions, resumes=args.resumes,
        document_count=args.documents, chunk_size=args.chunk_size), indent=2))


if __name__ == "__main__":
    main()
