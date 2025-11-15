# 🧠 Logical Fallacies Vocabulary Generator

Generate complete, AI-powered vocabulary lessons for all ~150 logical fallacies in Direct Instruction format, ready to export and use in any repository.

## 🚀 Quick Start (4 Commands)

```bash
# 1. Verify setup
npm run verify:fallacies

# 2. Test with 5 fallacies (~25 min)
npm run generate:fallacies-test

# 3. Generate all ~150 fallacies (~12-15 hours)
npm run generate:fallacies

# 4. Export for use in another repo
npm run export:fallacies
```

## 📦 What You Get

A portable `logical-fallacies-export/` directory containing:

```
logical-fallacies-export/
├── lessons/              # 150+ complete lesson scripts (JSON)
│   ├── vocabulary-ad-hominem.json
│   ├── vocabulary-straw-man-fallacy.json
│   └── ...
├── plans/                # Lesson planning documents
├── evaluations/          # Quality control reports  
├── sources/              # Context and examples
├── README.md             # Integration guide
├── manifest.json         # File listing
└── index.json            # Metadata
```

**Self-contained and ready to copy to any other repository!**

## ✨ Features

- ✅ **Fully Automated** - Parse, generate, evaluate, improve, export
- ✅ **AI-Powered** - Uses OpenAI GPT-4 & Google Gemini
- ✅ **Quality Controlled** - Automatic evaluation on 6 dimensions
- ✅ **Self-Improving** - Auto-remediation up to 3 attempts
- ✅ **Progress Tracking** - Real-time progress bar
- ✅ **Error Recovery** - Automatic retries with exponential backoff
- ✅ **Direct Instruction** - Proven pedagogical methodology
- ✅ **Portable Output** - Export to any system or LMS

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [FALLACIES_QUICK_START.md](FALLACIES_QUICK_START.md) | ⚡ Essential commands and quick reference |
| [LOGICAL_FALLACIES_GUIDE.md](LOGICAL_FALLACIES_GUIDE.md) | 📖 Complete guide with examples |
| [FALLACIES_IMPLEMENTATION_SUMMARY.md](FALLACIES_IMPLEMENTATION_SUMMARY.md) | 🔧 Technical details and architecture |

## 🎓 Lesson Structure

Each generated lesson includes:

1. **Introduction** - Context from authentic sources (Wikipedia)
2. **Core Meaning** - Critical attributes and logical structure
3. **Positive Boundary** - Clear examples that satisfy the definition
4. **Negative Boundary** - Near-misses and common confusions
5. **Test Understanding** - Practice with mixed examples
6. **Connect to Source** - Tie back to real-world usage

**Format:** 50-100 interactive steps per lesson
**Method:** Direct Instruction
**Grade Level:** 10 (High School)
**Tier:** 3 (Academic vocabulary)

## 🔍 Input Source

Parses `logical_fallacies_with_examples.md` containing:
- ~150 logical fallacies
- 12 major categories
- Complete definitions
- Category classifications

Categories include:
- Formal Fallacies
- Propositional Fallacies
- Informal Fallacies
- Relevance & Red Herring Fallacies
- Faulty Generalizations
- Statistical Fallacies
- ...and more

## ⚙️ Commands Reference

### Verification
```bash
npm run verify:fallacies
```
Check if your system is ready to generate. Verifies:
- Node.js version
- API keys in `.env`
- Input file exists
- Disk space
- Parses fallacy count

### Test Generation
```bash
npm run generate:fallacies-test
```
Generate 5 representative fallacies:
- Ad hominem
- Straw man fallacy
- Slippery slope
- Appeal to authority
- False dilemma

**Time:** ~25 minutes | **Cost:** ~$2-3

### Full Generation
```bash
npm run generate:fallacies
```
Generate all ~150 logical fallacies with:
- Parallel processing (3 concurrent)
- Automatic quality control
- Progress tracking
- Error recovery

**Time:** ~12-15 hours | **Cost:** ~$60-90

### Export
```bash
npm run export:fallacies
```
Package all results into portable format.

**Options:**
```bash
# Export from specific batch
npm run export:fallacies -- --batch logical-fallacies-1234567890

# Export to custom directory
npm run export:fallacies -- --output ~/my-export
```

## 📋 Prerequisites

Before running, you need:

- ✅ Node.js 18 or higher
- ✅ OpenAI API key (set in `.env`)
- ✅ Google Gemini API key (set in `.env`)
- ✅ `logical_fallacies_with_examples.md` in project root
- ✅ ~10GB disk space
- ✅ Stable internet connection

**Check with:** `npm run verify:fallacies`

## 🎯 Success Metrics

Expected performance:
- **Success Rate:** 90%+ generated successfully
- **Quality Rate:** 80%+ pass all evaluations
- **Speed:** ~5 minutes per fallacy average
- **Accuracy:** Zero duplicates

Quality criteria (binary pass/fail):
- Grammatical correctness
- Age appropriateness
- Conceptual accuracy
- Instructional clarity
- Boundary precision
- Visual alignment

## 📊 Process Flow

```
Input: logical_fallacies_with_examples.md
    ↓
[Parse Fallacies]
    ↓
[Batch Orchestrator]
    ├→ Find context (Wikipedia)
    ├→ Create lesson plan
    ├→ Generate script (50-100 steps)
    ├→ Evaluate quality (6 criteria)
    └→ Auto-improve if needed (up to 3x)
    ↓
[Save Results]
    ├→ lessons/
    ├→ plans/
    ├→ evaluations/
    └→ sources/
    ↓
[Export Utility]
    ↓
logical-fallacies-export/
(Ready to copy to another repo!)
```

## 🛠️ Implementation Files

All code in `src/app/vocabulary-generator/`:

| File | Purpose |
|------|---------|
| `generate-logical-fallacies.ts` | Main generator |
| `test-fallacies-small.ts` | Test with 5 fallacies |
| `export-logical-fallacies.ts` | Export utility |
| `verify-fallacies-setup.ts` | Setup verification |

## 💡 Usage Example

After export, integrate with your system:

```javascript
// Load manifest
const manifest = require('./logical-fallacies-export/manifest.json');

// Load all lessons
const lessons = manifest.lessons.map(item => 
  require(`./logical-fallacies-export/lessons/${item.filename}`)
);

// Use in your LMS
lessons.forEach(lesson => {
  myLMS.importLesson({
    id: lesson.id,
    title: lesson.title,
    steps: lesson.steps,
    // ... other properties
  });
});
```

## 🔧 Troubleshooting

### "tsx not found"
```bash
npm install tsx --save-dev
```

### "API key not set"
Create `.env` in project root:
```
OPENAI_API_KEY=sk-...
GOOGLE_GEMINI_API_KEY=...
```

### "Rate limit exceeded"
System handles automatically with retries. If persistent:
- Wait 5 minutes
- Reduce `maxConcurrent` from 3 to 2

### "Some lessons failed"
Normal! System attempts remediation 3 times.
Failed lessons are saved for manual review.
Check: `src/app/data/vocabulary-lessons/*/batch-summary.json`

## 📈 Performance

**Generation Speed:**
- Context retrieval: ~30 seconds
- Planning: ~60 seconds
- Generation: ~120 seconds
- Evaluation: ~45 seconds
- Remediation: ~90 seconds (if needed)
- **Total:** ~5 minutes per fallacy

**Concurrency:**
- 3 simultaneous generations
- 2-second stagger between starts
- Respects API rate limits

**Quality Control:**
- Automatic evaluation after generation
- Up to 3 improvement attempts
- Binary pass/fail on 6 criteria
- ~85-90% pass on first attempt

## 🎁 What Makes This Special

1. **Complete Lessons** - Not just definitions, but full interactive lessons
2. **Pedagogically Sound** - Based on Direct Instruction methodology
3. **AI-Powered** - Leverages GPT-4 and Gemini for quality
4. **Boundary Testing** - Includes edge cases and common confusions
5. **Self-Improving** - Automatic quality control and remediation
6. **Production Ready** - Fully tested and documented
7. **Portable** - Export once, use anywhere

## 🚦 Getting Started

**First time?** Follow these steps:

1. **Verify Setup**
   ```bash
   npm run verify:fallacies
   ```
   Fix any issues reported.

2. **Test Run**
   ```bash
   npm run generate:fallacies-test
   ```
   Generates 5 fallacies in ~25 minutes.
   Review output in `src/app/data/vocabulary-lessons/`

3. **Full Generation** (when ready)
   ```bash
   npm run generate:fallacies
   ```
   Sit back and monitor progress (~12-15 hours).

4. **Export**
   ```bash
   npm run export:fallacies
   ```
   Creates `logical-fallacies-export/` directory.

5. **Copy & Use**
   Copy export directory to your target repository!

## 📞 Support

For questions or issues:
1. Run `npm run verify:fallacies` to check setup
2. Review documentation in this directory
3. Check batch summary for error details
4. Test with small batch first

## 📄 License

See LICENSE file in repository root.

---

**Ready to generate?**

```bash
npm run verify:fallacies
```

Then follow the on-screen instructions!

