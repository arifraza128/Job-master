"""Import uploaded O*NET 31.1 skills CSV files into standardized local taxonomy files."""
import argparse
import json
from pathlib import Path
from ..taxonomy.onet import import_onet


def main():
    root = Path(__file__).resolve().parents[2]
    default_input = root / "datasets" / "incoming" / "onet_31_1"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--essential", default=str(default_input / "essential_skills.csv"))
    parser.add_argument("--software", default=str(default_input / "software_skills.csv"))
    parser.add_argument("--output", default=str(default_input / "processed"))
    args = parser.parse_args()
    print(json.dumps(import_onet(args.essential, args.software, args.output), indent=2))


if __name__ == "__main__":
    main()
