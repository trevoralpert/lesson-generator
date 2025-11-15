# Directory Structure

This repository contains the **lesson generator system**. When you run it, generated files will be created automatically.

## Before Running (Initial State)

```
lesson-generator/
├── vocabulary-generator/      # Core generation engine
├── logical_fallacies_with_examples.md
├── package.json
├── .env.sample               # Copy this to .env and add your keys
└── README.md
```

## After Running (Generated Files)

When you run `npm run generate:test` or `npm run generate:all`, the system will create:

```
lesson-generator/
├── vocabulary-generator/      # Core generation engine (unchanged)
├── generated-lessons/         # NEW: Created automatically
│   ├── vocabulary-lessons/    # Final lesson JSON files
│   │   └── vocabulary-[word].json
│   ├── vocabulary-plans/      # Lesson plans (markdown)
│   │   └── vocabulary-[word]-plan.md
│   ├── vocabulary-evaluations/  # Quality reports
│   │   └── vocabulary-[word]-eval-[timestamp].json
│   └── vocabulary-sources/    # Retrieved contexts
│       └── vocabulary-[word]-source.json
├── logical_fallacies_with_examples.md
├── package.json
├── .env                       # Your API keys (never committed)
└── README.md
```

## Output Directories (Auto-Created)

The `generated-lessons/` directory is automatically created when you run the generator. It contains:

- **`vocabulary-lessons/`** - The final JSON lessons (ready to use in apps)
- **`vocabulary-plans/`** - Intermediate lesson plans
- **`vocabulary-evaluations/`** - Quality evaluation reports
- **`vocabulary-sources/`** - Source contexts used

## Gitignore

The `generated-lessons/` directory is in `.gitignore` because:
1. Generated content shouldn't be in the generator repo
2. It can be quite large (150+ lessons)
3. You'll export it to a separate repo when ready

## Export Process

After generating lessons, use:

```bash
npm run export
```

This creates `fallacy-lessons-for-export/` with just the lessons (no intermediate files), ready to push to a separate repository.

