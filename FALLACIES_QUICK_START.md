# Logical Fallacies Generator - Quick Start

## TL;DR - Three Commands

```bash
# 1. Test with 5 fallacies (~25 min)
npm run generate:fallacies-test

# 2. Generate all ~150 fallacies (~12-15 hours)
npm run generate:fallacies

# 3. Export for another repo
npm run export:fallacies
```

## What You Get

A portable `logical-fallacies-export/` folder with:
- ✅ 150+ complete lesson scripts (JSON)
- ✅ Lesson plans with teaching strategies
- ✅ Quality evaluations
- ✅ Source contexts and examples
- ✅ Ready to import into any LMS

## Input Format

Uses `logical_fallacies_with_examples.md` - already formatted and ready!

Contains ~150 fallacies like:
- Ad hominem
- Straw man
- Slippery slope
- Appeal to authority
- False dilemma
- ...and 145+ more

## Process Flow

```
logical_fallacies_with_examples.md
          ↓
    [Parse fallacies]
          ↓
 [Generate lessons via AI]
    • Find source context
    • Create lesson plan  
    • Generate script
    • Evaluate quality
    • Auto-improve if needed
          ↓
  [Save to data folders]
          ↓
    [Export portable]
          ↓
logical-fallacies-export/
    (ready to copy!)
```

## Each Lesson Includes

1. **Core Meaning** - What makes it a fallacy?
2. **Positive Examples** - Clear cases of the fallacy
3. **Negative Boundary** - What it's NOT (common confusions)
4. **Test Cases** - Practice applying the concept
5. **Source Context** - Real-world usage

## Time Estimates

| Task | Duration | Cost (est.) |
|------|----------|-------------|
| Test (5 fallacies) | 25 min | $2-3 |
| Full batch (150) | 12-15 hours | $60-90 |
| Export | 1 min | Free |

## System Requirements

- ✅ OpenAI API key (in `.env`)
- ✅ Google Gemini API key (in `.env`)
- ✅ Node.js 18+
- ✅ ~10GB disk space

## Progress Tracking

Real-time progress bar shows:
```
[██████████░░░░░░░░] 60% | 90/150 completed | 3 failed | 3 in progress
```

## Export Structure

```
logical-fallacies-export/
├── README.md           # Complete documentation
├── manifest.json       # List of all lessons
├── index.json          # Metadata
├── batch-summary.json  # Generation stats
├── lessons/            # 150+ lesson scripts
│   ├── vocabulary-ad-hominem.json
│   ├── vocabulary-straw-man-fallacy.json
│   └── ...
├── plans/              # Lesson planning docs
├── evaluations/        # Quality checks
└── sources/            # Context materials
```

## Next Steps After Export

1. Copy `logical-fallacies-export/` to your target repo
2. Import JSON lessons into your system
3. Use `manifest.json` to discover all files
4. Deploy to students!

## Troubleshooting

**"Rate limit exceeded"**
→ Wait 5 minutes, rerun (tracks progress)

**"Some fallacies failed"**
→ Check `batch-summary.json` for details
→ They're saved even if not perfect

**"Need to retry one fallacy"**
→ Use `npm run generate:word` (edit the script first)

## Full Documentation

See `LOGICAL_FALLACIES_GUIDE.md` for complete details.

## Support

All code is in `src/app/vocabulary-generator/`:
- `generate-logical-fallacies.ts` - Main generator
- `export-logical-fallacies.ts` - Export tool
- `test-fallacies-small.ts` - Test with 5 fallacies

---

**Ready to start?** Run: `npm run generate:fallacies-test`

