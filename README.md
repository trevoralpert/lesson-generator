# Logical Fallacy Lesson Generator 🧠✨

> **AI-powered vocabulary lesson generator** using Direct Instruction methodology to teach logical fallacies

Generate comprehensive, interactive lessons for teaching logical fallacies using OpenAI GPT-4 and Google Gemini. Each lesson follows proven Direct Instruction principles with clear definitions, examples, practice questions, and visual aids.

## 🎯 What This Does

Takes a markdown file of logical fallacies and automatically generates complete, structured lessons that include:

- ✅ **Clear Definitions** - Rule-based explanations (A, B, C structure)
- ✅ **Positive Examples** - What IS the fallacy
- ✅ **Negative Boundaries** - What is NOT the fallacy (to prevent confusion)
- ✅ **Practice Questions** - Test understanding with immediate feedback
- ✅ **Visual Displays** - Support visual learners
- ✅ **Correction Procedures** - Handle student errors gracefully

## 📦 Example Output

Generated lessons are stored as JSON files. [See example lessons here](https://github.com/trevoralpert/vocab-generator).

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18 or higher
- OpenAI API key
- Google Gemini API key

### 2. Installation

```bash
# Clone this repository
git clone https://github.com/trevoralpert/logical-fallacy-generator.git
cd logical-fallacy-generator

# Install dependencies
npm install

# Set up environment variables
cp .env.sample .env
# Edit .env and add your API keys
```

### 3. Configure API Keys

Edit `.env`:

```bash
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=your_gemini_key_here
```

### 4. Verify Setup

```bash
npm run verify
```

### 5. Generate Lessons

```bash
# Test with 5 fallacies (recommended first run)
npm run generate:test

# Generate all fallacies from the markdown file
npm run generate:all
```

## 📚 What Gets Generated

Each lesson includes **~30-50 interactive steps** with:

1. **Introduction** - Real-world context
2. **Core Meaning** - Clear definition with rule structure
3. **Positive Boundary** - Examples of the fallacy
4. **Negative Boundary** - Close but not quite examples
5. **Test Understanding** - Practice questions
6. **Connect to Source** - Return to real-world application

## 🗂️ Output Structure

```
src/app/data/vocabulary-lessons/
├── batch-[timestamp]-[id]/
│   ├── vocabulary-ad-hominem.json
│   ├── vocabulary-straw-man-fallacy.json
│   ├── vocabulary-slippery-slope.json
│   ├── ...
│   ├── batch-summary.json
│   └── batch-failed.json (if any failures)
```

## 🛠️ Available Scripts

| Command | Description |
|---------|-------------|
| `npm run generate:all` | Generate lessons for all fallacies in the markdown file |
| `npm run generate:test` | Generate 5 test lessons (faster for testing) |
| `npm run export` | Export lessons to a portable directory |
| `npm run verify` | Check system setup and API keys |
| `npm run test:generator` | Test single word generation |
| `npm run test:batch` | Test batch generation system |

## 📖 Source Files

The generator reads from:

- **`logical_fallacies_with_examples.md`** - Main source with fallacy definitions and examples
- **`logicalfallaciesvocab.md`** - Original fallacy list

### Adding More Fallacies

Edit `logical_fallacies_with_examples.md` using this format:

```markdown
## Category Name

### Subcategory Name

#### Fallacy Name
**Definition:** Clear explanation of the fallacy

**Example:**
[Provide a concrete example]
```

Then run:

```bash
npm run generate:all
```

## 🎨 Lesson Structure (TypeScript)

```typescript
interface VocabularyLesson {
  id: string;
  title: string;
  description: string;
  prerequisites: string[];
  correctionProcedure: string;
  steps: LessonStep[];
}

interface LessonStep {
  id: number;
  teacher: string;              // What teacher says
  expectedResponse: string;     // Expected student answer
  responseType: 'none' | 'exact' | 'contains' | 'action';
  keywords: string[];          // For validation
  action: string;              // Physical action if applicable
  part: string;                // Lesson phase
  note: string;                // Teaching note
  isDemo: boolean;             // Is this a demonstration?
  visual: VisualContent;       // Visual display
}
```

## 🧪 Testing

```bash
# Test with just 5 fallacies (recommended)
npm run generate:test

# Expected output:
# ✅ Generated 5 lessons
# ✅ Saved to: src/app/data/vocabulary-lessons/batch-[timestamp]/
```

## 🤖 AI Architecture

### Three-Phase Generation

1. **Planning** (OpenAI GPT-4)
   - Analyzes the fallacy
   - Creates structured lesson plan
   - Determines teaching strategy

2. **Generation** (Google Gemini)
   - Generates full lesson steps
   - Creates examples and practice questions
   - Designs visual content

3. **Evaluation & Remediation** (OpenAI GPT-4)
   - Checks quality against criteria
   - Identifies issues
   - Triggers regeneration if needed (up to 2 retries)

### Quality Control

Each lesson is evaluated on:
- ✅ Clear definition
- ✅ Appropriate examples
- ✅ Effective teaching progression
- ✅ Proper error correction
- ✅ Engagement and clarity

## 📊 Costs

Approximate costs per lesson:
- **Planning**: ~$0.01 (GPT-4)
- **Generation**: ~$0.005 (Gemini)
- **Evaluation**: ~$0.01 (GPT-4)

**Total**: ~$0.025 per lesson (~$3.75 for 150 lessons)

## 🔧 Customization

### Modify Lesson Structure

Edit `vocabulary-generator/prompts/`:
- `generateLessonPrompt.ts` - Lesson generation instructions
- `planLessonPrompt.ts` - Planning phase instructions
- `evaluateLessonPrompt.ts` - Quality evaluation criteria

### Adjust Retry Logic

In `vocabulary-generator/batch/batchOrchestrator.ts`:

```typescript
const MAX_RETRIES = 3;  // Change retry count
const CONCURRENT_LIMIT = 3;  // Change parallel generation
```

## 📁 Project Structure

```
logical-fallacy-generator/
├── vocabulary-generator/       # Core generation engine
│   ├── orchestrator.ts        # Main lesson orchestration
│   ├── generationService.ts   # Lesson generation
│   ├── planningService.ts     # Lesson planning
│   ├── evaluationService.ts   # Quality checking
│   ├── batch/                 # Batch processing
│   ├── prompts/               # AI prompts
│   └── schemas.ts             # TypeScript types
├── logical_fallacies_with_examples.md  # Source content
├── package.json               # Dependencies & scripts
├── tsconfig.json             # TypeScript config
├── .env.sample               # Environment template
└── README.md                 # This file
```

## 📝 Documentation

- **[Quick Start Guide](./FALLACIES_QUICK_START.md)** - Get up and running fast
- **[Complete Guide](./FALLACIES_COMPLETE.md)** - Detailed documentation
- **[Implementation Summary](./FALLACIES_IMPLEMENTATION_SUMMARY.md)** - Technical details

## 🚢 Exporting Lessons

Generate a portable export for use in other apps:

```bash
npm run export
```

Creates `fallacy-lessons-for-export/` with:
- All lesson JSON files
- manifest.json
- README with integration examples

## 🌐 Using Generated Lessons

Generated lessons can be integrated into:
- ✅ Web apps (React, Vue, vanilla JS)
- ✅ Mobile apps (React Native, Flutter)
- ✅ Voice assistants (OpenAI Realtime API)
- ✅ Learning management systems
- ✅ AI tutors

[See integration examples](https://github.com/trevoralpert/vocab-generator)

## 🐛 Troubleshooting

### "GEMINI_API_KEY not found"
- Ensure `.env` exists in project root
- Check the key is formatted correctly

### "Failed to generate lesson"
- Check your API keys are valid
- Ensure you have API credits
- Review the error in `batch-failed.json`

### Slow generation
- Reduce `CONCURRENT_LIMIT` in batch orchestrator
- Use `generate:test` for faster testing

## 🤝 Contributing

Want to improve the generator?

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with `npm run generate:test`
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](./LICENSE) file

## 🙏 Acknowledgments

Built using:
- **OpenAI GPT-4** for planning and evaluation
- **Google Gemini** for content generation
- **Direct Instruction** methodology by Siegfried Engelmann

## 📞 Support

Issues? Questions? [Open an issue](https://github.com/trevoralpert/logical-fallacy-generator/issues)

---

**Generate your own logical fallacy lessons in minutes!** 🧠✨

