import os

def print_tree(root_path, indent="", exclude=None, output_lines=None):
    if exclude is None:
        exclude = []

    if output_lines is None:
        output_lines = []

    try:
        entries = sorted(os.listdir(root_path))
    except PermissionError:
        return output_lines

    for i, entry in enumerate(entries):
        full_path = os.path.join(root_path, entry)

        if any(ex in full_path for ex in exclude):
            continue

        connector = "└── " if i == len(entries) - 1 else "├── "
        output_lines.append(indent + connector + entry)

        if os.path.isdir(full_path):
            extension = "    " if i == len(entries) - 1 else "│   "
            print_tree(full_path, indent + extension, exclude=exclude, output_lines=output_lines)

    return output_lines

if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Generate folder tree structure.")
    parser.add_argument("path", help="Root path to start tree from.")
    parser.add_argument(
        "--exclude", nargs="*", default=["node_modules", "__pycache__"],
        help="Folder or file names to exclude (partial match allowed)."
    )
    parser.add_argument(
        "--output", default="folder_structure.txt", help="File to save the folder structure output."
    )

    args = parser.parse_args()

    output_lines = [f"Folder tree for: {args.path}"]
    output_lines = print_tree(args.path, exclude=args.exclude, output_lines=output_lines)

    with open(args.output, "w", encoding="utf-8") as f:
        f.write("\n".join(output_lines))

    print(f"\n✅ Folder structure saved to '{args.output}'")
